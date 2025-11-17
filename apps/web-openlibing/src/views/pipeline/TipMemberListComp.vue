<script setup lang="ts">
const props = defineProps({
  tooltipDisabled: [Boolean, undefined],
})
</script>

<template>
  <el-tooltip
    effect="dark"
    placement="top"
    :disabled="!!props.tooltipDisabled"
  >
    <template #default>
      <slot name="default" />
    </template>
    <template #content>
      无操作权限，请联系
      <el-link
        style="font-size: 12px; vertical-align: baseline;"
        type="primary"
        @click="$router.push({
          path: '/apps/project',
          query: {
            showCurrent: 'true',
          },
        })"
      >
        CIE（流水线工程师）或项目管理员
      </el-link>
    </template>
  </el-tooltip>
</template>
