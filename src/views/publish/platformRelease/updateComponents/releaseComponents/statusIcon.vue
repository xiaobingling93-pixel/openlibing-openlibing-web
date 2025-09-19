<template>
  <el-icon v-if="status === 'check'" :size="20">
    <Check />
  </el-icon>
  <el-icon v-else-if="status === 'close'" :size="20">
    <Close />
  </el-icon>
  <el-icon v-else-if="status === 'loading'" :size="20">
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
      default: ''
    }
  },
  data () {
    return {}
  },
  methods: {
    
  }
}
</script>
<style lang="less" scoped>

</style>
