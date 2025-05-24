<template>
  <div class="all-evaluation-container">
    <div class="top">
      <h3>全部评价</h3>
    </div>
    <div class="evaluation-table">
      <el-table ref="resultTable" :data="tableData"
                max-height="calc(100vh - 200px)" fit stripe>
        <template #empty>
          <Empty />
        </template>
        <el-table-column label="用户" prop="number" show-overflow-tooltip />
        <el-table-column label="服务名称" prop="number" show-overflow-tooltip />
        <el-table-column label="评价内容" prop="number" show-overflow-tooltip />
        <el-table-column label="服务满意度" prop="number" show-overflow-tooltip />
        <el-table-column label="页面流畅度" prop="number" show-overflow-tooltip />
        <el-table-column label="评价时间" prop="number" show-overflow-tooltip />
      </el-table>
    </div>
    <el-pagination background style="margin-top: 20px; float: right;" :current-page="pageInfo.pageNum"
                   :page-size="pageInfo.pageSize" :page-sizes="[10, 20, 30, 50]"
                   layout='total, sizes, prev, pager, next, jumper' :total="pageInfo.total" @size-change="handleSizeChange"
                   @current-change="handleCurrentChange">
    </el-pagination>
  </div>
</template>

<script setup>

import { reactive, ref } from 'vue';
import Empty from '@/components/Empty.vue';

const tableData = ref([])
const pageInfo = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

function handleSizeChange(val) {
  pageInfo.pageSize = val
  pageInfo.pageNum = 1
  searchList()
}

function handleCurrentChange(val) {
  pageInfo.pageNum = val
  searchList()
}

function searchList() {

}
</script>

<style scoped lang="less">
.all-evaluation-container {
  padding: 20px;
  .top {
    margin-bottom: 20px;
  }
  .evaluation-table {
    margin-top: 10px;
  }
}
</style>