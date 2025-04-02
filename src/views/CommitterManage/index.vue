<template>
  <div class="committer-container">
    <div class="top-btn">
      <div class="left-select">
        <div class="dis-flex">
          <label>产品部门:</label>
          <el-autocomplete v-model="departmentName"
                           :fetch-suggestions="(value, cb) => querySearch(value, 'department', cb)"
                           @select="(value) => selectCmcData(value, 'department')"
                           placeholder="请选择产品部门"
                           clearable></el-autocomplete>
        </div>
        <div class="ml-20 dis-flex">
          <label>CMC名称:</label>
          <el-autocomplete v-model="cmcName"
                           :fetch-suggestions="(value, cb) => querySearch(value, 'cmc', cb)"
                           @select="(value) => selectCmcData(value, 'cmc')"
                           placeholder="请选择CMC组织"
                           clearable></el-autocomplete>
        </div>
      </div>
      <div class="right-btn">
        <el-button v-if="departmentData?.cmcId && editPermission('committer')" type="primary" @click="addCommitter">新增Committer</el-button>
        <el-button v-if="!departmentData?.cmcId && initPermission()" type="primary" @click="editDepartment('init')">初始化CMC</el-button>
        <el-button v-else-if="departmentData?.cmcId && editPermission('editor')" type="primary" @click="editDepartment('edit')">编辑CMC</el-button>
      </div>
    </div>
    <div class="list-content">
      <committer-list :department-data="departmentData" :edit-permission="editPermission('committer')" />
    </div>
    <organization-dialog v-if="dialogVisible" :visible="dialogVisible"
                         :dialog-type="dialogType" @close="dialogVisible = false"/>
    <committer-dialog v-if="committerVisible" :visible="committerVisible" @close="committerVisible = false" />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import CommitterList from '@/views/CommitterManage/CommitterList.vue';
import OrganizationDialog from '@/views/CommitterManage/OrganizationDialog.vue';
import CommitterDialog from '@/views/CommitterManage/CommitterDialog.vue';
import { getCmcByName, getCmcPermission } from '@/api/api';

const cmcName = ref('')
const departmentName = ref('')
const departmentList = ref([])
const departmentData = ref()
const dialogVisible = ref(false)
const dialogType = ref('init')
const committerVisible = ref(false)
const roleList = ref([])


const permissionRoles = computed(() => {
  return roleList.value.filter(item => {
    if (item.role === 'admin') {
      return item
    }
    if (departmentData.value.level === 'project' &&
      (item.projectId === departmentData.value.departmentId || item.productId === departmentData.value.productId)) {
      return item
    }
    if (departmentData.value.level === 'product' && item.productId === departmentData.value.departmentId){
      return item
    }
  })
})

function filterCmcList(value) {
  const noFilter = departmentList.value.filter(item => item.cmcId) || []
  return noFilter.filter(item => item.cmcName.includes(value))
}

function editDepartment(type) {
  dialogType.value = type
  dialogVisible.value = true
}

function initPermission() {
  const permissionList = ['admin', 'product_manage']
  if (departmentData.value?.level === 'project') {
    permissionList.push('product_cmc')
  }
  const hasInit = permissionRoles.value?.find(item => permissionList.includes(item.role))
  return !!hasInit
}

function editPermission(type) {
  const permissionList = ['admin', 'product_manage', 'product_cmc']
  if(type === 'committer') {
    permissionList.push('project_cmc')
  }
  const hasEdit = permissionRoles.value?.find(item => permissionList.includes(item.role))
  return !!hasEdit
}

function addCommitter() {
  committerVisible.value = true
}

async function getCommitterRolePermission() {
  await getCmcPermission().then(res => {
    const { code, data, msg } = res
    if (code === 200) {
      roleList.value = data
    } else {
      roleList.value = []
    }
  })
}

async function querySearch(value, queryType, cb) {
  const param = {
    name: value || '',
    pageNum: 1,
    pageSize: 50,
    type: queryType || 'department',
  };
  const res = await getCmcByName({
    params: { ...param },
  })
  if (res.code === 200) {
    cb(res.data || [])
  } else {
    cb([])
  }
}

function selectCmcData(value, selectType) {
  departmentData.value = value
  if (selectType === 'department') {
    cmcName.value = value.cmcName
  } else {
    departmentName.value = value.departmentName
  }
}

onMounted(async () => {
  await getCommitterRolePermission()
})
</script>

<style scoped lang="less">
.ml-20 {
  margin-left: 20px;
}
.ml-10 {
  margin-left: 10px;
}
.dis-flex {
  display: flex;
  align-items: center;
}
.committer-container {
  padding: 20px;
  background-color: #ffffff;
  height: 100%;
  .top-btn {
    display: flex;
    align-items: center;
    .left-select {
      display: flex;
      align-items: center;
      label {
        width: 100px;
      }
    }
    .right-btn {
      display: flex;
      align-items: center;
      margin-left: auto;
    }
  }
  .list-content {
    margin-top: 20px;
  }
}
</style>