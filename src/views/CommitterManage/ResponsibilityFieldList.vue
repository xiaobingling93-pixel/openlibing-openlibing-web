<template>
  <div class="field-list">
    <div class="tabs-button">
      <el-button v-if="departmentData?.cmcId && editPermission"
                 v-uem-record="{ operationModule: '新增sig组' }"
                 type="primary" @click="initField">新增sig组</el-button>
    </div>
    <el-table ref="fieldList" :data="fieldsList"
              max-height="calc(100vh - 300px)" fit stripe
              :tooltip-options="{
                 popperClass: 'max-popper',
              }">
      <template #empty>
        <Empty />
      </template>
      <el-table-column label="sig组名称" prop="fieldName" min-width="80" show-overflow-tooltip />
      <el-table-column v-if="departmentData?.platform === 'gitee'" min-width="150" label="关联代码库" show-overflow-tooltip>
        <template #default="scope">
          {{ getRepoString(scope.row) }}
        </template>
      </el-table-column>
      <el-table-column label="关联approver" min-width="200" show-overflow-tooltip>
        <template #default="scope">
          {{ getCommittersLabel(scope.row.committers) }}
        </template>
      </el-table-column>
      <el-table-column v-if="departmentData?.platform === 'gitee'" label="关联reviewer" min-width="200" show-overflow-tooltip>
        <template #default="scope">
          {{ getCommittersLabel(scope.row.reviewers) }}
        </template>
      </el-table-column>
      <el-table-column v-if="departmentData?.platform === 'gitee'" label="关联branchKeeper" min-width="200" show-overflow-tooltip>
        <template #default="scope">
          {{ getCommittersLabel(scope.row.branchKeepers) }}
        </template>
      </el-table-column>
      <el-table-column label="代码库类型" min-width="80" prop="platform" show-overflow-tooltip />
      <el-table-column v-if="departmentData?.platform === 'gitcode'" label="sig组地址" prop="sigUrl" show-overflow-tooltip />
      <el-table-column label="描述" min-width="120" prop="description" show-overflow-tooltip />
      <el-table-column label="操作" min-width="120" show-overflow-tooltip width="180">
        <template v-if="editPermission" #default="scope">
          <el-tooltip :hide-after="0" effect="dark" content="编辑sig组" placement="top">
            <el-button style="padding: 2px" v-uem-record="{ operationModule: '编辑sig组' }"
                       :icon="Edit" link @click="editField(scope.row)" />
          </el-tooltip>
          <el-tooltip :hide-after="0" effect="dark" content="关联角色" placement="top">
            <el-button link v-uem-record="{ operationModule: '关联角色' }" @click="associateCommitter(scope.row)">
              <img src="@/assets/images/home/userManagement.png" style="width: 14px"  alt=""/>
            </el-button>
          </el-tooltip>
          <el-tooltip :hide-after="0" effect="dark" content="" placement="top">
            <template #content>
              <span v-if="departmentData?.platform === 'gitee'">
                同步角色信息至代码仓
              </span>
              <span v-else>
                同步仓库、approver信息至sig文件
              </span>
            </template>
            <el-button link v-uem-record="{ operationModule: '同步角色' }"
                       :icon="DocumentCopy" @click="issuedCommitter(scope.row)" />
          </el-tooltip>
          <el-tooltip :hide-after="0" effect="dark" content="同步记录" placement="top">
            <el-button link v-uem-record="{ operationModule: '同步记录' }"
                       :icon="Document" @click="showIssuedHistory(scope.row)" />
          </el-tooltip>
          <el-tooltip :hide-after="0" effect="dark" content="删除sig组" placement="top">
            <el-button v-uem-record="{ operationModule: '删除sig组' }" style="padding: 2px; margin-left: 10px;"
                       @click="deleteCurrentField(scope.row)" :icon="Delete" link />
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
        layout="total, sizes , prev, pager, next , jumper"
      >
      </el-pagination>
    </div>
    <field-dialog v-if="fieldDialogVisible" :visible="fieldDialogVisible"
                  :department-data="departmentData" :field-row-data="fieldDialogData"
                  @close="closeFieldDialog" @issued="issuedCommitter" />
    <field-committer-dialog v-if="fieldCommitterDialog" :visible="fieldCommitterDialog"
                            :department-data="departmentData" :field-row-data="fieldDialogData"
                            @close="closeFieldCommitterDialog" @issued="issuedCommitter"/>
    <issued-history-dialog v-if="issuedVisible" :visible="issuedVisible"
                           :filed-row-data="issuedRowData" @close="issuedVisible = false" />
  </div>
</template>

<script setup>

import { reactive, ref, toRefs, watch } from 'vue';
import Empty from '@/components/Empty.vue';
import { Delete, Document, DocumentCopy, Edit } from '@element-plus/icons-vue';
import { deleteField, queryField, scheduleGitcodeFiled, scheduleGiteeFiled } from '@/api/api';
import FieldDialog from '@/views/CommitterManage/FieldDialog.vue';
import FieldCommitterDialog from '@/views/CommitterManage/FieldCommitterDialog.vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import IssuedHistoryDialog from '@/views/CommitterManage/issuedHistoryDialog.vue';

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
const fieldsList = ref([])
const fieldDialogVisible = ref(false)
const pageInfo = reactive({
  pageSize: 10,
  pageNum: 1,
  total: 0
})
const fieldDialogData = ref()

const fieldCommitterDialog = ref(false)

watch(departmentData, (newValue) => {
  if(newValue?.cmcId) {
    handleSizeChange(10)
  } else {
    fieldsList.value = []
    pageInfo.total = 0
  }
}, {immediate: true, deep: true})


function handleSizeChange(val) {
  pageInfo.pageSize = val
  pageInfo.pageNum = 1
  queryFieldList()
}

function handleCurrentChange(val) {
  pageInfo.pageNum = val
  queryFieldList()
}

function initField() {
  fieldDialogVisible.value = true
  fieldDialogData.value = {}
}

function editField(row) {
  fieldDialogData.value = row
  fieldDialogVisible.value = true
}

function deleteCurrentField(field) {
  ElMessageBox.alert(`确定删除sig组  ${field.fieldName}`, '通知', {
    cancelButtonText: '取消',
    confirmButtonText: '确认',
    callback: action => {
      if (action === 'confirm') {
        doDelete(field)
      }
    }
  });
}

function doDelete(field) {
  deleteField(
    {
      params: {
        fieldId: field.fieldId
      }
    }
  ).then(res => {
    if (res.code === 200) {
      ElMessage.success('删除sig组成功')
      queryFieldList()
    }
  })
}

function closeFieldDialog(refresh) {
  if (refresh) {
    queryFieldList()
  }
  fieldDialogVisible.value = false
}

function queryFieldList() {
  queryField(
    {
      params: {
        cmcId: departmentData.value?.cmcId,
        pageSize: pageInfo.pageSize,
        pageNum: pageInfo.pageNum,
        platform: departmentData.value?.platform
      }
    }
  ).then(res => {
    if (res.code === 200) {
      fieldsList.value = res?.data?.resultList || []
      pageInfo.total = res?.data?.total || 0
    }
  })
}

function getCommittersLabel(committers) {
  const showCommitters =  committers.map(committer => {
    return committer.userName + (committer.name ? `（${committer.name}）` : '')
  }) || []
  return showCommitters.join(',')
}

function getRepoString(row) {
  return row?.repos?.map(item => item.repoName)?.join('，')
}

function associateCommitter(row) {
  fieldDialogData.value = row
  fieldCommitterDialog.value = true
}

const issuedVisible = ref(false)
const issuedRowData = ref({})

function issuedCommitter(row) {
  const api = departmentData.value?.platform === 'gitee' ? scheduleGiteeFiled : scheduleGitcodeFiled
  api(
    {
      data: {
        cmcId: props.departmentData.cmcId,
        fieldIdList: [row.fieldId]
      }
    },
    {
      disabledLoading: true
    }
  )
  ElMessage.success(`sig组${row.fieldName}触发下发成功，稍后可在sig组信息内查看下发结果`)
}

function showIssuedHistory(row) {
  issuedRowData.value = {
    ...row,
    cmcId: departmentData.value.cmcId
  }
  issuedVisible.value = true
}

function closeFieldCommitterDialog(refresh) {
  if (refresh) {
    queryFieldList()
  }
  fieldCommitterDialog.value = false
}

</script>

<style scoped lang="less">
.field-list {
  margin-top: 10px;
  .tabs-button {
    text-align: right;
    margin-bottom: 10px;
  }
  .pagination {
    margin-top: 10px;
    display: flex;
    flex-direction: row-reverse;
  }
  :deep(.max-popper) {
    max-width: 300px;
    max-height: 300px;
    overflow-y: scroll;
    &::-webkit-scrollbar {
      height: 0;
      width: 0;
    }
  }
}
</style>