<template>
    <div
      class="app-content"
      :style="{
        paddingTop: paddingTop
      }"
    >
        <slot></slot>
    </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useAppStore } from '@/stores/app';

const app = useAppStore();
const paddingTop = ref('74px');

watch(
  () => app.showBroadcast,
  (newVal) => {
    paddingTop.value = (newVal === 'true' || !newVal) ? '74px' : '40px';
  },
  {
    immediate: true,
  },
);
</script>

<style scoped lang="scss">
.app-content {
    height: 100%;
}
</style>
