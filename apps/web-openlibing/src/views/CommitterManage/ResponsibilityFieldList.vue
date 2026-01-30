<template>
  <div class="field-list">
    <div class="tabs-button">
      <el-button
        v-if="departmentData?.cmcId && editPermission"
        v-uem-record="{ operationModule: '新增sig组' }"
        type="primary"
        @click="initField"
        class="mr-10"
        >新增sig组
      </el-button>
      <el-dropdown
        v-if="departmentData?.platform === 'gitcode'"
        placement="bottom-end"
        @command="operatorCommand"
      >
        <el-button style="width: 80px">{{
          queryParam?.ownerField === '1' ? '全部' : '我创建的'
        }}</el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="1">全部</el-dropdown-item>
            <el-dropdown-item command="0">我创建的</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
    <el-table
      :data="fieldsList"
      max-height="calc(100vh - 300px)"
      fit
      stripe
      :tooltip-options="{
        popperClass: 'max-popper',
      }"
      :header-cell-style="{
        background: '#f4f6fa',
        fontSize: '14px',
        color: '#191919',
        fontWeight: 'bold',
      }"
    >
      <template #empty>
        <Empty />
      </template>
      <el-table-column
        label="sig组名称"
        prop="fieldName"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="departmentData?.platform === 'gitee'"
        min-width="150"
        label="关联代码库"
        show-overflow-tooltip
      >
        <template #default="scope">
          {{ getRepoString(scope.row) }}
        </template>
      </el-table-column>
      <el-table-column
        v-if="departmentData?.platform === 'gitee'"
        label="关联committer"
        min-width="200"
        show-overflow-tooltip
      >
        <template #default="scope">
          {{ getCommittersLabel(scope.row.committers) }}
        </template>
      </el-table-column>
      <el-table-column
        v-if="departmentData?.platform === 'gitee'"
        label="关联reviewer"
        min-width="200"
        show-overflow-tooltip
      >
        <template #default="scope">
          {{ getCommittersLabel(scope.row.reviewers) }}
        </template>
      </el-table-column>
      <el-table-column
        v-if="departmentData?.platform === 'gitee'"
        label="关联branchKeeper"
        min-width="200"
        show-overflow-tooltip
      >
        <template #default="scope">
          {{ getCommittersLabel(scope.row.branchKeepers) }}
        </template>
      </el-table-column>
      <el-table-column
        label="代码库类型"
        width="120"
        prop="platform"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="departmentData?.platform === 'gitcode'"
        label="sig组地址"
        prop="sigUrl"
        show-overflow-tooltip
      />
      <el-table-column label="描述" prop="description" show-overflow-tooltip />
      <el-table-column
        label="创建人"
        width="120"
        prop="createByName"
        show-overflow-tooltip
      />
      <el-table-column label="操作" width="230">
        <template #default="scope">
          <template v-if="editPermission && validateOwner(scope.row)">
            <el-tooltip
              v-if="departmentData?.platform === 'gitcode'"
              :hide-after="0"
              effect="dark"
              content="初始化sig组"
              placement="top"
            >
              <el-button
                v-uem-record="{ operationModule: '初始化sig组' }"
                :icon="Refresh"
                link
                @click="initSig(scope.row)"
              />
            </el-tooltip>
            <el-tooltip
              :hide-after="0"
              effect="dark"
              content="编辑sig组"
              placement="top"
            >
              <el-button
                :style="
                  departmentData?.platform === 'gitcode'
                    ? 'padding: 2px; margin-left: 16px'
                    : ''
                "
                v-uem-record="{ operationModule: '编辑sig组' }"
                :icon="Edit"
                link
                @click="editField(scope.row)"
              />
            </el-tooltip>
            <el-tooltip
              :hide-after="0"
              effect="dark"
              content="关联角色"
              placement="top"
            >
              <el-button
                v-uem-record="{ operationModule: '关联角色' }"
                link
                @click="associateCommitter(scope.row)"
                style="padding: 2px; margin-left: 16px"
              >
                <img
                  src="@/assets/images/home/userManagement.png"
                  style="width: 14px"
                />
              </el-button>
            </el-tooltip>
            <el-tooltip
              :hide-after="0"
              effect="dark"
              :content="
                departmentData?.platform === 'gitee'
                  ? '同步角色信息至代码仓'
                  : '同步sig组关联信息至sig文件'
              "
              placement="top"
            >
              <el-button
                link
                v-uem-record="{ operationModule: '同步角色' }"
                :icon="DocumentCopy"
                @click="issuedCommitter(scope.row)"
                style="padding: 2px; margin-left: 16px"
              />
            </el-tooltip>
            <el-tooltip
              :hide-after="0"
              effect="dark"
              content="同步记录"
              placement="top"
            >
              <el-button
                link
                v-uem-record="{ operationModule: '同步记录' }"
                :icon="Document"
                @click="showIssuedHistory(scope.row)"
                style="padding: 2px; margin-left: 16px"
              />
            </el-tooltip>
            <el-tooltip
              :hide-after="0"
              effect="dark"
              content="删除sig组"
              placement="top"
            >
              <el-button
                v-uem-record="{ operationModule: '删除sig组' }"
                style="padding: 2px; margin-left: 16px"
                @click="deleteCurrentField(scope.row)"
                :icon="Delete"
                link
              />
            </el-tooltip>
          </template>
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination" v-if="pageInfo.total > 0">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pageInfo.pageNum"
        :page-size="pageInfo.pageSize"
        :total="pageInfo.total"
        background
        layout="total, sizes , prev, pager, next , jumper"
      />
    </div>
    <field-dialog
      v-if="fieldDialogVisible"
      :visible="fieldDialogVisible"
      :department-data="departmentData"
      :field-row-data="fieldDialogData"
      @close="closeFieldDialog"
      @issued="issuedCommitter"
    />
    <field-committer-dialog
      v-if="fieldCommitterDialog"
      :visible="fieldCommitterDialog"
      :department-data="departmentData"
      :field-row-data="fieldDialogData"
      @close="closeFieldCommitterDialog"
      @issued="issuedCommitter"
    />
    <issued-history-dialog
      v-if="issuedVisible"
      :visible="issuedVisible"
      :filed-row-data="issuedRowData"
      @close="issuedVisible = false"
    />
    <sig-info-editer
      v-if="fieldCommitterDrawer"
      :visible="fieldCommitterDrawer"
      :department-data="departmentData"
      :sig-info="fieldDialogData"
      @close="closeSigDrawer"
    />
  </div>
</template>

<script setup>
import { reactive, ref, toRefs, watch } from 'vue';
import Empty from '@/components/Empty.vue';
import {
  Delete,
  Document,
  DocumentCopy,
  Edit,
  Refresh,
} from '@element-plus/icons-vue';
import {
  checkSigVersionSha,
  deleteField,
  initializeSig,
  queryField,
  scheduleGitcodeFiled,
  scheduleGiteeFiled,
} from '@/api/api';
import FieldDialog from '@/views/CommitterManage/FieldDialog.vue';
import FieldCommitterDialog from '@/views/CommitterManage/FieldCommitterDialog.vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import IssuedHistoryDialog from '@/views/CommitterManage/issuedHistoryDialog.vue';
import { useAppStore } from '@/stores/app';
import SigInfoEditer from '@/views/CommitterManage/sigInfoEditer.vue';

const app = useAppStore();
const props = defineProps({
  departmentData: {
    type: Object,
  },
  editPermission: {
    type: Boolean,
    default: false,
  },
  permissionRoles: {
    type: Array,
  },
});
const { departmentData, permissionRoles } = toRefs(props);
const fieldsList = ref([]);
const fieldDialogVisible = ref(false);
const pageInfo = reactive({
  pageSize: 10,
  pageNum: 1,
  total: 0,
});
const fieldDialogData = ref();

const fieldCommitterDialog = ref(false);
const fieldCommitterDrawer = ref(false);

const queryParam = ref({
  ownerField: '1',
});

watch(
  departmentData,
  (newValue) => {
    if (newValue?.cmcId) {
      handleSizeChange(10);
    } else {
      fieldsList.value = [];
      pageInfo.total = 0;
    }
  },
  { immediate: true, deep: true },
);

function handleSizeChange(val) {
  pageInfo.pageSize = val;
  pageInfo.pageNum = 1;
  queryFieldList();
}

function handleCurrentChange(val) {
  pageInfo.pageNum = val;
  queryFieldList();
}

function initField() {
  fieldDialogVisible.value = true;
  fieldDialogData.value = {};
}

function editField(row) {
  fieldDialogData.value = row;
  fieldDialogVisible.value = true;
}

function deleteCurrentField(field) {
  ElMessageBox.alert(`确定删除sig组  ${field.fieldName}`, '通知', {
    cancelButtonText: '取消',
    confirmButtonText: '确认',
    callback: (action) => {
      if (action === 'confirm') {
        doDelete(field);
      }
    },
  });
}

function doDelete(field) {
  deleteField({
    params: {
      fieldId: field.fieldId,
    },
  }).then((res) => {
    if (res.code === 200) {
      ElMessage.success('删除sig组成功');
      queryFieldList();
    }
  });
}

function closeFieldDialog(refresh) {
  if (refresh) {
    queryFieldList();
  }
  fieldDialogVisible.value = false;
}

function queryFieldList() {
  queryField({
    params: {
      cmcId: departmentData.value?.cmcId,
      pageSize: pageInfo.pageSize,
      pageNum: pageInfo.pageNum,
      platform: departmentData.value?.platform,
      ownerField:
        departmentData.value?.platform === 'gitcode'
          ? queryParam.value.ownerField
          : '1',
    },
  }).then((res) => {
    if (res.code === 200) {
      fieldsList.value = res?.data?.resultList || [];
      pageInfo.total = res?.data?.total || 0;
    }
  });
}

function getCommittersLabel(committers) {
  const showCommitters =
    committers.map((committer) => {
      return (
        committer.userName + (committer.name ? `（${committer.name}）` : '')
      );
    }) || [];
  return showCommitters.join(',');
}

function getRepoString(row) {
  return row?.repos?.map((item) => item.repoName)?.join('，');
}

async function associateCommitter(row) {
  if (!(await checkSigSha(row))) {
    return false;
  }
  fieldDialogData.value = row;
  if (departmentData.value.platform === 'gitee') {
    fieldCommitterDialog.value = true;
    return;
  }
  fieldCommitterDrawer.value = true;
}

function closeSigDrawer(value) {
  if (value) {
    queryFieldList();
  }
  fieldCommitterDrawer.value = false;
}

const issuedVisible = ref(false);
const issuedRowData = ref({});

async function issuedCommitter(row) {
  if (!(await checkSigSha(row))) {
    return false;
  }
  const api =
    departmentData.value?.platform === 'gitee'
      ? scheduleGiteeFiled
      : scheduleGitcodeFiled;
  let axiosParam = {};
  if (departmentData.value?.platform === 'gitee') {
    axiosParam = {
      data: {
        cmcId: props.departmentData.cmcId,
        fieldIdList: [row.fieldId],
      },
    };
  } else {
    axiosParam = {
      params: {
        fieldId: row.fieldId,
      },
    };
  }
  api(
    {
      ...axiosParam,
    },
    {
      disabledLoading: true,
    },
  );
  ElMessage.success(
    `sig组${row.fieldName}触发下发成功，稍后可在sig组信息内查看下发结果`,
  );
}

async function checkSigSha(row) {
  if (departmentData.value.platform !== 'gitcode') {
    return true;
  }
  const res = await checkSigVersionSha({
    params: {
      fieldId: row.fieldId,
    },
  });
  if (res.code !== 200) {
    return false;
  }
  if (res.data === 'false') {
    ElMessageBox.close();
    ElMessageBox.confirm(
      'sig组yaml文件版本变动，请初始化后再进行sig组相关信息维护，是否进行初始化',
      '通知',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      },
    ).then(() => {
      initSig(row);
    });
    return false;
  }
  return true;
}

function initSig(row) {
  initializeSig({
    params: {
      fieldId: row.fieldId,
    },
  }).then((res) => {
    if (res.code === 200) {
      ElMessage.success('初始化sig组成功');
      queryFieldList();
    }
  });
}

function showIssuedHistory(row) {
  issuedRowData.value = {
    ...row,
    cmcId: departmentData.value.cmcId,
  };
  issuedVisible.value = true;
}

function closeFieldCommitterDialog(refresh) {
  if (refresh) {
    queryFieldList();
  }
  fieldCommitterDialog.value = false;
}

function operatorCommand(command) {
  queryParam.value.ownerField = command;
  queryFieldList();
}

function validateOwner(row) {
  return (
    row.createBy === app.user.userId ||
    departmentData.value.platform === 'gitee' ||
    permissionRoles.value.some((item) => item.role === 'admin')
  );
}
</script>

<style scoped lang="less">
.mr-10 {
  margin-right: 10px;
}
.field-list {
  margin-top: 10px;
  .tabs-button {
    display: flex;
    align-items: center;
    margin-bottom: 10px;
  }
  .pagination {
    margin-top: 10px;
    display: flex;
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
