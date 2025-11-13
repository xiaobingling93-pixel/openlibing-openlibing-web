<template>
  <div class="instruction-container">
    <div class="ow-container">
      <div class="top back-icon pointer" @click="backToList">
        <el-icon size="20" style="margin-right: 5px"> <Back /> </el-icon>返回
      </div>
      <el-button
        v-if="canHandle('instruction:add') && getAddPermission()"
        type="primary"
        class="add-btn"
        @click="addInstructionDialog"
        >新增评论指令</el-button
      >
      <el-table
        :data="instructionList"
        fit
        stripe
        max-height="calc(100vh - 300px)"
      >
        <template #empty>
          <Empty />
        </template>
        <el-table-column
          label="指令Id"
          prop="id"
          show-overflow-tooltip
          width="80"
        />
        <el-table-column label="指令" prop="code" show-overflow-tooltip />
        <el-table-column
          label="指令名称"
          prop="name"
          show-overflow-tooltip
          width="140"
        />
        <el-table-column
          label="指令功能介绍"
          prop="description"
          show-overflow-tooltip
          min-width="160"
        />
        <el-table-column
          label="作用范围类型"
          prop="scopeType"
          show-overflow-tooltip
        >
          <template #default="scope">
            {{
              regionActionTypes.find(
                (item) => item.value === scope.row.scopeType,
              )?.label || ''
            }}
          </template>
        </el-table-column>
        <el-table-column label="作用范围" prop="scope" show-overflow-tooltip />
        <el-table-column
          label="创建时间"
          prop="createTime"
          show-overflow-tooltip
        />
        <el-table-column
          label="创建人"
          prop="creatorName"
          show-overflow-tooltip
        />
        <el-table-column label="操作" width="100">
          <template #default="scope">
            <el-tooltip
              :hide-after="0"
              effect="dark"
              content="编辑评论指令"
              placement="top"
            >
              <el-button
                v-if="
                  canHandle('instruction:edit') && getEditPermission(scope.row)
                "
                style="padding: 2px"
                v-uem-record="{ operationModule: '编辑评论指令' }"
                @click="editInstructionDialog(scope.row)"
                :icon="Edit"
                link
              />
            </el-tooltip>
            <el-tooltip
              :hide-after="0"
              effect="dark"
              content="删除评论指令"
              placement="top"
            >
              <el-button
                v-if="
                  canHandle('instruction:edit') && getEditPermission(scope.row)
                "
                v-uem-record="{ operationModule: '删除评论指令' }"
                style="padding: 2px; margin-left: 10px"
                @click="deleteInstructionDialog(scope.row)"
                :icon="Delete"
                link
              />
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
          :page-sizes="[10, 20, 50, 100]"
          :total="pageInfo.total"
          background
          layout="total, sizes, prev, pager, next, jumper"
        >
        </el-pagination>
      </div>
    </div>
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      :width="500"
      @close="dialogVisible = false"
    >
      <el-form
        ref="form"
        :model="formData"
        label-width="auto"
        class="instruction-form"
        :rules="formRules"
      >
        <el-form-item label="评论指令" prop="instruction">
          <el-input
            v-model="formData.instruction"
            placeholder="请输入评论指令"
          ></el-input>
        </el-form-item>
        <el-form-item label="评论指令名称" prop="instructionName">
          <el-input
            v-model="formData.instructionName"
            placeholder="请输入评论指令名称"
          ></el-input>
        </el-form-item>
        <el-form-item label="评论指令描述" prop="description">
          <el-input
            v-model="formData.description"
            placeholder="请输入评论指令描述"
          ></el-input>
        </el-form-item>
        <el-form-item label="作用范围类型" prop="regionActionType">
          <el-radio-group v-model="formData.regionActionType">
            <el-radio
              v-for="item in regionActionTypes"
              :value="item.value"
              :disabled="!getEditPermission(item)"
              @change="changeRegionAction"
              >{{ item.label }}</el-radio
            >
          </el-radio-group>
          <el-tooltip
            content="本项目以及本组织通过左上角项目空间切换"
            effect="light"
            trigger="hover"
            placement="top"
          >
            <el-icon class="type-notice"><opportunity /></el-icon>
          </el-tooltip>
        </el-form-item>
        <el-form-item label="作用范围" prop="regionAction">
          <el-autocomplete
            v-if="formData.regionActionType === 2"
            v-model="formData.regionActionSearch"
            placeholder="请选择仓库"
            :fetch-suggestions="queryRepoList"
            @select="selectRepo"
            clearable
          />
          <el-input v-else disabled v-model="formData.regionAction" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitInstruction">确定</el-button>
          <el-button @click="dialogVisible = false">关闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { Back, Delete, Edit, Opportunity } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import Empty from '@/components/Empty.vue';
import {
  addInstruction,
  deleteInstruction,
  editInstruction,
  getUserRole,
  queryInstructionAll,
  queryProductByProject,
  queryRepo,
} from '@/api/api';
import { useAppStore } from '@/stores/app';
import { ElMessage, ElMessageBox } from 'element-plus';
import useRouterActive from '@/hooks/routerActive.js';

const active = useRouterActive();
const regionActionTypes = [
  {
    value: 2,
    scopeType: 2,
    label: '代码仓',
  },
  {
    value: 1,
    scopeType: 1,
    label: '本项目',
  },
  {
    value: 0,
    scopeType: 0,
    label: '本组织',
  },
];
const filterRoleList = [
  'admin',
  'product_manager',
  'product_cmc',
  'project_manager',
  'project_cmc',
];
const app = useAppStore();
const router = useRouter();
const instructionList = ref([]);
const dialogVisible = ref(false);
const dialogData = ref();
const dialogTitle = ref('新增评论指令');
const roleList = ref([]);
const pageInfo = reactive({
  pageSize: 10,
  pageNum: 1,
  total: 0,
});
const formData = ref({
  instruction: '',
  instructionName: '',
  description: '',
  regionActionType: 2,
  regionAction: '',
  regionActionSearch: '',
});
const productInfo = ref();
const formRules = ref({
  instruction: [{ required: true, message: '请输入指令代码', trigger: 'blur' }],
  instructionName: [
    { required: true, message: '请输入指令名称', trigger: 'blur' },
  ],
  regionActionType: [
    { required: true, message: '请选择作用范围类型', trigger: 'change' },
  ],
  regionAction: [
    { required: true, message: '请选择作用范围', trigger: 'blur' },
  ],
});
const projectId = computed(() => {
  return app.projectInfo?.projectId;
});
watch(
  projectId,
  (value) => {
    if (value) {
      handleSizeChange(10);
      queryUserRole();
      queryProductInfo();
    }
  },
  { immediate: true },
);

function backToList() {
  router.push({
    name: 'prManage',
  });
}

async function queryUserRole() {
  const res = await getUserRole({
    data: {
      pageSize: 100,
      pageNum: 1,
      userRole: '',
    },
  });
  if (res.code === 200) {
    roleList.value = (res?.data?.list || []).filter((item) =>
      filterRoleList.includes(item.role),
    );
  } else {
    roleList.value = [];
  }
}

function getAddPermission() {
  const productPermission = ['product_manager', 'product_cmc'];
  const projectPermission = ['project_manager', 'project_cmc'];
  const hasPermission = roleList.value.filter((item) => {
    if (item.role === 'admin') {
      return true;
    } else {
      return (
        (productPermission.includes(item.role) &&
          productInfo.value.productId === item.productId) ||
        (projectPermission.includes(item.role) &&
          projectId.value === item.projectId)
      );
    }
  });
  return hasPermission.length > 0;
}

function getEditPermission(row) {
  const productPermission = ['product_manager', 'product_cmc'];
  let projectPermission = [];
  if (row.scopeType === 1 || row.scopeType === 2) {
    projectPermission = projectPermission.concat([
      'project_manager',
      'project_cmc',
    ]);
  }
  const hasPermission = roleList.value.filter((item) => {
    if (item.role === 'admin') {
      return true;
    } else {
      return (
        (productPermission.includes(item.role) &&
          productInfo.value.productId === item.productId) ||
        (projectPermission.includes(item.role) &&
          projectId.value === item.projectId)
      );
    }
  });
  return hasPermission.length > 0;
}

function changeRegionAction(value) {
  if (value === 2) {
    formData.value.regionAction = dialogData?.value?.scope || '';
  } else if (value === 1) {
    formData.value.regionAction = app.projectInfo.projectName;
  } else {
    formData.value.regionAction = productInfo.value?.productName;
  }
}

function handleSizeChange(val) {
  pageInfo.pageSize = val;
  pageInfo.pageNum = 1;
  queryInstruction();
}

function handleCurrentChange(val) {
  pageInfo.pageNum = val;
  queryInstruction();
}

function addInstructionDialog() {
  dialogTitle.value = '新增评论指令';
  formData.value = {
    instruction: '',
    instructionName: '',
    description: '',
    regionActionType: 2,
    regionAction: '',
  };
  dialogData.value = {};
  dialogVisible.value = true;
}

function editInstructionDialog(row) {
  dialogTitle.value = '修改评论指令';
  formData.value = {
    instruction: row.code,
    instructionName: row.name,
    description: row.description,
    regionActionType: row.scopeType,
    regionAction: row.scope,
    regionActionSearch: row.scope,
  };
  dialogData.value = row;
  dialogVisible.value = true;
}

function deleteInstructionDialog(row) {
  ElMessageBox.alert(`确定删除指令 ${row.name}`, '通知', {
    cancelButtonText: '取消',
    confirmButtonText: '确认',
    callback: (action) => {
      if (action === 'confirm') {
        doDelete(row);
      }
    },
  });
}

function doDelete(row) {
  deleteInstruction({
    params: {
      id: row.id,
      projectId: projectId.value,
    },
  }).then((res) => {
    if (res.code === 200) {
      ElMessage.success('删除指令评论成功');
      queryInstruction();
    }
  });
}

function selectRepo(item) {
  formData.value.regionAction = item?.repoName || '';
}

function submitInstruction() {
  const param = {
    code: formData.value.instruction,
    name: formData.value.instructionName,
    description: formData.value.description,
    scopeType: formData.value.regionActionType,
    scope: formData.value.regionAction,
  };
  const api =
    dialogTitle.value === '新增评论指令' ? addInstruction : editInstruction;
  const message =
    dialogTitle.value === '新增评论指令'
      ? '新增评论指令成功'
      : '修改评论指令成功';
  api({
    data: { ...param },
    params: {
      id: dialogData?.value?.id,
      projectId: projectId.value,
    },
  }).then((res) => {
    if (res.code === 200) {
      ElMessage.success(message);
      dialogVisible.value = false;
      queryInstruction();
    }
  });
}

async function queryRepoList(queryString, cb) {
  const res = await queryRepo({
    data: {
      projectId: projectId.value,
      repoName: queryString,
      pageSize: 50,
      pageNum: 1,
      assumePr: '1',
    },
  });
  if (res.code === 200) {
    const result =
      res?.data?.list?.map((item) => {
        return {
          value: item.repoName,
          ...item,
        };
      }) || [];
    cb(result);
  } else {
    cb([]);
  }
}

function queryInstruction() {
  queryInstructionAll(
    {
      params: {
        pageNumber: pageInfo.pageNum,
        pageSize: pageInfo.pageSize,
        projectId: projectId.value,
      },
    },
    {
      enabledAuth: active.value,
    },
  ).then((res) => {
    if (res.code === 200) {
      pageInfo.total = res?.data?.totalCount || 0;
      instructionList.value = res?.data?.list || [];
    } else {
      pageInfo.total = 0;
      instructionList.value = [];
    }
  });
}

function queryProductInfo() {
  queryProductByProject(
    {
      params: {
        projectId: projectId.value,
      },
    },
    {
      enabledAuth: active.value,
    },
  ).then((res) => {
    if (res.code === 200) {
      productInfo.value = res?.data || {};
    }
  });
}
</script>

<style scoped lang="less">
.instruction-container {
  padding: 20px;
  height: 100%;
  .ow-container {
    background-color: #ffffff;
    height: 100%;
    padding: 20px;
    overflow: auto;
  }
  .top {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    margin-bottom: 16px;
  }
  .back-icon {
    margin-bottom: 15px;
    font-size: 18px;
    font-weight: 700;
    width: 70px;
  }
  .add-btn {
    display: flex;
    margin-bottom: 20px;
  }
  .pagination {
    margin-top: 10px;
    display: flex;
  }
}
.dialog-footer {
  text-align: center;
  margin-top: 10px;
}
.pointer {
  cursor: pointer;
}
.instruction-form {
  .type-notice {
    margin-left: auto;
  }
}
</style>
