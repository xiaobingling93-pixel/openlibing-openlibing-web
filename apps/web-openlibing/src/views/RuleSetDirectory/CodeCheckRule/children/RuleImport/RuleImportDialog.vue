<script setup>
import { computed, ref, toRefs } from 'vue';

import { useAppStore } from '@/stores/app';
import { ElMessage } from 'element-plus';

import { getCodeCheckRule } from '#/api/ruleSetAndInspection/api';
import { useFrontendExcelParser } from '#/hooks/useFrontendExcelParser';

import DiffResultPanel from './DiffResultPanel.vue';
/* ================= Props / Emits ================= */

const props = defineProps({
  visible: {
    type: Boolean,
    required: true,
  },
  language: {
    type: String,
    required: true,
  },
});
const emit = defineEmits(['update:visible', 'confirm']);
const { visible, language } = toRefs(props);
const app = useAppStore();
/* ================= 状态 ================= */

const importType = ref(null); // 'full' | 'incremental'
const file = ref(null);

const parsing = ref(false);
const excelData = ref([]);
const parsedData = ref([]);
const importRuleNames = computed(() =>
  excelData.value.map((item) => item.ruleName),
);
const diffResult = ref(null);

/* ================= Excel Parser ================= */

const { parseExcel } = useFrontendExcelParser([
  {
    key: 'ruleName',
    header: '规则名称',
    required: true,
  },
]);

/* ================= 上传前校验 ================= */

const canUpload = computed(() => !!importType.value);

/* ================= 文件选择 / 拖拽 ================= */

const handleFile = async (f) => {
  file.value = f;
  await parseAndDiff();
};

/* ================= 差异分析 ================= */

const diffImportRuleList = (frontend, backend) => {
  const front = frontend
    .map((r) => ({
      ruleName: r.ruleName.trim(),
      row: r.row,
    }))
    .filter((r) => r.ruleName);

  const back = backend.map((r) => r.ruleName.trim()).filter(Boolean);

  /* ========== 构建前端映射 ========= */

  const frontMap = new Map();
  front.forEach(({ ruleName, row }) => {
    if (!frontMap.has(ruleName)) {
      frontMap.set(ruleName, []);
    }
    frontMap.get(ruleName).push(row);
  });

  /* ========== 构建后端计数 ========= */

  const backCountMap = new Map();
  back.forEach((name) => {
    backCountMap.set(name, (backCountMap.get(name) || 0) + 1);
  });

  /* ========== 差异 1：前端 → 后端多对一 ========= */

  const frontendToMultipleBackend = [];

  frontMap.forEach((rows, ruleName) => {
    const backendCount = backCountMap.get(ruleName);
    if (backendCount && backendCount > 1) {
      frontendToMultipleBackend.push({
        ruleName,
        frontendRows: rows,
        backendCount,
      });
    }
  });

  /* ========== 差异 2：前端有，后端没有 ========= */

  const onlyInFrontend = [];

  frontMap.forEach((rows, ruleName) => {
    if (!backCountMap.has(ruleName)) {
      onlyInFrontend.push({
        ruleName,
        frontendRows: rows,
      });
    }
  });

  /* ========== 差异 3：后端有，前端没有 ========= */

  const onlyInBackend = [];

  backCountMap.forEach((count, ruleName) => {
    if (!frontMap.has(ruleName)) {
      onlyInBackend.push({
        ruleName,
        backendCount: count,
      });
    }
  });

  return {
    frontendToMultipleBackend,
    onlyInFrontend,
    onlyInBackend,
  };
};

/* ================= 解析 + 差异分析 ================= */

const parseAndDiff = async () => {
  if (!file.value) return;

  parsing.value = true;
  diffResult.value = null;

  try {
    // 1. 前端解析
    const { data, errors } = await parseExcel(file.value);
    if (errors.length > 0) {
      ElMessage.error(`第 ${errors[0].row} 行错误：${errors[0].message}`);
      return;
    }

    excelData.value = data;

    // 2. 请求后端
    const backendRules = await fetchBackendRules();
    parsedData.value = backendRules;
    // 3. 差异分析
    diffResult.value = diffImportRuleList(data, backendRules);
  } finally {
    parsing.value = false;
  }
};

/* ================= 确认导入 ================= */

const handleConfirm = () => {
  if (!canUpload.value) {
    ElMessage.warning('请先选择导入类型');
    return;
  }
  emit('confirm', {
    importType: importType.value,
    importList: parsedData.value,
    diffResult: diffResult.value,
  });
  emit('update:visible', false);
};

async function fetchBackendRules() {
  const { result, code, message } = await getCodeCheckRule({
    data: {
      ruleNames: importRuleNames.value,
      language: language.value,
    },
    params: { projectId: app.projectInfo.projectId },
  });
  let backendRules = [];
  if (code === 200) {
    backendRules = result?.codeCheckRuleVos ?? [];
  } else {
    ElMessage.error(message);
  }
  return backendRules;
}
</script>
<template>
  <el-dialog
    class="dialog-common"
    :model-value="visible"
    title="导入规则"
    width="720px"
    @close="emit('update:visible', false)"
  >
    <!-- 1️⃣ 文件上传 -->
    <div class="section">
      <div class="label">
        <span>支持导入xlsx文件启用规则，</span>
        <a
          class="link-text"
          href="https://openlibing-codecheck.obs.cn-north-4.myhuaweicloud.com/ruleset/ruleSetImportTemplate/%E8%A7%84%E5%88%99%E9%9B%86%E5%AF%BC%E5%85%A5%E6%A8%A1%E6%9D%BF.xlsx"
          download
          >下载模板</a>
      </div>
      <el-upload
        drag
        :auto-upload="false"
        :show-file-list="false"
        accept=".xlsx"
        :disabled="parsing"
        :on-change="(f) => handleFile(f.raw)"
      >
        <el-icon><UploadFilled /></el-icon>
        <div class="el-upload__text">将 xlsx 文件拖到此处，或点击上传</div>
      </el-upload>
    </div>

    <!-- 2️⃣ 差异展示 -->
    <div v-if="diffResult" class="section diff-panel">
      <DiffResultPanel :diff="diffResult" />
    </div>
    <!-- 3️⃣ 导入类型 -->
    <div class="section">
      <div class="label">导入类型</div>
      <el-radio-group v-model="importType">
        <el-radio value="full"> 全量导入 </el-radio>
        <el-radio value="incremental"> 增量导入 </el-radio>
      </el-radio-group>
    </div>
    <!-- Footer -->
    <template #footer>
      <el-button @click="emit('update:visible', false)"> 取消 </el-button>
      <el-button
        type="primary"
        :disabled="excelData.length === 0"
        @click="handleConfirm"
      >
        确认
      </el-button>
    </template>
  </el-dialog>
</template>
<style scoped>
.section {
  margin-bottom: 16px;
}
.label {
  margin-bottom: 8px;
  font-weight: 600;
}
.link-text {
  color: var(--el-color-primary, #526ecc);
  &:hover {
    text-decoration: underline;
  }
}
.diff-panel {
  max-height: 240px;
  overflow: auto;
  border: 1px solid #ebeef5;
  padding: 8px;
}
</style>
