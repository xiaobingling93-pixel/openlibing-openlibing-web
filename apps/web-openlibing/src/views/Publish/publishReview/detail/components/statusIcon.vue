<template>
  <div v-if="status" :class="['status-icon', status]">
    <el-icon v-if="status === 'execute_success'" :size="16">
      <Select />
    </el-icon>
    <el-icon v-if="status === 'execute_failed'" :size="16">
      <Close />
    </el-icon>
    <el-icon v-if="status === 'executing'" :size="16">
      <Loading />
    </el-icon>
  </div>
</template>

<script setup lang="ts">
import { ref, toRefs } from 'vue';
import { Select, Close, Loading } from '@element-plus/icons-vue';
const props = defineProps(['status']);
const { status } = toRefs(props);
</script>

<style lang="less" scoped>
.status-icon {
  width: 23px;
  height: 23px;
  border: 1px solid #fff;
  -webkit-box-shadow: 0 1px 3px 0 hsla(0, 0%, 54.9%, 0.32);
  box-shadow: 0 1px 3px 0 hsla(0, 0%, 54.9%, 0.32);
  border-radius: 50%;
  color: #fff;
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 6px;
  &.can_execute {
    background-color: #c4cbdd;
    border: 2px solid #ffffff;
    display: inline-block;
  }
  &.execute_success {
    background-color: #47ba89;
  }
  &.executing {
    background-color: #47ba89;
    animation: rotate 2s linear infinite;
  }
  &.execute_failed {
    background-color: #df6979;
  }
}

@keyframes rotate {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>
