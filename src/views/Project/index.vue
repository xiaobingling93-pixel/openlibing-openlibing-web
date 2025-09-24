<template>
  <div class="backend-main" style="height: 100%">
    <div v-if="!showUserManage" style="padding: 20px" class="project-container">
      <div class="top">
        <h3>项目</h3>
        <div>
          <!-- <el-select @change="getProductData" v-model="productLine" placeholder="请选择产品线" style="width: 240px">
            <el-option v-for="item in options" :key="item.productlineId" :label="item.productlineName"
              :value="item.productlineId" />
          </el-select>
          <el-select @change="getProjectData" v-model="product" placeholder="请选择产品"
            style="width: 240px;margin-left: 20px;">
            <el-option v-for="item in productList" :key="item.productId" :label="item.productName"
              :value="item.productId" />
          </el-select> -->
        </div>
      </div>
      <el-table
        :data="tableData"
        fit
        stripe
        row-key="projectId"
        lazy
        :load="loadProject"
        max-height="calc(100vh - 220px)"
      >
        <el-table-column label="项目名称" prop="projectName"></el-table-column>
        <!-- <el-table-column label="是否接入漏洞试图" prop="status">
          <template #default="scope">{{ scope.row.isCve === '1' ? '是' : '否' }}</template>
        </el-table-column>
        <el-table-column label="是否接入发布平台" prop="status">
          <template #default="scope">{{ scope.row.isRelease === '1' ? '是' : '否' }}</template>
        </el-table-column> -->
        <el-table-column label="创建人" prop="createBy"></el-table-column>
        <el-table-column label="创建时间" prop="createTime"></el-table-column>
        <el-table-column label="更新人" prop="updateBy">
          <template #default="scope">{{ scope.row.updateBy || '--' }}</template>
        </el-table-column>
        <el-table-column label="更新时间" prop="updateTime">
          <template #default="scope">{{ scope.row.updateTime || '--' }}</template>
        </el-table-column>
        <el-table-column label="操作">
          <template #default="scope">
            <el-tooltip effect="dark" content="编辑" placement="top">
              <el-button
                :disabled="!canHandle('project_manage:update')"
                :icon="Edit"
                v-uem-record="{ operationModule: '编辑' }"
                link
                @click="openDialog(scope.row)"
              />
            </el-tooltip>
            <el-tooltip effect="dark" content="成员管理" placement="top">
              <el-button
                :disabled="!canHandle('project_user_manage')"
                link
                v-uem-record="{ operationModule: '成员管理' }"
                @click="handleShowUserManage(scope.row)"
              >
                <img src="@/assets/images/home/userManagement.png" style="width: 14px" />
              </el-button>
            </el-tooltip>
            <el-popconfirm title="确定要删除吗?" @confirm="deleteRow(scope.row)">
              <template #reference>
                <div class="table-btn-wrapper">
                  <el-tooltip effect="dark" content="删除" placement="top">
                    <el-button v-uem-record="{ operationModule: '删除' }" :icon="Delete" link />
                  </el-tooltip>
                </div>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
      <el-dialog
        title="编辑项目"
        v-model="showDialog"
        destroy-on-close
        append-to-body
        style="width: 600px"
      >
        <projectAddEditForm
          type="edit"
          :editFormData="editFormData"
          @closeDialog="closeDialog"
        ></projectAddEditForm>
      </el-dialog>
    </div>
    <projectUserManage
      v-else
      :currentProject="currentProject"
      @returnProject="returnProject"
    ></projectUserManage>

    <el-dialog v-model="showConfirm" title="删除项目" width="500">
      <el-form :model="deleteForm" ref="deleteFormRef">
        <div>
          <div
            style="background-color: #fff3e8; border-radius: 4px; padding: 16px; line-height: 18px"
          >
            <el-icon color="#fa9841" size="16"><WarnTriangleFilled /></el-icon>
            该项目下存在仓库等信息，删除操作会将其下仓库等信息全部清除，该操作不可逆，无法重新激活
          </div>
        </div>
        <div style="padding: 16px 0">
          · 如您确定要删除，请输入<span style="font-weight: bold">DELETE</span>
        </div>
        <el-form-item :rules="deleteRule" prop="deleteText">
          <el-input placeholder="DELETE" v-model="deleteForm.deleteText" autocomplete="off" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div style="text-align: center; padding-bottom: 24px">
          <el-button @click="showConfirm = false">取消</el-button>
          <el-button type="primary" @click="confirmDelete"> 确定 </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { Plus, Edit, Delete, WarnTriangleFilled } from '@element-plus/icons-vue';
import { onMounted, reactive, ref, watch, nextTick } from 'vue';
import {
  getProductLine,
  getProduct,
  queryProject,
  invalidProject,
  deleteProject,
  deleteProjectAll,
} from '@/api/api';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useAppStore } from '@/stores/app';
import projectUserManage from './projectUserManage';
import projectAddEditForm from './projectAddEditForm';
import { useRoute, useRouter } from 'vue-router';
import useRouterActive from '@/hooks/routerActive.js';

const useApp = useAppStore();
const route = useRoute();
const active = useRouterActive();

interface ProductLine {
  productName: string;
  productId: string;
  productStatus: boolean;
  createTime?: string;
  createBy?: string;
  modifyTime?: string;
  modify?: string;
}

const project = ref(useApp.projectInfo);

watch(
  () => useApp.projectInfo,
  newValue => {
    project.value = newValue;
    getProjectData();
  },
);

// 新增项目后更新表格
watch(
  () => useApp.addProjectStatus,
  newValue => {
    if (newValue) {
      getProjectData();
      useApp.setAddProjectStatus(false);
    }
  },
);

onMounted(() => {
  if (project.value.productId || project.value.projectId) {
    getProjectData();
  }
});

const showConfirm = ref(false);
const deleteForm = ref({
  deleteText: '',
});
const currentDeleteItem = ref({});
const deleteFormRef = ref(null);
const deleteRule = [
  {
    validator: (rule, value, callback) => {
      if (value !== 'DELETE') {
        callback(new Error('请输入DELETE'));
      } else {
        callback();
      }
    },
    trigger: 'change',
  },
];

// 删除项目
async function deleteRow(row) {
  currentDeleteItem.value = row;
  const checkRes = await deleteProject({ params: { projectId: row.projectId } });

  if (!checkRes?.data) {
    showConfirm.value = true;
  } else {
    await deleteProjectAll({ params: { projectId: currentDeleteItem.value.projectId } });

    await getProjectData(true);
    window.location.reload();
  }
}

// 删除项目及项目下仓库等信息
async function confirmDelete() {
  await deleteFormRef.value.validate();

  await deleteProjectAll({ params: { projectId: currentDeleteItem.value.projectId } });
  showConfirm.value = false;

  await getProjectData(true);
  window.location.reload();
}

let tableData = ref<ProductLine[]>([]);

const getProjectData = reset => {
  // 获取项目数据
  queryProject(
    {
      data: {
        productId: project.value.productId,
        projectId: project.value.projectId,
        pageNum: 1,
        pageSize: 100,
      },
    },
    {
      enabledAuth: active.value,
    },
  )
    .then(res => {
      tableData.value = res.data.list.map(item => {
        item.hasChildren = item.childExist === '1' ? true : false;
        return item;
      });
    })
    .catch(err => {
      tableData.value = [];
    });
};

const loadProject = (row, treeNode, resolve) => {
  queryProject({
    data: {
      pageNum: 1,
      pageSize: 300,
      parentId: row.projectId,
    },
  }).then(res => {
    let childrenData = res.data.list.map(item => {
      item.hasChildren = item.childExist === '1' ? true : false;
      return item;
    });
    resolve(childrenData);
  });
};

const editFormData = ref({});

let showDialog = ref(false);

const closeDialog = flag => {
  showDialog.value = false;
  if (flag) {
    getProjectData();
  }
};

// 编辑项目
const openDialog = (row: ProductLine) => {
  showDialog.value = true;
  Object.assign(editFormData.value, row);
};

// 创建、编辑分支时未绑定华为云跳转绑定华为云
watch(
  [() => useApp.updateProjectStatus, tableData],
  () => {
    if (useApp.updateProjectStatus === true && tableData.value?.length) {
      let projectData = tableData.value.find(item => {
        return item.projectId === useApp.projectInfo?.projectId;
      });
      openDialog(projectData);
      useApp.setUpdateProjectStatus(false);
    }
  },
  {
    immediate: true,
  },
);

const showUserManage = ref(false);
const currentProject = ref({});

const handleShowUserManage = row => {
  showUserManage.value = true;
  currentProject.value = row;
};

const returnProject = () => {
  showUserManage.value = false;
};
</script>

<style lang="less" scoped>
@import '@/assets/css/backend.less';

.project-container {
  padding: 20px;
  background-color: #ffffff;
  height: 100%;

  .top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }

  .table-btn-wrapper {
    height: auto;
    display: inline-block;
    button {
      margin-left: 12px;
    }
  }
}
</style>
