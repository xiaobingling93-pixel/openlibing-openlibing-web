<template>
  <div class="noPermission-container">
    <div class="img-main">
      <img class="lock-img" src="@/assets/images/home/noPermission.png" alt="" />
    </div>
    <div class="content-main">
      <div>抱歉，您暂无权限访问，可通过以下方式进行权限申请：</div>
      <div>
        1.请根据您所属的产品，申请加入下面对应空间，加入成功后，即可获得对应空间权限。因权限发生变化，系统会自动登出，请重新登录即可（首选）
      </div>
      <div>
        <el-table
          ref="applyTableRef"
          :data="applyTableData"
          stripe
          style="width: 100%"
          :header-cell-style="{
            background: '#eff3f8',
            height: '48px',
          }"
          :row-style="{
            height: '48px',
            borderColor: '#DFE1E6',
          }"
          max-height="calc(100vh - 550px)"
        >
          <template #empty>
            <Empty />
          </template>

          <el-table-column
            v-for="columnItem in applyTableColumn"
            :column-key="columnItem.prop"
            :label="columnItem.label"
            :prop="columnItem.prop"
            :min-width="columnItem.width"
          >
            <template #default="{ row }">
              <div v-if="columnItem.prop === 'apply'">
                <el-button
                  type="primary"
                  link
                  @click="handleApply(row)"
                  v-uem-record="{ operationModule: '权限申请' }"
                  >申请加入
                </el-button>
              </div>
              <div v-else-if="columnItem.prop === 'refresh'">
                <el-button
                  type="primary"
                  link
                  @click="handleRefresh(row)"
                  v-uem-record="{ operationModule: '权限刷新' }"
                  >立即生效
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div>2.通过12345客服或以服务单形式，联系openLiBing运维人员，进行权限配置</div>
      <div>3.若对权限申请有疑问，请通过12345客服或服务单联系运维人员</div>
      <div>
        4.查看角色权限信息，请前往
        <el-button type="primary" link class="desc-txt" @click="jumpWiki"> 权限说明 </el-button>
      </div>
    </div>
    <el-dialog v-model="showApplyDialog" width="600" title="权限申请">
      <el-form
        ref="applyFormRef"
        :model="applyForm"
        label-width="auto"
        :rules="rules"
        style="max-width: 600px"
      >
        <el-form-item label="产线" prop="productLine">
          <el-input disabled v-model="applyForm.productLine" />
        </el-form-item>
        <el-form-item label="产品" prop="productName">
          <el-input disabled v-model="applyForm.productName" />
        </el-form-item>
        <el-form-item label="项目" prop="projectName">
          <el-autocomplete
            v-model="applyForm.projectName"
            placeholder="请选择项目"
            :fetch-suggestions="getProjectOptions"
            value-key="projectName"
            clearable
            @select="handleProjectChange"
            @clear="handleProjectClear"
          />
        </el-form-item>
        <el-form-item label="仓库" prop="repoName">
          <el-autocomplete
            v-model="applyForm.repoName"
            placeholder="请选择仓库"
            :fetch-suggestions="getRepoOptions"
            value-key="repoName"
            clearable
            @select="handleRepoChange"
            @clear="handleRepoClear"
            :disabled="!applyForm.projectName"
          />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="applyForm.role" placeholder="请选择角色" @change="handleRoleChange">
            <el-option
              v-for="(item, index) in currentRoleOptions"
              :key="index"
              :label="item.roleName"
              :value="item.role"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="审核人" prop="reviewer">
          <el-select v-model="applyForm.reviewer" placeholder="请选择审核人">
            <el-option
              v-for="(item, index) in currentReviewerOptions"
              :key="index"
              :label="item.userName"
              :value="item.userId"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="footer-btn">
          <el-button @click="cancelApply">取消</el-button>
          <el-button type="primary" @click="confirmApply"> 确认 </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, reactive, onBeforeMount, computed } from 'vue';
import {
  queryProductAxios,
  refreshPermissionAxios,
  getProjectSelectAxios,
  getRepoSelectAxios,
  getRoleAxios,
  getReviewerAxios,
  applyPermissionAxios,
  getSpaceByProjectAxios,
} from '@/api/api';
import Empty from '@/components/Empty.vue';
import { useAppStore } from '@/stores/app';
import { saveMenuLastMemory } from '@/utils/tools';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';

const app = useAppStore();
const router = useRouter();
const route = useRoute();
const applyTableRef = ref(null);
const applyTableData = ref([]);
const applyTableColumn = ref([
  {
    label: '产线',
    prop: 'productLine',
    width: '350px',
  },
  {
    label: '产品',
    prop: 'productName',
    width: '350px',
  },
  {
    label: '权限申请',
    prop: 'apply',
    width: '200px',
  },
  {
    label: '已配置未生效/重新同步',
    prop: 'refresh',
    width: '200px',
  },
]);
const applyFormRef = ref(null);
const rules = ref({
  projectName: [{ required: true, message: '请选择项目', trigger: 'change' }],
  role: [{ required: true, message: '请选择角色', trigger: 'blur' }],
  reviewer: [{ required: true, message: '请选择审核人', trigger: 'blur' }],
});

const queryProduct = () => {
  applyTableData.value = [];
  queryProductAxios().then(res => {
    if (res?.data) {
      const processedList = [];
      for (const productLineKey in res.data) {
        if (res.data?.[productLineKey]) {
          const products = res.data[productLineKey];

          products.forEach(product => {
            const processedProduct = {
              ...product,
              productLine: productLineKey,
            };
            processedList.push(processedProduct);
          });
        }
      }
      applyTableData.value = processedList;
    }
  });
};

const handleRefresh = () => {
  refreshPermissionAxios().then(res => {
    if (res.code === 200) {
      location.reload();
    }
  });
};

const tagsList = computed(() => {
  return app.tagList;
});

const setTagsList = () => {
  sessionStorage.setItem(
    'appTags',
    JSON.stringify({
      tagsList: tagsList.value,
    }),
  );
};

const jumpWiki = () => {
  const tag = { name: 'helpCenter', label: '帮助中心' };
  const index = tagsList.value.findIndex(item => item.name === tag.name);
  if (index < 0) {
    tagsList.value.push(tag);
  }
  setTagsList();
  router.push({
    name: tag.name,
    query: {
      id: 84,
    },
  });
  saveMenuLastMemory(tag.name);
};

const showApplyDialog = ref(false);
const selectProjectItem = ref({}); // 选择的项目
const selectRepoItem = ref({}); // 选择的仓库

const getProjectOptions = (queryString, cb) => {
  getProjectSelectAxios({
    data: {
      productId: applyForm.value.productId,
      projectName: queryString,
      pageSize: 100,
      pageNum: 1,
    },
  }).then(res => {
    if (res.code === 200) {
      const result =
        res?.data?.data?.map(item => {
          return {
            value: item.projectId,
            ...item,
          };
        }) || [];
      cb(result);
    } else {
      cb([]);
    }
  });
};

const handleProjectChange = data => {
  selectProjectItem.value = data;
  applyForm.value.repoName = '';
  applyForm.value.reviewer = '';
  getReviewerOptions();
};

const handleProjectClear = () => {
  selectProjectItem.value = {};
  reviewerOptions.value = {};
  applyForm.value.repoName = '';
  applyForm.value.role = '';
  applyForm.value.reviewer = '';
};

const getRepoOptions = (queryString, cb) => {
  getRepoSelectAxios(
    {
      data: {
        projectId: selectProjectItem.value.projectId,
        repoName: queryString,
        pageSize: 100,
        pageNum: 1,
      },
    },
    {
      enabledErrorMsg: false,
    },
  ).then(res => {
    if (res.code === 200) {
      const result =
        res?.data?.data?.map(item => {
          return {
            value: item.repoId,
            ...item,
          };
        }) || [];
      cb(result);
    } else {
      cb([]);
    }
  });
};

const handleRepoChange = data => {
  selectRepoItem.value = data;
  applyForm.value.reviewer = '';
  applyForm.value.role = ''; // 防止选择了项目角色
  getReviewerOptions();
};

const handleRepoClear = () => {
  selectRepoItem.value = {};
  applyForm.value.role = '';
  applyForm.value.reviewer = '';
  getReviewerOptions();
};

const roleOptions = ref({}); // 全量角色

// 当前可选角色：只与是否是项目还是仓库有关，与具体值无关
const currentRoleOptions = computed(() => {
  return applyForm.value?.repoName ? roleOptions.value.repoRole : roleOptions.value.projectRole;
});

const getRoleOptions = () => {
  getRoleAxios().then(res => {
    roleOptions.value = res?.data || {};
  });
};

const handleRoleChange = data => {
  applyForm.value.reviewer = '';
};

const reviewerOptions = ref({}); // 当前项目/仓库对应审核人
// 当前角色对应审核人
const currentReviewerOptions = computed(() => {
  return reviewerOptions.value[applyForm.value.role] || reviewerOptions.value.other;
});

// 获取审核人
const getReviewerOptions = () => {
  let params = {};
  if (applyForm.value.repoName) {
    params.repoId = selectRepoItem.value.repoId;
  } else if (applyForm.value.projectName) {
    params.projectId = selectProjectItem.value.projectId;
  } else {
    reviewerOptions.value = {};
    return;
  }
  getReviewerAxios({
    data: params,
  }).then(res => {
    reviewerOptions.value = res?.data || {};
  });
};

const handleApply = rowData => {
  applyForm.value = { ...rowData };
  showApplyDialog.value = true;
  reviewerOptions.value = {};
  applyFormRef.value?.resetFields();
};

const applyForm = ref({
  productLine: '',
  productName: '',
  projectName: '',
  repoName: '',
  role: '',
  reviewer: '',
});

const cancelApply = () => {
  showApplyDialog.value = false;
};

const confirmApply = () => {
  if (!applyFormRef.value) return;
  applyFormRef.value.validate((valid, fields) => {
    if (valid) {
      let params = {};
      if (applyForm.value.repoName) {
        params = {
          repoId: selectRepoItem.value.repoId,
          role: applyForm.value.role,
          reviewerId: applyForm.value.reviewer,
        };
      } else if (applyForm.value.projectName) {
        params = {
          projectId: selectProjectItem.value.projectId,
          role: applyForm.value.role,
          reviewerId: applyForm.value.reviewer,
        };
      } else {
        return;
      }
      applyPermissionAxios({
        data: params,
      }).then(res => {
        if (res.code === 200) {
          ElMessage.success('权限申请已提交，请等待审核人审核');
        }
      });
      cancelApply();
    }
  });
};

const getSpace = () => {
  getSpaceByProjectAxios({
    params: {
      projectId: app.projectInfo?.projectId,
    },
  }).then(res => {
    if (res.code === 200) {
      showApplyDialog.value = true;
      applyForm.value.productLine = res.data.productlineName;
      applyForm.value.productName = res.data.productName;
      applyForm.value.productId = res.data.productId;
      applyForm.value.projectName = res.data.projectName;
      handleProjectChange(res.data);
    }
  });
};

let pageFlag = false; // 页面初始化标识

watch(
  () => app.projectInfo?.projectId,
  newVal => {
    if (!newVal) return;
    if (!pageFlag) {
      pageFlag = true;
      getSpace();
      getRoleOptions();
    } else {
      let permissionLastRoute = localStorage.getItem('openlibing_permissionRoute_last_name');
      let routeLast = permissionLastRoute
        ? app?.tagList?.find(item => item.name === permissionLastRoute)
        : '';
      if (routeLast) {
        router.push(routeLast.fullPath);
      }
    }
  },
  {
    immediate: true,
  },
);

onBeforeMount(() => {
  queryProduct();
});
</script>

<style lang="less" scoped>
.noPermission-container {
  height: calc(100% - 50px);
  width: 100%;

  .img-main {
    display: flex;
    justify-content: center;

    .lock-img {
      width: 300px;
      height: auto;
    }
  }

  .content-main {
    padding: 0 10%;
    font-size: 1rem;
    line-height: 2rem;

    .desc-txt {
      font-size: 1rem;
      line-height: 2rem;
      position: relative;
      top: -2px;
    }
  }
}

.footer-btn {
  display: flex;
  justify-content: center;
}
</style>
