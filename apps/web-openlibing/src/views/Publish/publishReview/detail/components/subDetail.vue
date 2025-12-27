<template>
  <div class="sub-detail-container">
    <div class="header" @click="changeShow">
      <span :class="customLabelClass" style="margin-right: 5px">
        {{ label }}
      </span>
      <el-icon v-if="isShow">
        <ArrowUp />
      </el-icon>
      <el-icon v-else>
        <ArrowDown />
      </el-icon>
    </div>
    <div v-if="isShow" class="content">
      <slot name="content"></slot>
    </div>
  </div>
</template>

<script setup>
import { ref, toRefs } from "vue";

import { ArrowDown, ArrowUp } from '@element-plus/icons-vue';

const props = defineProps(['label', 'customLabelClass']);
const { label } = toRefs(props);
const isShow = ref(true);

function changeShow() {
  isShow.value = !isShow.value;
}
</script>
<style lang="less">
.sub-detail-container {
  .header {
    display: flex;
    align-items: center;
    line-height: 32px;
  }
  .content {
    padding: 5px 0;
  }
}
</style>
