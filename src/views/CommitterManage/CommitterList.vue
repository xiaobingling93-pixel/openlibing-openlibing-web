<template>
  <div class="committer-list">
    <el-table ref="committerList" :data="committerData" max-height="calc(100vh - 300px)" fit stripe>
      <template #empty>
        <Empty />
      </template>
      <el-table-column label="账号名" prop="userName" show-overflow-tooltip />
      <el-table-column label="唯一标识" prop="userEmail" show-overflow-tooltip />
      <el-table-column label="真实姓名" prop="name" show-overflow-tooltip />
      <el-table-column label="任命CMC" prop="operator" show-overflow-tooltip />
      <el-table-column label="任命时间" prop="operation_time" show-overflow-tooltip />
      <el-table-column label="工作语言" prop="language" show-overflow-tooltip />
      <el-table-column label="角色" prop="role" show-overflow-tooltip />
      <el-table-column label="描述" prop="description" show-overflow-tooltip />
      <el-table-column label="操作" width="100">
        <template v-if="editPermission" #default="scope">
          <el-tooltip :hide-after="0" effect="dark" content="编辑Committer" placement="top">
            <el-button style="padding: 2px" v-uem-record="{ operationModule: '编辑Committer' }"
                       @click="editCommitter( scope.row)" :icon="Edit" link />
          </el-tooltip>
          <el-tooltip :hide-after="0" effect="dark" content="删除Committer" placement="top">
            <el-button v-uem-record="{ operationModule: '删除Committer' }" style="padding: 2px; margin-left: 10px;"
                       @click="deleteCommitter(scope.row)" :icon="Delete" link />
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pageInfo.pageNum"
        :page-size="pageInfo.pageSize"
        :total="pageInfo.total"
        background
        layout="total, sizes, prev, pager, next, jumper"
      >
      </el-pagination>
    </div>
  </div>
</template>

<script setup>

import { reactive, ref, toRefs, watch } from 'vue';
import Empty from '@/components/Empty.vue';
import { Delete, Edit } from '@element-plus/icons-vue';
import { ElMessageBox } from 'element-plus';

const props = defineProps({
  departmentData: {
    type: Object
  },
  editPermission: {
    type: Boolean,
    default: false,
  }
})

const { departmentData } = toRefs(props)

watch(departmentData, (newValue) => {
  if(newValue?.cmcId) {
    handleSizeChange(10)
  }
}, {immediate: true, deep: true})

const committerData = ref([
  {}
])
const pageInfo = reactive({
  pageSize: 10,
  pageNum: 1,
  total: 0
})

function handleSizeChange(val) {
  pageInfo.pageSize = val
  pageInfo.pageNum = 1
}

function handleCurrentChange() {
  pageInfo.pageNum = val
}

function queryCommitterList() {

}

function editCommitter(committer) {

}

function deleteCommitter(committer) {
  ElMessageBox.alert(`确定删除Committer${committer.userName}`, '通知', {
    cancelButtonText: '取消',
    confirmButtonText: '确认',
    callback: action => {
      if (action === 'confirm') {
        doDelete(committer)
      }
    }
  });
}

function doDelete(committer) {

}
</script>

<style scoped lang="less">
.committer-list {
  margin-top: 10px;
  .pagination {
    margin-top: 10px;
    display: flex;
    flex-direction: row-reverse;
  }
}
</style>