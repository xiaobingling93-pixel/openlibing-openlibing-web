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
        <el-table-column label="用户" prop="creator" show-overflow-tooltip >
          <template #default="scope">
            {{ scope.row.anonymous === 1 ? '匿名' : scope.row.creator }}
          </template>
        </el-table-column>
        <el-table-column label="服务名称" prop="serviceModule" show-overflow-tooltip />
        <el-table-column label="评价内容" prop="content" show-overflow-tooltip />
        <el-table-column label="服务满意度" show-overflow-tooltip>
          <template #default="scope">
            <el-rate disabled class="star" v-model="scope.row.serviceLevel" void-icon-class="el-icon-star-on" />
          </template>
        </el-table-column>
        <el-table-column label="页面流畅度" show-overflow-tooltip>
          <template #default="scope">
            <el-rate disabled class="star" v-model="scope.row.useFluency" void-icon-class="el-icon-star-on" />
          </template>
        </el-table-column>
        <el-table-column label="评价时间" prop="createTime" show-overflow-tooltip />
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

import { onMounted, reactive, ref } from 'vue';
import Empty from '@/components/Empty.vue';
import { queryEvaluation } from '@/api/api';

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
  queryEvaluation(
    {
      data: {
        pageNum: pageInfo.pageNum,
        pageSize: pageInfo.pageSize
      }
    }
  ).then(res => {
    const { code, msg, data } = res
    if (code === 200) {
      pageInfo.total = data?.count || 0
      tableData.value = data?.evaluationContentList || []
    } else {
      tableData.value = []
    }
  })
}

onMounted(() => {
  searchList()
})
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