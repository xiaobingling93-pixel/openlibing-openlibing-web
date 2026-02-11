<script setup>
import { Paperclip, QuestionFilled } from '@element-plus/icons-vue';
</script>

<template>
  <span class="test-result-label">
    <span>测试结果</span>
    <el-tooltip placement="right">
      <template #content>
        <div>
          1. 根据日志关键字Test Cases OBS Upload Url:获取结果文件下载地址
        </div>
        <div>
          2.
          PR级流水线后台自动轮询分析测试用例，其他流水线需打开流水线页面后触发，分析进度与【构建产物】一致
        </div>
        <div>
          <a href="/apps/helpCenter?id=134" target="_blank" class="link-text">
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
.test-result-label {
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
