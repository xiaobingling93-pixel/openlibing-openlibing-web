<template>
    <div class="loading-c" v-if="app.loading">
    </div>
</template>

<script lang="ts" setup>
import { useAppStore } from '@/stores/app';

const app = useAppStore();
</script>

<style scoped lang="scss">
.loading-c {
    position: fixed;
    width: 100%;
    height: 100%;
    z-index: 9000;
}
</style>
