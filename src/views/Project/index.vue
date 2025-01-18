<template>
  <NoPermission v-if="!hasPermission"></NoPermission>
  <div v-else class="backend-main" style="height: 100%">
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
      <el-table :data="tableData" fit stripe row-key="projectId" lazy :load="loadProject">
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
            <el-button
              :disabled="!canHandle('project_manage:update')"
              :icon="Edit"
              link
              @click="openDialog(scope.row)"
            />
            <el-button
              :disabled="!canHandle('project_user_manage')"
              link
              @click="handleShowUserManage(scope.row)"
            >
              <img src="@/assets/images/home/userManagement.png" style="width: 14px" />
            </el-button>
              <el-popconfirm title="确定要删除吗?" @confirm="deleteRow(scope.row)">
                  <template #reference>
                      <el-button :icon="Delete" link />
                  </template>
              </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        style="margin-top: 20px; float: right"
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 30, 50]"
        :size="size"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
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
  </div>
</template>

<script setup lang="ts">
import { Plus, Edit, Delete } from '@element-plus/icons-vue';
import { onMounted, reactive, ref, watch, nextTick } from 'vue';
import { getProductLine, getProduct, queryProject, invalidProject } from '@/api/api';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useAppStore } from '@/stores/app';
import NoPermission from '@/views/Apps/NoPermission.vue';
import projectUserManage from './projectUserManage';
import projectAddEditForm from './projectAddEditForm';
import { useRoute, useRouter } from 'vue-router';

const useApp = useAppStore();
const route = useRoute();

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
const productLine = ref('');
const options = ref([]);

const getProductLineData = () => {
  // 获取产品线数据
  getProductLine({
    params: {
      pageNum: currentPage.value,
      pageSize: pageSize.value,
    },
  })
    .then(res => {
      options.value = res.data.data;
      productLine.value = res.data.data[0]?.productlineId;
      getProductData();
    })
    .catch(() => {
      options.value = [];
      productLine.value = '';
    });
};

// const changeProdctLine = (value => {
//   console.log(value);
//   productLine.value = value;
//   getProductData();
// })

let product = ref('');
const productList = ref([]);
const getProductData = () => {
  currentPage.value = 1;
  // 获取产品线数据
  getProduct({
    data: {
      productlineId: productLine.value,
      productId: '',
      pageNum: currentPage.value,
      pageSize: pageSize.value,
    },
  })
    .then(res => {
      product.value = res.data.data[0].productId;
      productList.value = res.data.data;
      getProjectData();
    })
    .catch(err => {
      console.log(err);
    });
};

let tableData = ref<ProductLine[]>([]);
const hasPermission = ref(true);

const getProjectData = () => {
  // 获取项目数据
  queryProject({
    data: {
      productId: project.value.productId,
      projectId: project.value.projectId,
      pageNum: currentPage.value,
      pageSize: pageSize.value,
    },
  })
    .then(res => {
      if (res?.code && res?.code === 403) {
        hasPermission.value = false;
      } else {
        hasPermission.value = true;
        tableData.value = res.data.list.map(item => {
          item.hasChildren = item.childExist === '1' ? true : false;
          return item;
        });
        total.value = res.data.total;
      }
    })
    .catch(err => {});
};

const loadProject = (row, treeNode, resolve) => {
  queryProject({
    data: {
      pageNum: 1,
      pageSize: 9999,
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

const deleteRow = row => {
  ElMessageBox.confirm('确定废弃该项目吗，废弃操作不可逆，无法重新激活', 'Warning', {
    confirmButtonText: 'OK',
    cancelButtonText: 'Cancel',
    type: 'warning',
  }).then(() => {
    invalidProject({
      data: {
        projectId: row.projectId,
      },
    })
      .then(() => {
        ElMessage({
          type: 'success',
          message: '删除成功',
        });
        currentPage.value = 1;
        getProjectData();
      })
      .catch(() => {
        ElMessage({
          type: 'error',
          message: '删除失败',
        });
      });
  });
};

const currentPage = ref(1);
const pageSize = ref(10);
const size = ref(1);
const total = ref(0);

const handleSizeChange = (val: number) => {
  currentPage.value = 1;
  pageSize.value = val;
  getProjectData();
};

const handleCurrentChange = (val: number) => {
  currentPage.value = val;
  getProjectData();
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

<style lang="less">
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
}
</style>
