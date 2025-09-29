<template>
  <div class="rule-list-container">
    <div class="rule-list-head">
      <div class="subTitle">
        <div class="icons">
          <span class="blue"></span>
          <span class="black"></span>
        </div>
        规则集集合权限
      </div>
      <div class="query-list">
        <el-form label-width="auto" :model="queryList">
          <el-form-item label="社区">
            <el-input v-model="app.projectInfo.projectName" :disabled="true" style="width: 300px"/>
          </el-form-item>
        </el-form>
        <el-button v-if="canHandle('rule_set_config:add')" type="primary" @click="openDialog(null)">
          <el-icon><Plus /></el-icon> 新增权限
        </el-button>
      </div>
    </div>

    <div class="rule-set-table">
      <my-table
          border
          :dataList="permissionList"
          :columns="columns"
          :showPagination="false"
          height="60%"
          @handleDelete="handleDelete"
          @handleUpdate="handleUpdate"
      />
    </div>

    <RulePermissionDialog
        ref="rulePermissionDialogRef"
        :projectList="projectList"
        @refresh="getPermissionList"
    />
  </div>
</template>

<script setup>
import {ref, reactive, onMounted, watch, nextTick} from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import MyTable from '@/components/myTable.vue'
import RulePermissionDialog from './RulePermissionDialog.vue'
import { ruleSetPermissionColumns } from './ruleConfig.ts'
import {useAppStore} from "@/stores/app";
import {getOperateRulesetList, setOperateRulesetList} from "@/api/ruleSetAndInspection/api";

/* ---------- 数据 ---------- */
const columns = ref(ruleSetPermissionColumns)
const permissionList = ref([])
const queryList = reactive({ projectName: '' })
const projectList = ref([])

const rulePermissionDialogRef = ref()

const app = useAppStore()
const props = defineProps({
  isAdmin: {
    type: Boolean,
    default: false
  }
})

/* ---------- function 方法 ---------- */
watch(
    () => app.projectInfo,
    async () => {
      if (app.projectInfo?.projectId && props.isAdmin) {
        getPermissionList()
      }
    },
    {
      immediate: true,
    },
);

function getPermissionList() {
  getOperateRulesetList( {
    params: { projectId: app.projectInfo.projectId }
  }).then(res => {
    if (res.code === 200) {
      if (res.result?.length) {
        res.result.forEach(item => {
          item.deleteRuleSetPersonStr = item.deleteRuleSetPersonNames.join(',')
          item.editRuleSetPersonStr = item.editRuleSetPersonNames.join(',')
        })
      }
      permissionList.value = res.result || []
    } else {
      ElMessage.error(res.message)
      permissionList.value = []
    }
  })
}
function handleDelete({ row }) {
  ElMessageBox.confirm('确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    setOperateRulesetList( {
      params:{
        projectId: app.projectInfo.projectId,
        ruleSetListName: row.ruleSetListName,
        optionType: 'delete'
      }
    }).then(res => {
      if (res.code === 200) {
        ElMessage.success('删除成功')
        getPermissionList()
      } else {
        ElMessage.error(res.message)
      }
    })
  })
}
function handleUpdate({ row }) {
  openDialog(row)
}
function openDialog(data) {
  rulePermissionDialogRef.value?.openDialog(data)
}
</script>

<style lang="less" scoped>
.rule-list-container {
  .subTitle {
    margin-bottom: 0;
  }
  .query-list {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
  }
  .rule-set-table {
    padding: 0 20px;
  }
}
</style>