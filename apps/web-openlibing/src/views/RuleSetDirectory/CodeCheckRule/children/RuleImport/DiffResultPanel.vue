<script setup>
defineProps({
  result: {
    type: Object,
    required: true,
  },
});
</script>

<template>
  <div class="result-panel">
    <ul v-if="result.list.length > 0">
      <li
        v-for="(item, index) in result.list"
        :key="index"
        class="result-item"
        :class="[
          item.level === 'error'
            ? 'error'
            : item.level === 'warning'
              ? 'warning'
              : 'info',
        ]"
      >
        {{ item.message }}
      </li>
    </ul>

    <!-- 理论上不会出现，但兜底 -->
    <div v-else class="info">已导入 {{ result.total }} 条规则</div>
  </div>
</template>

<style scoped>
.result-item {
  margin-bottom: 6px;
  font-size: 13px;
}

.error {
  color: #f56c6c;
}

.warning {
  color: #e6a23c;
}

.info {
  color: #67c23a;
}
</style>
