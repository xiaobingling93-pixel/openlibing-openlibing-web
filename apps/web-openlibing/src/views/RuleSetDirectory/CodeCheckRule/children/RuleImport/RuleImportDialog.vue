<script setup>
import { computed, nextTick, ref, toRefs } from 'vue';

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
const fileList = ref([]);
const parsing = ref(false);
const excelData = ref([]);
const parsedData = ref([]);
const result = ref();
const importRuleNames = computed(() =>
  excelData.value.map((item) => item.ruleName),
);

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
  // 只允许一个文件，覆盖旧的
  fileList.value = [];
  await nextTick();
  fileList.value = [f];
  file.value = f;
  await parseAndDiff();
};
const handleRemove = () => {
  fileList.value = [];
  file.value = null;
  excelData.value = [];
  result.value = null;
};

/* ================= 差异分析 ================= */

function analyzeRuleDiffV2(frontend, backend) {
  /* ========= 1. 前端数据整理 ========= */

  const frontList = frontend
    .map((r) => ({
      ruleName: r.ruleName.trim(),
      row: r.row,
    }))
    .filter((r) => r.ruleName);

  /* ========= 2. 后端规则计数 ========= */

  const backendCountMap = new Map();
  backend.forEach((r) => {
    const name = r.ruleName?.trim();
    if (!name) return;
    backendCountMap.set(name, (backendCountMap.get(name) || 0) + 1);
  });

  /* ========= 3. 前端重复检查 ========= */

  const frontMap = new Map(); // ruleName -> rows[]
  frontList.forEach(({ ruleName, row }) => {
    if (!frontMap.has(ruleName)) {
      frontMap.set(ruleName, []);
    }
    frontMap.get(ruleName).push(row);
  });

  const diffList = [];

  /* ========= 4. 错误 1：未找到匹配规则 ========= */

  frontMap.forEach((rows, ruleName) => {
    if (!backendCountMap.has(ruleName)) {
      rows.forEach((row) => {
        diffList.push({
          level: 'error',
          type: 'NOT_FOUND',
          ruleName,
          rows: [row],
          message: `【错误：未找到匹配规则，第 ${row} 行】${ruleName}`,
        });
      });
    }
  });

  /* ========= 5. 警告 1：前端重复规则 ========= */

  frontMap.forEach((rows, ruleName) => {
    if (rows.length > 1) {
      diffList.push({
        level: 'warning',
        type: 'DUPLICATE_FRONT',
        ruleName,
        rows,
        message: `【警告：导入重复规则名，第 ${rows.join(', ')} 行】${ruleName}`,
      });
    }
  });

  /* ========= 6. 警告 2：后端匹配到多条 ========= */

  frontMap.forEach((rows, ruleName) => {
    const backendCount = backendCountMap.get(ruleName);
    if (backendCount && backendCount > 1) {
      rows.forEach((row) => {
        diffList.push({
          level: 'warning',
          type: 'MULTIPLE_BACKEND',
          ruleName,
          rows: [row],
          backendCount,
          message: `【警告：匹配到 ${backendCount} 条规则，第 ${row} 行】${ruleName}`,
        });
      });
    }
  });

  /* ========= 7. 按 Excel 行号排序 ========= */

  diffList.sort((a, b) => {
    return Math.min(...a.rows) - Math.min(...b.rows);
  });

  return {
    list: diffList,
    hasError: diffList.some((d) => d.level === 'error'),
    hasWarning: diffList.some((d) => d.level === 'warning'),
    total: frontList.length,
  };
}

/* ================= 解析 + 差异分析 ================= */

const buildParseErrorResults = (errors) => {
  return errors.map((e) => ({
    level: 'error',
    rows: [e.row],
    message: `【错误：表格校验失败，第 ${e.row} 行】${e.message}`,
  }));
};

const buildZeroCountError = (total) => {
  if (total === 0) {
    return [
      {
        level: 'error',
        message: '【错误：未导入任何规则】请检查 Excel 是否为空或全部被过滤',
      },
    ];
  }
  return [];
};

const buildImportResult = ({ parseErrors, diffResult }) => {
  const list = [];

  // 1️⃣ 解析阶段错误（最优先）
  if (parseErrors?.length) {
    list.push(...buildParseErrorResults(parseErrors));
  }

  // 2️⃣ 差异分析结果
  if (diffResult?.list?.length) {
    list.push(...diffResult.list);
  }

  // 3️⃣ 0 条导入错误（⚠️ 新规则）
  list.push(...buildZeroCountError(diffResult?.total ?? 0));

  return {
    list,
    total: diffResult?.total ?? 0,
    hasError: list.some((i) => i.level === 'error'),
    hasWarning: list.some((i) => i.level === 'warning'),
  };
};

const parseAndDiff = async () => {
  if (!file.value) return;

  parsing.value = true;
  result.value = null;

  try {
    // 1. 前端解析
    const { data, errors } = await parseExcel(file.value);

    // 2. 请求后端
    excelData.value = data;
    const backendRules = await fetchBackendRules();
    parsedData.value = backendRules;
    // 3. 差异分析
    const diff = analyzeRuleDiffV2(data, backendRules);
    // 4. ⭐ 统一结果构建
    result.value = buildImportResult({
      parseErrors: errors,
      diffResult: diff,
    });
  } catch (error) {
    ElMessage.error(error.message);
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
          >下载模板</a
        >
      </div>
      <el-upload
        drag
        :auto-upload="false"
        :file-list="fileList"
        accept=".xlsx"
        :disabled="parsing"
        :on-remove="handleRemove"
        :on-change="(f) => handleFile(f.raw)"
      >
        <el-icon><UploadFilled /></el-icon>
        <div class="el-upload__text">将 xlsx 文件拖到此处，或点击上传</div>
      </el-upload>
    </div>

    <!-- 2️⃣ 差异展示 -->
    <div v-if="result" class="section diff-panel">
      <DiffResultPanel :result="result" />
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
        :disabled="result?.hasError"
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
