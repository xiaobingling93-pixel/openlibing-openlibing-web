<template>
  <div>
    <div class="tag-management-header">
      <el-button
        v-if="canHandle('repo_branch_manage:add')"
        v-uem-record="{ operationModule: '新建Tag' }"
        @click="handleTagDialogType('create')"
        type="primary"
      >
        新建Tag
      </el-button>
    </div>
    <el-table
      ref="tableRef"
      class="tag-manage-table"
      :data="tableData"
      :header-cell-style="{
        background: '#f4f6fa',
        height: '40px',
        borderBottom: '1px solid #f0f0f0',
        fontSize: '14px',
        color: '#191919',
        fontWeight: 'bold',
        lineHeight: '20px',
      }"
      :row-style="{ height: '40px', color: '#191919' }"
      :max-height="tableHeight"
      show-overflow-tooltip
      v-loading="tableLoading"
    >
      <template #empty>
        <Empty />
      </template>
      <el-table-column
        v-for="columnItem in tbleColumn"
        :column-key="columnItem.prop"
        :label="columnItem.label"
        :prop="columnItem.prop"
        :min-width="columnItem.width"
      >
        <template #default="{ row }">
          <div v-if="columnItem.prop === 'modify'">
            {{ row.updateBy || '--' }}
          </div>
          <div v-else-if="columnItem.prop === 'modifyTime'">
            {{ row.modifyTime || '--' }}
          </div>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      v-show="pagination.total > 0"
      class="tag-manage-pager"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page="pagination.pageNum"
      :page-sizes="pagination.pageSizes"
      :page-size="pagination.pageSize"
      :total="pagination.total"
      layout="sizes,total,prev,pager,next"
    >
    </el-pagination>
    <el-dialog
      :title="`${tagDialogType === 'create' ? '新建' : '删除'}Tag`"
      v-model="showTagDialog"
      align-center
      width="800px"
      @close="closeTagDialog"
    >
      <el-form
        ref="tagFormRef"
        :model="tagFormModel"
        :rules="tagFormRules"
        label-width="auto"
        label-position="left"
        inline
      >
        <el-row>
          <el-col :span="12">
            <el-form-item label="代码仓" prop="repoName">
              <el-input v-model="repo.repoName" disabled style="width: 240px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Tag名称" prop="tagName">
              <el-input
                v-model="tagFormModel.tagName"
                :disabled="!isCreateType"
                style="width: 240px"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="isCreateType">
            <el-form-item label="基于" prop="branchRef">
              <el-autocomplete
                v-model="tagFormModel.branchRef"
                placeholder="请选择"
                :debounce="500"
                :fetch-suggestions="getBranchRefOptions"
                style="width: 240px"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="审核人" prop="reviewerId">
              <el-select v-model="tagFormModel.reviewerId" style="width: 240px">
                <el-option
                  v-for="item in branchReviewerList"
                  :key="item.userId"
                  :label="item.accountName || item.userName"
                  :value="item.userId"
                ></el-option>
              </el-select>
              <div class="reviewer-tip">
                <el-tooltip
                  effect="light"
                  content="若无审核人，请去技术委员会管理页面添加"
                  placement="top"
                >
                  <el-icon><QuestionFilled /></el-icon>
                </el-tooltip>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div>
        <div>
          {{
            `本项目其他代码仓，可批量${tagDialogType === 'create' ? '创建' : '删除'}Tag`
          }}
        </div>
        <el-table
          :data="relatedReposTableData"
          stripe
          style="width: 100%; margin-top: 10px"
          :header-cell-style="{
            background: '#eff3f8',
          }"
          :row-style="{
            borderColor: '#DFE1E6',
          }"
          max-height="calc(100vh - 450px)"
          show-overflow-tooltip
          @selection-change="handleSelectionChange"
        >
          <template #empty>
            <Empty />
          </template>
          <el-table-column
            v-for="columnItem in relatedReposColumn"
            :column-key="columnItem.prop"
            :label="columnItem.label"
            :prop="columnItem.prop"
            :min-width="columnItem.width"
          >
            <template #header>
              <div v-if="columnItem.prop === 'baseTypeCol'">
                <div class="custom-table-header">
                  <span>基于：</span>
                  <el-radio-group
                    v-model="tagFormModel.baseType"
                    @change="handleBaseTypeChange"
                  >
                    <el-radio value="branch" size="default">分支</el-radio>
                    <el-radio value="commit" size="default">commit</el-radio>
                  </el-radio-group>
                </div>
              </div>
            </template>
            <template #default="{ row }">
              <div v-if="columnItem.prop === 'baseTypeCol'">
                <el-select
                  v-if="tagFormModel.baseType === 'branch'"
                  v-model="row.baseValue"
                  filterable
                  remote
                  placeholder="请选择分支"
                  :disabled="!row.checked"
                  :remote-method="($event) => remoteBranchMethod($event, row)"
                >
                  <el-option
                    v-for="item in row.branchOptions"
                    :key="item"
                    :label="item"
                    :value="item"
                  />
                </el-select>
                <el-input
                  v-else-if="tagFormModel.baseType === 'commit'"
                  placeholder="请输入commit"
                  v-model="row.baseValue"
                  size="small"
                  clearable
                  :disabled="!row.checked"
                />
              </div>
            </template>
          </el-table-column>
          <el-table-column type="selection" width="55" />
        </el-table>
      </div>
      <div class="dialog-footer-btn">
        <el-button
          v-if="isCreateType"
          v-uem-record="{ operationModule: '新建Tag' }"
          type="primary"
          @click="confirmCreateTag"
          >确定</el-button
        >
        <el-button v-else type="primary" @click="confirmDeleteTag"
          >确定</el-button
        >
        <el-button @click="closeTagDialog">取消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import {
  ref,
  onMounted,
  onUnmounted,
  watch,
  reactive,
  onBeforeMount,
  computed,
} from 'vue';
import Empty from '@/components/Empty.vue';
import {
  getApplyRepoListAxios,
  queryRepoBranch,
  deleteRepoBranch,
  addRepoBranch,
  updateRepoBranch,
  queryRepoBranchReviewerAxios,
  addRepoNewBranchAxios,
  queryRepoBranchListAxios,
  queryRepo,
  deletePlatfromRepoBranchAxios, addRepoNewTag,
} from '@/api/api';
import { ElMessage } from 'element-plus';
import { useAppStore } from '@/stores/app';
import { useVbenMainContentHeight } from '#/hooks/useVbenMainContentHeight.ts';

const app = useAppStore();
const props = defineProps(['repo']);
const tableRef = ref(null);
const tableData = ref([]);
const tableLoading = ref(false);
const { computedHeight: tableHeight } = useVbenMainContentHeight(246);
const tbleColumn = ref([
  {
    label: 'Tag名称',
    prop: 'branchName',
  },
  {
    label: '创建人',
    prop: 'createBy',
  },
  {
    label: '创建时间',
    prop: 'createTime',
  },
  {
    label: '更新人',
    prop: 'modify',
  },
  {
    label: '更新时间',
    prop: 'modifyTime',
  },
]);

const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  total: 0,
});

const handleSizeChange = (val) => {
  pagination.value.pageNum = 1;
  pagination.value.pageSize = val;
  getTableData();
};

const handleCurrentChange = (val) => {
  pagination.value.pageNum = val;
  getTableData();
};

const getTableData = () => {
  tableLoading.value = true;
  tableData.value = [];
  queryRepoBranch({
    data: {
      repoId: props.repo.repoId,
      pageNum: pagination.value.pageNum,
      pageSize: pagination.value.pageSize,
      branchType: '1', // 0:分支 1:Tag
    },
  })
    .then((res) => {
      tableData.value = res?.data?.data || [];
      pagination.value.total = res?.data?.total || 0;
    })
    .finally(() => {
      tableLoading.value = false;
    });
};

const showTagDialog = ref(false);
const tagDialogType = ref('create'); // 新建tag|删除tag
const tagFormRef = ref(null);
const tagFormModel = ref({
  tagName: '',
  branchRef: '',
  reviewerId: '',
  baseType: 'branch',
  branchNewDTOList: [],
});
const tagFormRules = ref({
  tagName: [{ required: true, message: '请输入Tag名称', trigger: 'blur' }],
  reviewerId: [{ required: true, message: '请选择审核人', trigger: 'change' }],
  branchRef: [{ required: true, message: '请选择', trigger: 'change' }],
});
const branchReviewerList = ref([]);
const relatedReposTableData = ref([]);

const isCreateType = computed(() => tagDialogType.value === 'create');

const relatedReposColumn = computed(() => {
  if (tagDialogType.value === 'create') {
    return [
      {
        label: '代码仓',
        prop: 'repoName',
        width: '180px',
      },
      {
        label: '基于',
        prop: 'baseTypeCol',
        width: '180px',
      },
    ];
  } else {
    return [
      {
        label: '代码仓',
        prop: 'repoName',
        width: '200px',
      },
    ];
  }
});

// 获取审核人
const getRepoBranchReviewer = () => {
  queryRepoBranchReviewerAxios({
    params: {
      repoId: props.repo.repoId,
    },
  }).then((res) => {
    branchReviewerList.value = res?.data || [];
  });
};

// 获取分支起点
const getBranchRefOptions = (queryString, cb) => {
  queryRepoBranchListAxios({
    params: {
      repoId: props.repo.repoId,
      branchName: queryString,
    },
  }).then((res) => {
    const result =
      res?.data?.map((item) => {
        return {
          value: item,
        };
      }) || [];
    cb(result);
  });
};

const remoteBranchMethod = (queryString, row) => {
  queryRepoBranchListAxios({
    params: {
      repoId: row.repoId,
      branchName: queryString || '',
    },
  }).then((res) => {
    row.branchOptions = res?.data || [];
  });
};

// 获取关联的代码仓
const getRelatedReposTableData = () => {
  queryRepo({
    data: {
      projectId: app.projectInfo?.projectId,
      pageNum: 1,
      pageSize: 1, // 后端判断为1时返回所有数据
      branchCount: true,
      platform: props.repo.platform,
      repoId: '',
    },
  }).then((res) => {
    relatedReposTableData.value =
      res?.data?.list?.filter((item) => item.repoId !== props.repo.repoId) ||
      [];
  });
};

const handleTagDialogType = (type) => {
  tagDialogType.value = type;
  showTagDialog.value = true;
  getRepoBranchReviewer();
  getRelatedReposTableData();
};

const handleSelectionChange = (val) => {
  const selectedRepoIds = val.map((item) => item.repoId);

  relatedReposTableData.value.forEach((row) => {
    const isChecked = selectedRepoIds.includes(row.repoId);
    row.checked = isChecked;
    if (!isChecked) {
      row.baseValue = '';
    }
  });

  tagFormModel.value.branchNewDTOList = val;
};

const handleBaseTypeChange = (val) => {
  tagFormModel.value.baseType = val;

  relatedReposTableData.value.forEach((row) => {
    row.baseValue = '';
  });
};

const branchNewDTOList = computed(() => {
  return tagFormModel.value.branchNewDTOList.map((item) => {
    return {
      repoId: item.repoId,
      branchRef: item?.baseValue || '',
    };
  });
});

const confirmCreateTag = () => {
  if (!tagFormRef.value) return;
  tagFormRef.value.validate((valid, fields) => {
    if (valid) {
      let data = {
        repoId: props.repo.repoId,
        branchName: tagFormModel.value.tagName,
        branchRef: tagFormModel.value.branchRef,
        reviewerId: tagFormModel.value.reviewerId,
        branchNewDTOList: branchNewDTOList.value,
      };
      addRepoNewTag({
        data: data,
      }).then((res) => {
        ElMessage({
          type: 'success',
          message: '申请成功，请等待审核...',
        });
        closeTagDialog();
      });
    }
  });
};

const confirmDeleteTag = () => {
  if (!tagFormRef.value) return;
  tagFormRef.value.validate((valid, fields) => {
    if (valid) {
    }
  });
};

const closeTagDialog = () => {
  showTagDialog.value = false;
  tagFormRef.value?.resetFields();
};

onBeforeMount(() => {
  getTableData();
});
</script>

<style lang="less" scoped>
.tag-management-header {
  display: flex;
  justify-content: flex-start;
  margin-bottom: 10px;
  .el-button {
    --el-button-bg-color: #006be6;
    --el-button-font-weight: normal;
    margin: 0 16px 0 0;
    height: 32px;
  }
}

.cl-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.dialog-footer-btn {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.reviewer-tip {
  position: absolute;
  right: -20px;
  color: #999;
}

.custom-table-header {
  display: flex;
  align-items: center;
}

.el-table.tag-manage-table {
  --el-table-border: 1px solid #dbdbdb;
  --el-table-border-color: #dbdbdb;
  --el-table-text-color: #000;
}

.el-pagination.tag-manage-pager {
  --el-pagination-button-bg-color: transparent;
  --el-disabled-bg-color: transparent;
  width: 100%;
  height: 35px;
  margin-top: 12px;
  background: #fff;
  justify-content: flex-start;
  :deep(li.is-active) {
    background-color: #e6eeff;
    color: #000;
    font-weight: normal;
    border-radius: 4px;
  }
}

.el-button.tag-manage-table-op-btn {
  --el-button-text-color: #000;
  --el-button-hover-link-text-color: #000;
  --el-button-hover-bg-color: transparent;
  --el-button-hover-border-color: transparent;
  --el-button-active-bg-color: transparent;
  --el-button-active-border-color: transparent;
  padding: 0;
}
</style>
