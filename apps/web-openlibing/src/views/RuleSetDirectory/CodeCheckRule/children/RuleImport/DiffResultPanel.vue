<script setup>
import { computed, ref } from 'vue';

const props = defineProps({
  result: {
    type: Object,
    required: true,
  },
});

/* ================= 显示控制（默认） ================= */

const showError = ref(true);
const showWarning = ref(true);
const showInfo = ref(false);

/* ================= 统计 ================= */

const errorCount = computed(
  () => props.result.list.filter((i) => i.level === 'error').length,
);

const warningCount = computed(
  () => props.result.list.filter((i) => i.level === 'warning').length,
);

const infoCount = computed(
  () => props.result.list.filter((i) => i.level === 'info').length,
);

/* ================= 过滤后的列表 ================= */

const filteredList = computed(() => {
  return props.result.list.filter((item) => {
    if (item.level === 'error') return showError.value;
    if (item.level === 'warning') return showWarning.value;
    if (item.level === 'info') return showInfo.value;
    return true;
  });
});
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
      <span
        class="header-item warning"
        :class="{ active: showWarning }"
        @click="showWarning = !showWarning"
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
    </div>

    <!-- ================= 唯一滚动区 ================= -->
    <div class="result-body">
      <ul v-if="filteredList.length > 0" class="result-list">
        <li
          v-for="(item, index) in filteredList"
          :key="index"
          class="result-item"
          :class="[item.level]"
        >
          {{ item.message }}
        </li>
      </ul>

      <div v-else class="result-empty">当前筛选条件下无可展示结果</div>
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
  background: rgba(0, 0, 0, 0.04);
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
}

/* ===== 颜色语义 ===== */

.error {
  color: #f56c6c;
}

.warning {
  color: #e6a23c;
}

.info {
  color: #67c23a; /* ✅ 成功绿色 */
}

.result-empty {
  color: #909399;
  font-style: italic;
}
</style>
