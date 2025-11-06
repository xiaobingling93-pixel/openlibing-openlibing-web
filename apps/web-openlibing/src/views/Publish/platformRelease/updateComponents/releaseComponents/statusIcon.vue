<template>
  <el-icon v-if="status === 'check'" :size="size" :class="status">
    <Check />
  </el-icon>
  <el-icon v-else-if="status === 'close'" :size="size" :class="status">
    <Close />
  </el-icon>
  <el-icon v-else-if="status === 'loading'" :size="size" :class="status">
    <Loading />
  </el-icon>
  <i v-else :class="status" />
</template>

<script>
import { Check, Close, Loading } from '@element-plus/icons-vue';
export default {
  props: {
    status: {
      type: String,
      default: '',
    },
    size: {
      type: Number,
      default: 20,
    },
  },
  data() {
    return {};
  },
  methods: {},
};
</script>
<style lang="less" scoped>
.el-icon.loading {
  animation: rotate 3s linear infinite;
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
