<script setup>
import { computed, onBeforeUnmount, ref } from 'vue';

import { InfoFilled } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

import { exportPipelineLogList, exportPipelineLogListById } from '#/api/api';
import { useAppStore } from '#/stores/app';

const props = defineProps({
  modelValue: { type: Boolean, required: true },
  pollIntervalMs: { type: Number, default: 3000 },
  // 没有 generating 时自动停止轮询（减少请求）
  autoStopWhenIdle: { type: Boolean, default: true },
  exportId: { type: String, default: '' },
});
const emit = defineEmits(['update:modelValue']);
const app = useAppStore();
const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
});

const list = ref([]);
const keyword = ref('');
const statusFilter = ref('');

// 仅用于手动刷新时整体 loading（轮询不触发）
const tableLoading = ref(false);

const generatingCount = computed(
  () => list.value.filter((i) => i._status === 'generating').length,
);

const filteredList = computed(() => {
  const k = String(keyword.value || '')
    .trim()
    .toLowerCase();
  return list.value.filter((item) => {
    const matchKeyword =
      !k ||
      String(item.taskName || '')
        .toLowerCase()
        .includes(k);
    const matchStatus =
      !statusFilter.value || item._status === statusFilter.value;
    return matchKeyword && matchStatus;
  });
});

let timer = null;
let inFlight = false;

function adaptList(raw) {
  const arr = Array.isArray(raw) ? raw : [];
  return arr.map((it, idx) => {
    const taskName = it?.taskName ?? '';
    const url = it?.url ?? '';
    const message = it?.message ?? '';
    const createTime = it?.createTime ?? null;

    return {
      id: it?.id ?? it?.taskId ?? `${taskName}-${idx}`, // 若后端有唯一 id，务必替换
      taskName,
      url,
      message,
      createTime,
      _status: normalizeStatus({ url, message }),
      _raw: it,
    };
  });
}

/**
 * 规则：
 * - url 非空 => ready
 * - message 含失败关键词 => failed
 * - 否则 => generating
 */
function normalizeStatus({ url, message }) {
  const u = String(url || '').trim();
  if (u) return 'ready';

  const m = String(message || '').toLowerCase();
  const failedKeywords = [
    '失败',
    '出错',
    '错误',
    '异常',
    'fail',
    'failed',
    'error',
    'exception',
  ];
  if (failedKeywords.some((k) => m.includes(k))) return 'failed';

  return 'generating';
}

async function fetchList() {
  try {
    const res = await exportPipelineLogList(
      {},
      {
        restfulParams: {
          projectId: app.projectInfo?.projectId,
        },
        disabledLoading: true,
      },
    );
    if (res.code === 200 && Array.isArray(res?.data)) {
      return res.data;
    }
    return [];
  } catch {
    return [];
  }
}

// 无登录状态访问
async function fetchListById() {
  if (!props.exportId) {
    return [];
  }
  try {
    const res = await exportPipelineLogListById(
      {
        params: {
          id: props.exportId,
        },
      },
      {
        restfulParams: {
          projectId: app.projectInfo?.projectId,
        },
        disabledLoading: true,
      },
    );
    if (res.code === 200) {
      return [res.data];
    }
    return [];
  } catch {
    return [];
  }
}

/**
 * silent=true：轮询（无 loading、无 toast）
 * silent=false：手动刷新（失败 toast）
 */
async function refreshOnce({ silent } = { silent: true }) {
  if (inFlight) return;
  inFlight = true;
  try {
    const raw = app.simpleAuth ? await fetchListById() : await fetchList();
    list.value = adaptList(raw);
  } catch {
    if (!silent) ElMessage.error('获取导出日志列表失败');
  } finally {
    inFlight = false;
  }
}

async function manualRefresh() {
  tableLoading.value = true;
  try {
    await refreshOnce({ silent: false });
  } finally {
    tableLoading.value = false;
  }
}

async function startPolling() {
  // 打开先静默拉一次
  await refreshOnce({ silent: true });

  if (props.autoStopWhenIdle && generatingCount.value === 0) {
    stopPolling();
    return;
  }
  if (timer != null) return;

  timer = window.setInterval(async () => {
    if (document.hidden) return;
    await refreshOnce({ silent: true });

    if (props.autoStopWhenIdle && generatingCount.value === 0) {
      stopPolling();
    }
  }, props.pollIntervalMs);
}

function stopPolling() {
  if (timer != null) {
    window.clearInterval(timer);
    timer = null;
  }
}

onBeforeUnmount(() => stopPolling());

function download(row) {
  if (!row || row._status !== 'ready') return;

  const url = String(row.url || '').trim();
  if (!url) return ElMessage.warning('暂无可用下载链接');

  triggerDownloadByAnchor(url, row.taskName);
}

/**
 * a 标签触发下载：不新开 tab
 * - download：同源更有效；跨域可能被忽略
 * - 时间戳：防止同 URL 重复点击不触发
 */
function triggerDownloadByAnchor(url, filename) {
  const a = document.createElement('a');
  a.style.display = 'none';

  const sep = url.includes('?') ? '&' : '?';
  a.href = `${url}${sep}_t=${Date.now()}`;

  if (filename) a.setAttribute('download', filename);
  else a.setAttribute('download', '');

  document.body.append(a);
  a.click();
  a.remove();
}

function downloadTooltip(row) {
  if (!row) return '等待导出完成';
  if (row._status === 'generating') return row.message || '等待导出完成';
  if (row._status === 'failed') return row.message || '导出失败，请稍后重试';
  return '等待导出完成';
}

function statusText(s) {
  switch (s) {
    case 'failed': {
      return '失败';
    }
    case 'generating': {
      return '生成中';
    }
    case 'ready': {
      return '成功';
    }
    default: {
      return '未知';
    }
  }
}

function statusTagType(s) {
  switch (s) {
    case 'failed': {
      return 'danger';
    }
    case 'generating': {
      return 'warning';
    }
    case 'ready': {
      return 'success';
    }
    default: {
      return 'info';
    }
  }
}

/** createTime 格式化：支持秒/毫秒时间戳、ISO、常见日期字符串 */
function formatTime(val) {
  if (!val && val !== 0) return '—';
  if (val instanceof Date) return toYmdHm(val);

  const s = String(val).trim();
  if (/^\d+$/.test(s)) {
    const n = Number(s);
    const ms = n < 1e12 ? n * 1000 : n;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? '—' : toYmdHm(d);
  }

  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? s : toYmdHm(d);
}

function toYmdHm(d) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
}
</script>

<template>
  <el-dialog
    v-model="visible"
    class="dialog-common"
    :close-on-click-modal="false"
    @open="startPolling"
    @closed="stopPolling"
  >
    <template #title>
      <span>我的导出</span>
      <el-tooltip placement="right">
        <template #content> 仅保留最近3天的记录，过期自动清理 </template>
        <el-icon style="position: relative; left: 5px; top: 2px">
          <InfoFilled />
        </el-icon>
      </el-tooltip>
    </template>
    <div class="toolbar">
      <el-input
        v-model="keyword"
        placeholder="搜索日志名称"
        clearable
        style="width: 280px"
      />

      <el-select
        v-model="statusFilter"
        placeholder="状态"
        clearable
        style="width: 200px"
      >
        <el-option label="全部" value="" />
        <el-option label="成功" value="ready" />
        <el-option label="生成中" value="generating" />
        <el-option label="失败" value="failed" />
      </el-select>

      <div class="spacer"></div>

      <el-button :loading="tableLoading" @click="manualRefresh">刷新</el-button>
    </div>

    <el-table
      v-loading="tableLoading"
      :data="filteredList"
      row-key="id"
      max-height="600"
      empty-text="暂无导出记录"
      class="table-common"
    >
      <el-table-column prop="taskName" label="日志名称" min-width="380">
        <template #default="{ row }">
          <span class="name" :title="row.taskName">{{ row.taskName }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="createTime" label="创建时间" width="180">
        <template #default="{ row }">
          {{ formatTime(row.createTime) }}
        </template>
      </el-table-column>

      <el-table-column label="状态" width="120">
        <template #default="{ row }">
          <el-tag :type="statusTagType(row._status)">
            {{ statusText(row._status) }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column label="操作" width="140" fixed="right" align="center">
        <template #default="{ row }">
          <el-tooltip
            placement="top"
            :content="downloadTooltip(row)"
            :disabled="row._status === 'ready'"
          >
            <!-- disabled button 不触发 hover，需外包一层 span -->
            <span class="btn-wrap">
              <el-button
                class="download-btn"
                type="primary"
                link
                :disabled="row._status !== 'ready'"
                @click="download(row)"
              >
                下载
              </el-button>
            </span>
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>

    <!-- 不要 footer -->
  </el-dialog>
</template>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}
.spacer {
  flex: 1;
}

.name {
  font-weight: 600;
  max-width: 520px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: inline-block;
}

.btn-wrap {
  display: inline-flex;
}

/* 禁用态：文本置灰更明显（主题差异下也稳） */
.download-btn.is-disabled {
  color: var(--el-text-color-disabled) !important;
  cursor: not-allowed;
}
</style>
