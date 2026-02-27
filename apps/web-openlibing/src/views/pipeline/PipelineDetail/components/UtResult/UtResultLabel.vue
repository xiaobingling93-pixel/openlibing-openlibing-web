<script setup>
import { Paperclip, QuestionFilled } from '@element-plus/icons-vue';
</script>

<template>
  <span class="test-result-label">
    <span>UT门禁详情</span>
    <el-tooltip placement="right">
      <template #content>
        <div>UT门禁结果会随着顶部的任务分析进度不断更新，直到分析完成</div>
        <div>
          <a href="/apps/helpCenter?id=205" target="_blank" class="link-text">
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
