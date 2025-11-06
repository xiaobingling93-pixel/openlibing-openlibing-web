<template>
  <div class="noPermission-container">
    <div class="noPermission-main">
      <img src="@/assets/images/home/noPermission.png" alt="" />
      <div class="txt1">暂无权限，可通过右侧{{ getNoticeMsg() }}联系客服</div>
    </div>
  </div>
</template>

<script setup>

import { useAppStore } from "@/stores/app.js";

const app = useAppStore()

function getNoticeMsg() {
  return app.user?.haveUniportal ? '12345' : '反馈组件'
}

</script>

<style lang="less" scoped>
.noPermission-container {
  height: calc(100% - 50px);
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  .noPermission-main {
    text-align: center;
    color: #252b3a;
    img {
      width: 300px;
      height: auto;
    }
    .txt1 {
      font-weight: bold;
      font-size: 23px;
    }
  }
}
</style>
