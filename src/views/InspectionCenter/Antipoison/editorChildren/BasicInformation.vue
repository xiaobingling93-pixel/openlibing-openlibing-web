<template>
  <div class="basic-info-container">
    <div class="cl-basic-item">
      <div class="cl-label"><span>组织</span></div>
      <div class="cl-input">
        <el-input v-model="detailData.taskName" disabled></el-input>
      </div>
    </div>
    <div class="cl-basic-item">
      <div class="cl-label"><span>仓库</span></div>
      <div class="cl-input">
        <el-input v-model="detailData.repoName" disabled />
      </div>
    </div>
    <div class="cl-basic-item">
      <div class="cl-label"><span>分支</span></div>
      <div class="cl-input">
        <el-input v-model="detailData.branch" disabled />
      </div>
    </div>
  </div>
</template>

<script setup>
import {toRefs} from 'vue'

const props = defineProps({
  detailData: {
    type: Object,
  }
})

const { detailData } = toRefs(props)



</script>
<style lang="less" scoped>
.cl-basic-item {
  margin-top: 10px;
  display: flex;
  flex-direction: row;
  align-items: center;
  .cl-label {
    width: 150px;
  }
  .cl-input {
    margin-left: 20px;
    width: 300px;
  }
}
</style>
