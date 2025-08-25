<template>
  <div class="test-manage-container">
    <el-button
      type="primary"
      class="button-text"
      v-uem-record="{ operationModule: '一键登录' }"
      @click="oneClickLogin"
    >
      一键登录
    </el-button>
    
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { huaweiCloudHref } from '@/views/AccountManage/config.ts';
import { goToNotice } from '@/utils/until.js';

const oneClickLogin = () => {
  goToNotice(huaweiCloudHref.value);
};

</script>

<style lang="less" scoped>
.test-manage-container{
  background-color: #ffffff;
  border-radius: 4px;
  padding: 20px;
  min-height: 100%;
  overflow: auto;
  .el-button{
    padding: 10px 12px;
    font-size: 14px;
  }
}
</style>
