<script setup>
import { Paperclip, QuestionFilled } from '@element-plus/icons-vue';
</script>

<template>
  <span class="build-product-label">
    <span>构建产物</span>
    <el-tooltip placement="right">
      <template #content>
        <div>1. 产物下载地址支持单文件（旧）和批量（新）两种适配方式获取</div>
        <div>
          2.
          PR流水线通过后台自动轮询分析产物，其他流水线在查看构建产物页面后触发产物分析
        </div>
        <div>
          <a href="/apps/helpCenter?id=135" target="_blank" class="link-text">
            <el-icon>
              <Paperclip />
            </el-icon>
            <span style="position: relative; left: 2px">帮助文档</span>
          </a>
        </div>
      </template>
      <el-icon style="position: relative; left: 2px">
        <QuestionFilled />
      </el-icon>
    </el-tooltip>
  </span>
</template>

<style lang="less" scoped>
.build-product-label {
  display: inline-flex;
  align-items: center;
}
.link-text {
  color: var(--el-color-primary, #526ecc);
  &:hover {
    text-decoration: underline;
  }
}
</style>
