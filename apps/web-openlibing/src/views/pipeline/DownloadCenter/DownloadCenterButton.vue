<script setup>
defineProps({
  badge: { type: Number, default: 0 },
});

defineEmits(['open']);
</script>

<template>
  <el-button type="primary" @click="$emit('open')">
    我的导出
    <el-badge v-if="badge && badge > 0" :value="badge" class="ml-8" />
  </el-button>
</template>

<style scoped>
.ml-8 {
  margin-left: 8px;
}
</style>
