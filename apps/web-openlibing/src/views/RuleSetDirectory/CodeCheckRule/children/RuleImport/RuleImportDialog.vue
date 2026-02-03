<script setup>
import { computed, nextTick, ref, toRefs, watch } from 'vue';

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

const importableCount = computed(
  () =>
    (parsedData.value || []).filter((item) => !isSecurityEnhanceRule(item))
      .length,
);
const disableReason = computed(() => {
  if (importableCount.value === 0) return '未导入规则';
  if (!importType.value) return '未选择导入类型';
  return '';
});
const disableConfirm = computed(() => !!disableReason.value);
const showDisableHint = ref(false);

watch(disableReason, (val) => {
  if (!val) showDisableHint.value = false;
});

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

/* ================= 工具 ================= */

const isSecurityEnhanceRule = (rule) => {
  const tagText = String(rule?.ruleTages ?? '').toLowerCase();
  return tagText.includes('security_enhance');
};

/* ================= 差异分析 ================= */

function analyzeRuleDiffV2(frontend, backend) {
  const resultList = [];
  const duplicateWarnings = [];

  /* ========= 1. 整理前端数据（逐行） ========= */

  const rows = frontend
    .map((r) => ({
      ruleName: r.ruleName.trim(),
      row: r.row,
    }))
    .filter((r) => r.ruleName);

  /* ========= 2. 后端规则计数 ========= */

  const backendCountMap = new Map();
  const backendSecurityCountMap = new Map();
  backend.forEach((r) => {
    const name = r.ruleName?.trim();
    if (!name) return;
    backendCountMap.set(name, (backendCountMap.get(name) || 0) + 1);
    if (isSecurityEnhanceRule(r)) {
      backendSecurityCountMap.set(
        name,
        (backendSecurityCountMap.get(name) || 0) + 1,
      );
    }
  });

  /* ========= 3. 前端重复检查（ruleName -> rows） ========= */

  const frontMap = new Map();
  rows.forEach(({ ruleName, row }) => {
    if (!frontMap.has(ruleName)) {
      frontMap.set(ruleName, []);
    }
    frontMap.get(ruleName).push(row);
  });

  /* ========= 4. 前端重复检查（仅提示一次） ========= */

  frontMap.forEach((rowsList, name) => {
    if (rowsList.length > 1) {
      duplicateWarnings.push({
        level: 'warning',
        rows: rowsList,
        messageParts: {
          label: '警告',
          prefix: '【',
          body: `导入表格行重复，第 ${rowsList.join(', ')} 行`,
          suffix: `】${name}`,
        },
        message: `【警告：导入表格行重复，第 ${rowsList.join(', ')} 行】${name}`,
      });
    }
  });

  /* ========= 5. 后端校验合并提示（按规则名） ========= */

  const backendWarnedNames = new Set();

  frontMap.forEach((rowsList, name) => {
    const backendCount = backendCountMap.get(name) || 0;
    const securityCount = backendSecurityCountMap.get(name) || 0;

    if (backendCount > 1) {
      const hasSecurity = securityCount > 0;
      const messageParts = hasSecurity
        ? {
            label: '警告',
            prefix: '【',
            bodyPrefix: `查询到 ${backendCount} 条规则，`,
            security: `其中 ${securityCount} 条安全增强类规则，自动忽略`,
            suffix: `，第 ${rowsList.join(', ')} 行】${name}`,
          }
        : {
            label: '警告',
            prefix: '【',
            body: `查询到 ${backendCount} 条规则，第 ${rowsList.join(', ')} 行`,
            suffix: `】${name}`,
          };
      resultList.push({
        level: 'warning',
        rows: rowsList,
        securityEnhanceWarning: hasSecurity,
        messageParts,
        message: messageParts
          ? `${messageParts.prefix}${messageParts.security}${messageParts.suffix}`
          : `【警告：查询到 ${backendCount} 条规则，第 ${rowsList.join(', ')} 行】${name}`,
      });
      backendWarnedNames.add(name);
      return;
    }

    if (backendCount === 1 && securityCount === 1) {
      const messageParts = {
        label: '警告',
        prefix: '【',
        security: '查询到 1 条安全增强类规则，自动忽略',
        suffix: `，第 ${rowsList.join(', ')} 行】${name}`,
      };
      resultList.push({
        level: 'warning',
        rows: rowsList,
        securityEnhanceWarning: true,
        messageParts,
        message: `${messageParts.prefix}${messageParts.security}${messageParts.suffix}`,
      });
      backendWarnedNames.add(name);
    }
  });

  /* ========= 6. 逐行生成结果 ========= */

  rows.forEach(({ ruleName, row }) => {
    const backendCount = backendCountMap.get(ruleName) || 0;
    const securityCount = backendSecurityCountMap.get(ruleName) || 0;

    // ❌ 错误：未查询到规则
    if (backendCount === 0) {
      resultList.push({
        level: 'error',
        rows: [row],
        message: `【错误：未查询到规则，第 ${row} 行】${ruleName}`,
      });
      return;
    }

    // 已有合并警告则跳过单行提示
    if (backendWarnedNames.has(ruleName)) return;

    // ✅ 提示：正常查询
    if (backendCount === 1 && securityCount === 0) {
      resultList.push({
        level: 'info',
        rows: [row],
        message: `【提示：查询到 1 条规则，第 ${row} 行】${ruleName}`,
      });
    }
  });

  /* ========= 7. 按行号排序（排除重复提示） ========= */

  resultList.sort((a, b) => {
    return (a.rows?.[0] ?? 0) - (b.rows?.[0] ?? 0);
  });

  return {
    list: [...duplicateWarnings, ...resultList],
    total: rows.length,
    hasError: resultList.some((i) => i.level === 'error'),
    hasWarning: resultList.some((i) => i.level === 'warning'),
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
        message: '【错误：未查询到任何规则】请检查 Excel 是否为空或全部被过滤',
      },
    ];
  }
  return [];
};

const buildImportResult = ({ parseErrors, diffResult, importableCount }) => {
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
    importableCount: importableCount ?? 0,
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
    const importableCount = backendRules.filter(
      (item) => !isSecurityEnhanceRule(item),
    ).length;
    // 4. ⭐ 统一结果构建
    result.value = buildImportResult({
      parseErrors: errors,
      diffResult: diff,
      importableCount,
    });
  } catch (error) {
    ElMessage.error(error.message);
  } finally {
    parsing.value = false;
  }
};

/* ================= 确认导入 ================= */

const handleConfirm = () => {
  if (disableReason.value) {
    ElMessage.warning(disableReason.value);
    return;
  }
  const filteredImportList = (parsedData.value || []).filter(
    (item) => !isSecurityEnhanceRule(item),
  );
  emit('confirm', {
    importType: importType.value,
    importList: filteredImportList,
  });
  emit('update:visible', false);
};

const handleDisabledConfirm = () => {
  if (disableReason.value) {
    showDisableHint.value = true;
  }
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
        >
          下载模板
        </a>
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
    <div v-if="result" class="section">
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
        v-if="disableConfirm"
        type="primary"
        class="is-disabled"
        @click="handleDisabledConfirm"
      >
        确认
      </el-button>
      <el-button
        v-else
        type="primary"
        :disabled="result?.hasError"
        @click="handleConfirm"
      >
        确认
      </el-button>
      <div v-if="showDisableHint && disableReason" class="confirm-error">
        {{ disableReason }}
      </div>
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
.confirm-error {
  margin-top: 6px;
  color: #f56c6c;
  font-size: 12px;
}
</style>
