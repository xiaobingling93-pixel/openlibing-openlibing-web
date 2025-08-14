<template>
  <div class="committer-container">
    <div class="top-btn">
      <div class="left-select">
        <div class="dis-flex">
          <label>项目:</label>
          <el-cascader ref="cascader" class="cmc-cascader" v-model="departmentKey" :options="departmentList"
                       :props="cascaderProps" style="width: 350px;"
                       placeholder="请选择产品部门" popper-class="disable-parent"
                       @change="changeDepartment" @clear="clearDepartment" clearable filterable />
        </div>
        <div class="ml-20 dis-flex">
          <label>技术委员会:</label>
          <el-autocomplete v-model="cmcName"
                           :fetch-suggestions="querySearch"
                           @select="selectCmcData"
                           @clear="clearDepartment"
                           placeholder="请选择技术委员会" style="width: 250px"
                           clearable />
        </div>
      </div>
      <div class="right-btn">
        <el-button v-if="canHandle('cmc:init') && !departmentData?.cmcId && initPermission()"
                   v-uem-record="{ operationModule: '初始化技术委员会' }"
                   type="primary" @click="editDepartment('init')">初始化技术委员会</el-button>
        <el-button v-else-if="canHandle('cmc:edit') && departmentData?.cmcId && initPermission()"
                   v-uem-record="{ operationModule: '编辑技术委员会' }"
                   type="primary" @click="editDepartment('edit')">编辑技术委员会</el-button>
      </div>
    </div>
    <div v-if="departmentData?.cmcId" class="mt-20">
      <label>管理平台：</label>
      <el-select class="ml-10" size="default" style="width: 140px" v-model="platform" @change="changePlatform" >
        <el-option value="gitee" label="gitee"></el-option>
        <el-option value="gitcode" label="gitcode"></el-option>
      </el-select>
      <el-tooltip placement="right" effect="light" content="最近一次同步时间：">
        <template #content>
          <el-descriptions :column="1" size="small">
            <el-descriptions-item>同步sig组配置文件数据至openlibing</el-descriptions-item>
            <el-descriptions-item label="最近一次同步时间:">{{ departmentData.scheduleTime || '无同步记录' }}</el-descriptions-item>
            <el-descriptions-item label="最近一次同步结果:">{{ departmentData.failYamlFields ? `失败:${departmentData.failYamlFields}` : '同步成功' }}</el-descriptions-item>
          </el-descriptions>
        </template>
        <el-button v-if="platform === 'gitcode' && canHandle('committer:yaml')" type="primary" class="ml-10" @click="synchronizeYaml">同步sig组信息</el-button>
      </el-tooltip>
    </div>
    <div class="list-content">
      <el-tabs v-model="activeName" type="card">
        <el-tab-pane label="maintainer管理" name="maintainer">
          <maintainer-list v-if="activeName === 'maintainer'" :department-data="departmentData"
                           :edit-permission="initPermission()" ></maintainer-list>
        </el-tab-pane>
        <el-tab-pane label="approver管理" name="committer">
          <committer-list v-if="activeName === 'committer'" :department-data="departmentData"
                          :edit-permission="editPermission()" />
        </el-tab-pane>
        <el-tab-pane label="reviewer管理" name="reviewer">
          <ReviewerList v-if="activeName === 'reviewer'" :department-data="departmentData"
                          :edit-permission="editPermission()" />
        </el-tab-pane>
        <el-tab-pane label="branchKeeper管理" name="branchKeeper" v-if="platform === 'gitee'">
          <BranchKeeperList v-if="activeName === 'branchKeeper'" :department-data="departmentData"
                          :edit-permission="editPermission()" />
        </el-tab-pane>
        <el-tab-pane label="sig组管理" name="responsibility">
          <responsibility-field-list v-if="activeName === 'responsibility'" :department-data="departmentData"
                                     :edit-permission="editPermission()"/>
        </el-tab-pane>
      </el-tabs>
    </div>
    <organization-dialog v-if="dialogVisible" :visible="dialogVisible" :department-data="departmentData"
                         :dialog-type="dialogType" @close="closeCmc"/>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import CommitterList from '@/views/CommitterManage/CommitterList.vue';
import ReviewerList from '@/views/CommitterManage/ReviewerList.vue';
import BranchKeeperList from '@/views/CommitterManage/BranchKeeperList.vue';
import OrganizationDialog from '@/views/CommitterManage/OrganizationDialog.vue';
import {getCmcByName, getCmcPermission, getDepartment, queryCmcYaml} from '@/api/api';
import ResponsibilityFieldList from '@/views/CommitterManage/ResponsibilityFieldList.vue';
import { ElMessage } from 'element-plus';
import MaintainerList from "@/views/CommitterManage/MaintainerList.vue";

const cmcName = ref('')
const departmentKey = ref([])
const departmentData = ref()
const departmentList = ref([])
const dialogVisible = ref(false)
const dialogType = ref('init')
const roleList = ref([])
const activeName = ref('committer')
const cascaderProps = ref(
  {
    label: 'departmentName',
    value: 'key',
    checkStrictly: true
  }
)
const cascader = ref()
const platform = ref('gitee')

watch(departmentKey, (value) => {
  if (value) {
    setDepartmentStorage()
  }
}, { deep: true })

const permissionRoles = computed(() => {
  return roleList.value.filter(item => {
    if (item.role === 'admin') {
      return item
    }
    if (departmentData.value?.level === 'project' &&
        (item.projectId === departmentData.value.departmentId || item.productId === departmentData.value.productId)) {
      return item
    }
    if (departmentData.value?.level === 'product' && item.productId === departmentData.value.departmentId){
      return item
    }
  })
})

function editDepartment(type) {
  if (!departmentData.value?.departmentId) {
    ElMessage.warning('请先选择项目')
    return
  }
  dialogType.value = type
  dialogVisible.value = true
}

function initPermission() {
  const permissionList = ['admin', 'product_manager']
  const hasInit = permissionRoles.value?.find(item => permissionList.includes(item.role))
  return !!hasInit
}

function editPermission() {
  const permissionList = ['admin', 'product_cmc', 'project_cmc']
  const hasEdit = permissionRoles.value?.find(item => permissionList.includes(item.role))
  return !!hasEdit
}


async function getCommitterRolePermission() {
  await getCmcPermission().then(res => {
    const { code, data, msg } = res
    roleList.value = code === 200 ? data : []
  })
}

async function querySearch(value, cb) {
  try {
    const param = {
      name: name || '',
      pageNum: 1,
      pageSize: 50,
    };
    const res = await getCmcByName({
      params: { ...param },
    })
    const resultList = res?.data?.list || []
    resultList.forEach(item => {
      item.value = item.cmcName
    })
    cb(resultList || [])
  } catch (error) {
    cb([])
  }
}

function selectCmcData(value) {
  departmentData.value = value
  departmentData.value.platform = platform.value
  const key = `${value.level}${value.departmentId}`
  const tree = [{
    key: 'root',
    children: [...departmentList.value]
  }]
  const result = findDepartmentKey(tree, key, [])
  if(result) {
    result.shift()
    departmentKey.value = result
  }
}

function findDepartmentKey(tree, key, path) {
  for (let i = 0; i < tree.length; i++ ) {
    let tempPath = [...path]
    tempPath.push(tree[i].key)
    if (tree[i].key === key) {
      return tempPath
    }
    if (tree[i].children) {
      const result = findDepartmentKey(tree[i].children, key, tempPath)
      if (result) {
        return result
      }
    }
  }
}

async function queryDepartment() {
  await getDepartment().then(res => {
    const { code, data, msg } = res
    departmentList.value = res.code === 200 ? data : []
  })
}

function changeDepartment() {
  const checkNodes = cascader.value.getCheckedNodes()?.[0]
  if(!checkNodes) {
    return
  }
  departmentData.value = checkNodes.data
  departmentData.value.platform = platform.value
  cmcName.value = checkNodes.data.cmcName
}

function clearDepartment() {
  departmentData.value = {}
  cmcName.value = ''
  departmentKey.value = []
  platform.value = 'gitee'
}

function changePlatform() {
  departmentData.value = {
    ...departmentData.value,
    platform: platform.value
  }
  setDepartmentStorage()
}

async function closeCmc(refresh) {
  dialogVisible.value = false
  if (!refresh) {
    return
  }
  await queryDepartment()
  changeDepartment()
}

function setDepartmentStorage() {
  const departmentStorage = {
    departmentKey: departmentKey.value,
    platform: platform.value
  }
  localStorage.setItem('committer-departmentKey', JSON.stringify(departmentStorage))
}

function getDepartmentStorage() {
  const departmentStorage = JSON.parse(localStorage.getItem('committer-departmentKey'))
  departmentKey.value = departmentStorage.departmentKey
  platform.value = departmentStorage.platform || 'gitee'
  nextTick(() => {
    changeDepartment()
  })
}

function synchronizeYaml() {
  queryCmcYaml(
      {
        params: {
          cmcId: departmentData.value.cmcId
        }
      }
  ).then(async res => {
    if (res.code === 200) {
      ElMessage.success('触发sig文件同步成功')
      await queryDepartment()
      getDepartmentStorage()
    }
  })
}

onMounted(async () => {
  await getCommitterRolePermission()
  await queryDepartment()
  getDepartmentStorage()
})
</script>

<style scoped lang="less">
.ml-20 {
  margin-left: 20px;
}
.ml-10 {
  margin-left: 10px;
}
.mt-20 {
  margin-top: 20px;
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
    height: 40px;
    display: flex;
    align-items: center;
    .left-select {
      display: flex;
      align-items: center;
      label {
        width: 80px;
      }
      :deep(.cmc-cascader) {
        .el-input__suffix {
          .icon-arrow-down {
            &:before {
              content: "\e6df" !important;
            }
          }
        }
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
<style lang="less">
.disable-parent {
  .el-cascader-panel {
    .el-scrollbar {
      &:first-child {
        .el-radio {
          display: none !important;
        }
      }
    }
  }
}
</style>