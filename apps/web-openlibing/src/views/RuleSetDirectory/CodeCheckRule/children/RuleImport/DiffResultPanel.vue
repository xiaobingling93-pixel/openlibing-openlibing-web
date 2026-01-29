<script setup>
import { computed, ref, watch } from 'vue';

const props = defineProps({
  result: {
    type: Object,
    required: true,
  },
});

/* ================= 显示控制（默认） ================= */

const showError = ref(true);
const showWarningAll = ref(true);
const showNormalWarning = ref(true);
const showInfo = ref(false);
const showSecurityEnhanceWarning = ref(true);

/* ================= 统计 ================= */

const errorCount = computed(
  () => props.result.list.filter((i) => i.level === 'error').length,
);

const warningCount = computed(
  () => props.result.list.filter((i) => i.level === 'warning').length,
);

const normalWarningCount = computed(
  () =>
    props.result.list.filter(
      (i) => i.level === 'warning' && !i.securityEnhanceWarning,
    ).length,
);

const securityEnhanceWarningCount = computed(
  () =>
    props.result.list.filter(
      (i) => i.level === 'warning' && i.securityEnhanceWarning,
    ).length,
);

const hasSecurityEnhanceWarnings = computed(
  () => securityEnhanceWarningCount.value > 0,
);

const infoCount = computed(
  () => props.result.list.filter((i) => i.level === 'info').length,
);

watch(
  [errorCount, warningCount],
  ([errors, warnings]) => {
    if (errors === 0 && warnings === 0) {
      showInfo.value = true;
    }
  },
  { immediate: true },
);

/* ================= 过滤后的列表 ================= */

const filteredList = computed(() => {
  return props.result.list.filter((item) => {
    if (item.level === 'error') return showError.value;
    if (item.level === 'warning') {
      if (!showWarningAll.value) return false;
      if (!hasSecurityEnhanceWarnings.value) return true;
      if (item.securityEnhanceWarning) {
        return showSecurityEnhanceWarning.value;
      }
      return showNormalWarning.value;
    }
    if (item.level === 'info') return showInfo.value;
    return true;
  });
});

const syncWarningAll = () => {
  showWarningAll.value =
    showNormalWarning.value || showSecurityEnhanceWarning.value;
};

const toggleWarningAll = () => {
  const next = !showWarningAll.value;
  showWarningAll.value = next;
  showNormalWarning.value = next;
  showSecurityEnhanceWarning.value = next;
};

const toggleNormalWarning = () => {
  showNormalWarning.value = !showNormalWarning.value;
  syncWarningAll();
};

const toggleSecurityWarning = () => {
  showSecurityEnhanceWarning.value = !showSecurityEnhanceWarning.value;
  syncWarningAll();
};
</script>

<template>
  <div class="result-panel">
    <!-- ================= 头部（统计即控制） ================= -->
    <div class="result-header">
      <span
        class="header-item info"
        :class="{ active: showInfo }"
        @click="showInfo = !showInfo"
      >
        正常 {{ infoCount }}
      </span>
      <div v-if="hasSecurityEnhanceWarnings" class="warning-group">
        <span
          class="header-item warning warning-all"
          :class="{ active: showWarningAll }"
          @click="toggleWarningAll"
        >
          警告 {{ warningCount }}
        </span>
        <span
          class="header-item warning warning-normal warning-sub"
          :class="{ active: showNormalWarning }"
          @click="toggleNormalWarning"
        >
          其他 {{ normalWarningCount }}
        </span>
        <span
          class="header-item warning warning-security warning-sub"
          :class="{ active: showSecurityEnhanceWarning }"
          @click="toggleSecurityWarning"
        >
          安全增强 {{ securityEnhanceWarningCount }}
        </span>
      </div>
      <span
        v-else
        class="header-item warning warning-all"
        :class="{ active: showWarningAll }"
        @click="toggleWarningAll"
      >
        警告 {{ warningCount }}
      </span>
      <span
        class="header-item error"
        :class="{ active: showError }"
        @click="showError = !showError"
      >
        错误 {{ errorCount }}
      </span>
      <span
        v-if="typeof result.importableCount === 'number' && errorCount === 0"
        class="header-item importable-count"
      >
        可导入规则 {{ result.importableCount }} 条
      </span>
    </div>

    <!-- ================= 唯一滚动区 ================= -->
    <div class="result-body">
      <ul class="result-list">
        <li
          v-for="(item, index) in filteredList"
          :key="index"
          class="result-item"
          :class="[item.level]"
        >
          <template v-if="item.messageParts">
            {{ item.messageParts.prefix }}
            <span v-if="item.messageParts.label" class="warning-label">
              {{ item.messageParts.label }}
            </span>
            <template v-if="item.messageParts.label">：</template>
            <template v-if="item.messageParts.body">
              {{ item.messageParts.body }}
            </template>
            <template v-if="item.messageParts.security">
              <template v-if="item.messageParts.bodyPrefix">
                {{ item.messageParts.bodyPrefix }}
              </template>
              <span class="security-text">{{ item.messageParts.security }}</span>
            </template>
            {{ item.messageParts.suffix }}
          </template>
          <template v-else>
            {{ item.message }}
          </template>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
/* ===== 容器：用 flex 解决双滚动 ===== */

.result-panel {
  display: flex;
  flex-direction: column;
  height: 320px; /* 外部给定高度 */
  border: 1px solid #ebeef5;
  border-radius: 4px;
  font-size: 13px;
}

/* ===== 头部：不滚动 ===== */

.result-header {
  flex: 0 0 auto;
  display: flex;
  gap: 16px;
  padding: 8px 12px;
  border-bottom: 1px solid #ebeef5;
  background: #fafafa;
  align-items: center;
}

/* 警告组：1 包 2 */
.warning-group {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.warning-sub {
  font-size: 10px;
  padding: 0 4px;
  line-height: 1.4;
  border-radius: 10px;
  opacity: 0.85;
}

.importable-count {
  margin-left: auto;
  color: #606266;
  opacity: 0.85;
}

/* 统计项即按钮 */

.header-item {
  cursor: pointer;
  padding: 2px 8px;
  border-radius: 12px;
  user-select: none;
  opacity: 0.4;
  transition: all 0.2s;
}

.header-item.active {
  opacity: 1;
  font-weight: 600;
  background: rgba(0, 0, 0, 0.08);
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.06);
}

/* ===== 唯一滚动区 ===== */

.result-body {
  flex: 1;
  overflow-y: auto;
  padding: 8px 12px;
}

.result-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.result-item {
  margin-bottom: 6px;
  line-height: 1.5;
  color: #606266;
}

/* ===== 颜色语义 ===== */

.error {
  color: #f56c6c;
}

.warning {
  color: #c9a25a;
}

.warning-all {
  color: #e6a23c;
}

.warning-normal {
  color: #c9a25a;
}

.warning-security {
  color: #d45d00;
}

.info {
  color: #67c23a; /* ✅ 成功绿色 */
}

.security-text {
  color: #d45d00;
  font-weight: 600;
}

.warning-label {
  color: #c9a25a;
  font-weight: 600;
}

</style>
