<template>
  <div>
    <el-container class="container">
      <el-header class="header" @click="showMain = !showMain">
        <el-icon>
          <caret-right v-if="showMain" />
          <caret-bottom v-else />
        </el-icon>
        <slot name="header"></slot>
      </el-header>
      <el-main v-show="showMain" class="main">
        <slot name="main"></slot>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>

import { ref } from 'vue';
import { CaretBottom, CaretRight } from '@element-plus/icons-vue';

const showMain = ref(true)
</script>

<style scoped lang="less">
.container {
  border: 1px solid #e3e9ed;
  border-radius: 4px;
  .header {
    text-align: left;
    padding: 15px;
    display: flex;
    align-items: center;
    background: #f4f4f5;
  }
  .main {
    padding: 0;
  }
}
</style>