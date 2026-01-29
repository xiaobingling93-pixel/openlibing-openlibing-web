<script setup lang="ts">
const props = defineProps({
  tooltipDisabled: {
    type: Boolean,
    required: false,
  },
  content: {
    type: String,
    required: false,
  },
});
</script>

<template>
  <el-tooltip
    effect="dark"
    placement="top"
    :content="content"
    :disabled="!content && props.tooltipDisabled"
  >
    <template #default>
      <slot name="default" />
    </template>
    <template #content v-if="!props.tooltipDisabled">
      无操作权限，请联系
      <el-link
        style="font-size: 12px; vertical-align: baseline"
        type="primary"
        @click="
          $router.push({
            path: '/apps/project',
            query: {
              showCurrentProjectManagers: 'true',
            },
          })
        "
      >
        项目管理员
      </el-link>
    </template>
  </el-tooltip>
</template>
