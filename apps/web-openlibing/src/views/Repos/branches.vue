<template>
  <div>
    <el-tabs v-model="activeName" type="card" class="designed-tab">
      <el-tab-pane
        v-for="item in tabList"
        :key="item.props"
        :label="item.label"
        :name="item.props"
      >
        <template #label>
          <div class="label">{{ item.label }}</div>
        </template>
      </el-tab-pane>
    </el-tabs>
    <div v-if="activeName === 'branch'">
      <div class="branch-header">
        <el-button @click="showRepoRuleset" type="primary">
          查看仓库规则集
        </el-button>
        <el-button
          :loading="syncRepoLoading"
          v-if="canHandle('repo_branch_manage:sync')"
          @click="syncReposBranchClick()"
          type="primary"
          :icon="Refresh"
        >
          同步分支
          <el-tooltip effect="light" trigger="hover" placement="top">
            <template #content>
              为保证数据一致性，请在代码托管平台新增/删除分支后同步到openLiBing平台配置及使用，除手动同步外每天12/24点定时同步所有项目的仓库分支
            </template>
            <el-icon style="margin-left: 5px"><QuestionFilled /></el-icon>
          </el-tooltip>
        </el-button>
        <!-- <el-button
          v-if="canHandle('repo_branch_manage:add')"
          @click="openDialog('create')"
          type="primary"
        >
          录入分支
        </el-button> -->
      </div>
      <el-table
        :data="tableData"
        :max-height="tableHeight"
        class="branch-manage-table"
        show-overflow-tooltip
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
      >
        <template #empty>
          <Empty />
        </template>
        <el-table-column label="分支名称" prop="branchName">
          <template #default="scope">
            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                overflow: hidden;
                width: 100%;
              "
            >
              <span
                style="
                  overflow: hidden;
                  text-overflow: ellipsis;
                  white-space: nowrap;
                "
                >{{ scope.row.branchName }}</span
              >
              <el-tag
                v-if="scope.row.isBranchNameCompliant !== true"
                type="danger"
                size="small"
                effect="plain"
                round
                style="margin: 0 40px 0 20px"
                >分支名不合规</el-tag
              >
            </div>
          </template>
        </el-table-column>
        <el-table-column label="创建人" prop="createBy"></el-table-column>
        <el-table-column label="创建时间" prop="createTime"></el-table-column>
        <el-table-column label="更新人" prop="modify">
          <template #default="scope">{{ scope.row.updateBy || '--' }}</template>
        </el-table-column>
        <el-table-column label="更新时间" prop="modifyTime">
          <template #default="scope">{{
            scope.row.modifyTime || '--'
          }}</template>
        </el-table-column>
        <el-table-column label="操作">
          <template #default="scope">
            <el-button
              class="branch-manage-table-op-btn"
              :disabled="!canHandle('repo_branch_manage:edit')"
              @click="openDialog('edit', scope.row)"
              :icon="Edit"
              v-uem-record="{ operationModule: '编辑' }"
              link
            />
            <!-- <el-button
              class="branch-manage-table-op-btn"
              :disabled="!canHandle('repo_branch_manage:delete')"
              v-uem-record="{ operationModule: '删除' }"
              @click="deleteRow(scope.row)"
              :icon="Delete"
              link
            /> -->
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        v-show="total > 0"
        class="branch-manage-pager"
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 30, 50]"
        :size="size"
        layout="sizes,total,prev,pager,next"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
      <el-dialog
        :title="title"
        v-model="showDialog"
        :append-to-body="true"
        width="500px"
      >
        <el-form :model="form" label-width="120px" label-position="left">
          <el-form-item
            label="分支名"
            required
            props="name"
            v-if="operateType === 'edit'"
          >
            <el-input
              :disabled="operateType === 'edit'"
              v-model="form.branchName"
            />
          </el-form-item>
          <el-form-item label="分支名" required props="name" v-else>
            <el-autocomplete
              v-model="form.branchName"
              placeholder="请选择分支"
              :debounce="500"
              :fetch-suggestions="getRepoBranchPoint"
            />
          </el-form-item>
          <el-form-item label="接入codecheck">
            <el-radio-group v-model="form.isCodecheck">
              <el-radio value="1" size="large">是</el-radio>
              <el-radio value="0" size="large">否</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="接入防投毒">
            <el-radio-group v-model="form.aniPoisoningCheck">
              <el-radio value="1" size="large">是</el-radio>
              <el-radio value="0" size="large">否</el-radio>
            </el-radio-group>
          </el-form-item>
          <div class="create-branch-btn">
            <el-button
              v-uem-record="{ operationModule: '录入分支' }"
              v-if="operateType === 'create'"
              type="primary"
              @click="addBranch"
              >确定</el-button
            >
            <el-button v-else type="primary" @click="editBranch"
              >确定</el-button
            >
            <el-button @click="cancle">取消</el-button>
          </div>
        </el-form>
      </el-dialog>
      <el-dialog
        :title="branchOperateType === 'create' ? `新建分支` : `删除分支`"
        v-model="showCreateBranchDialog"
        align-center
        width="800px"
        @close="closeBranchOperateDialog"
      >
        <el-form
          ref="createBranchFormRef"
          :model="createBranchForm"
          :rules="createBranchFormRules"
          label-width="auto"
          label-position="left"
          inline
        >
          <el-row>
            <el-col :span="12">
              <el-form-item label="代码仓" prop="repoName">
                <el-input
                  v-model="repo.repoName"
                  disabled
                  style="width: 240px"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item
                label="分支名"
                prop="branchName"
                :inline-message="true"
              >
                <el-input
                  v-model="createBranchForm.branchName"
                  :disabled="!isCreateType"
                  style="width: 240px"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="isCreateType">
              <el-form-item label="分支起点" prop="branchPoint">
                <el-autocomplete
                  v-model="createBranchForm.branchPoint"
                  placeholder="请选择分支起点"
                  :debounce="500"
                  :fetch-suggestions="getRepoBranchPoint"
                  style="width: 240px"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="isCreateType">
              <el-form-item label="接入codecheck">
                <el-radio-group v-model="createBranchForm.isCodecheck">
                  <el-radio value="1" size="large">是</el-radio>
                  <el-radio value="0" size="large">否</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="isCreateType">
              <el-form-item label="接入防投毒">
                <el-radio-group v-model="createBranchForm.aniPoisoningCheck">
                  <el-radio value="1" size="large">是</el-radio>
                  <el-radio value="0" size="large">否</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="isCreateType">
              <el-form-item label="保护分支">
                <el-radio-group v-model="createBranchForm.isProtect">
                  <el-radio value="1" size="large">是</el-radio>
                  <el-radio value="0" size="large">否</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="!isCreateType">
              <el-form-item label="删除代码平台分支" prop="isPlatformDelete">
                <el-radio-group v-model="createBranchForm.isPlatformDelete">
                  <el-radio value="1" size="large">是</el-radio>
                  <el-radio value="0" size="large">否</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col
              :span="12"
              v-if="isCreateType || createBranchForm.isPlatformDelete === '1'"
            >
              <el-form-item label="审核人" prop="branchReviewer">
                <el-select
                  v-model="createBranchForm.branchReviewer"
                  style="width: 240px"
                >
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
        <div v-if="isCreateType || createBranchForm.isPlatformDelete === '1'">
          <div>
            {{
              `本项目其他代码仓，可批量${branchOperateType === 'create' ? '创建' : '删除'}分支`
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
              v-for="columnItem in relatedReposCreatColumn"
              :column-key="columnItem.prop"
              :label="columnItem.label"
              :prop="columnItem.prop"
              :min-width="columnItem.width"
            >
              <template #header>
                <div v-if="columnItem.prop === 'baseName'">
                  <div class="custom-table-header">
                    <span>基于：</span>
                    <el-radio-group
                      v-model="createBranchForm.baseType"
                      @change="handleBaseTypeChange"
                    >
                      <el-radio value="branch" size="default">分支</el-radio>
                      <el-radio value="commit" size="default">commit</el-radio>
                    </el-radio-group>
                  </div>
                </div>
              </template>
              <template #default="{ row }">
                <div v-if="columnItem.prop === 'baseName'">
                  <el-select
                    v-if="createBranchForm.baseType === 'branch'"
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
                    v-else-if="createBranchForm.baseType === 'commit'"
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
        <div class="create-branch-btn">
          <el-button
            v-if="isCreateType"
            v-uem-record="{ operationModule: '新建分支' }"
            type="primary"
            @click="confirmCreateBranch"
            >确定</el-button
          >
          <el-button v-else type="primary" @click="confirmDeleteBranch"
            >确定</el-button
          >
          <el-button @click="closeBranchOperateDialog">取消</el-button>
        </div>
      </el-dialog>
    </div>
    <div v-else-if="activeName === 'tag'">
      <tagManagement :repo="repo"></tagManagement>
    </div>
    <el-dialog
      v-model="showRepoRule"
      title="仓库规则集配置"
      width="600px"
      @close="showRepoRule = false"
    >
      <div v-if="canHandle('repo_manage:update')">
        前往<a @click="goToUpdate" class="to-update">代码仓管理</a
        >维护仓库配置规则集
      </div>
      <el-table
        max-height="400px"
        border
        :data="repoRuleset"
        style="margin-top: 10px"
      >
        <el-table-column label="语言" prop="language" />
        <el-table-column
          label="codeCheck规则集"
          prop="codeCheckRulesetName"
          show-overflow-tooltip
        />
        <el-table-column
          label="防投毒规则集"
          prop="antiRulesetName"
          show-overflow-tooltip
        />
      </el-table>
      <div style="text-align: center; margin-top: 15px">
        <el-button type="primary" @click="showRepoRule = false">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import {
  Edit,
  Delete,
  Plus,
  Filter,
  Search,
  Refresh,
} from '@element-plus/icons-vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';
import _ from 'lodash';
import {
  queryRepoBranch,
  deleteRepoBranch,
  addRepoBranch,
  updateRepoBranch,
  queryRepoBranchReviewerAxios,
  addRepoNewBranchAxios,
  queryRepoBranchListAxios,
  queryRepo,
  deletePlatfromRepoBranchAxios,
  getRepoRulesetAxios,
  checkBranchNameAxios,
} from '@/api/api';
import { useRouter } from 'vue-router';
import { useAppStore } from '@/stores/app';
import Empty from '#/components/Empty.vue';
import useRouterActive from '@/hooks/routerActive.js';
import tagManagement from './tagManagement.vue';
import { formatLanguage } from '@/majun/src/utils/common';
import { useVbenMainContentHeight } from '#/hooks/useVbenMainContentHeight.ts';
import { syncRepoBranch } from '@/api/Repos/api';

const props = defineProps(['repo']);
const emits = defineEmits(['freshData', 'toUpdate']);
const router = useRouter();
const app = useAppStore();
const active = useRouterActive();

const form = reactive({
  branchName: '',
  isCodecheck: '0',
  aniPoisoningCheck: '0',
});

let tableData = ref([]);
const { computedHeight: tableHeight } = useVbenMainContentHeight(246);

const getBranchedData = () => {
  // 获取产品线数据
  queryRepoBranch({
    data: {
      pageNum: currentPage.value,
      pageSize: pageSize.value,
      repoId: props.repo.repoId,
      branchType: '0', // 0:分支 1:Tag
    },
  }).then((res) => {
    tableData.value = res.data.data;
    total.value = res.data.total;
  });
};

const repoRuleset = ref([]);
const showRepoRule = ref(false);

function showRepoRuleset() {
  getRepoRulesetAxios({
    params: {
      repoId: props.repo.repoId,
    },
  })
    .then((res) => {
      if (res.code === 200) {
        res?.data?.codecheck?.forEach((item) => {
          repoRuleset.value.push({
            language: formatLanguage(item.language),
            codeCheckRulesetId: item.ruleSetId,
            codeCheckRulesetName: item.templateName,
            antiRulesetId: '',
            antiRulesetName: '',
          });
        });
        res?.data?.anti?.forEach((item) => {
          const antiRuleset = repoRuleset.value.find(
            (rule) =>
              formatLanguage(rule.language) === formatLanguage(item.language),
          );
          if (antiRuleset) {
            antiRuleset.antiRulesetId = item.ruleSetId;
            antiRuleset.antiRulesetName = item.templateName;
          } else {
            repoRuleset.value.push({
              language: formatLanguage(item.language),
              codeCheckRulesetId: '',
              codeCheckRulesetName: '',
              antiRulesetId: item.ruleSetId,
              antiRulesetName: item.templateName,
            });
          }
        });
        showRepoRule.value = true;
      } else {
        showRepoRule.value = false;
      }
    })
    .catch(() => {
      showRepoRule.value = true;
    });
}

function goToUpdate() {
  emits('toUpdate', props.repo);
}

let title = ref('录入分支');
let showDialog = ref(false);
const operateType = ref('create');

const openDialog = (type, row) => {
  operateType.value = type;
  title.value = type == 'edit' ? '编辑分支' : '录入分支';
  if (type == 'edit') {
    Object.assign(form, row);
  } else {
    form.branchName = '';
    form.isCodecheck = '0';
    form.aniPoisoningCheck = '0';
  }
  showDialog.value = true;
};

const cancle = () => {
  showDialog.value = false;
};
const currentPage = ref(1);
const pageSize = ref(10);
const size = ref(1);
const total = ref(0);

const handleSizeChange = (val) => {
  currentPage.value = 1;
  pageSize.value = val;
  getBranchedData();
};

const handleCurrentChange = (val) => {
  currentPage.value = val;
  getBranchedData();
};

const editBranch = () => {
  updateRepoBranch({
    params: {
      id: form.branchId,
      isCodecheck: form.isCodecheck,
      aniPoisoningCheck: form.aniPoisoningCheck,
    },
  })
    .then((res) => {
      if (res.code === 200) {
        ElMessage({
          type: 'success',
          message: '编辑成功',
        });
        currentPage.value = 1;
        getBranchedData();
        emits('freshData');
      }
    })
    .catch((err) => {
      // 跳转到项目管理绑定华为云项目
      if (err === 'hw project is null') {
        app.setUpdateProjectStatus(true);
        router.push({
          name: 'project',
        });
      }
    });
};

const deleteRow = (row) => {
  if (props.repo.platform === 'gitcode') {
    Object.assign(createBranchForm.value, row);
    handleOperateBranch('delete');
  } else {
    ElMessageBox.confirm('确定删除该分支吗', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }).then(() => {
      deleteRepoBranch({
        params: {
          id: row.branchId,
        },
      }).then(() => {
        ElMessage({
          type: 'success',
          message: '删除成功',
        });
        currentPage.value = 1;
        getBranchedData();
        emits('freshData');
      });
    });
  }
};

const addBranch = () => {
  addRepoBranch({
    data: {
      branchName: form.branchName,
      isCodecheck: form.isCodecheck,
      aniPoisoningCheck: form.aniPoisoningCheck,
      repoId: props.repo.repoId,
    },
  })
    .then((res) => {
      if (res.code === 200) {
        ElMessage({
          type: 'success',
          message: '创建分支成功',
        });
        showDialog.value = false;
        getBranchedData();
        emits('freshData');
      }
    })
    .catch((err) => {
      // 跳转到项目管理绑定华为云项目
      if (err === 'hw project is null') {
        app.setUpdateProjectStatus(true);
        router.push({
          name: 'project',
        });
      }
    });
};

const showCreateBranchDialog = ref(false);
const branchOperateType = ref('create'); // 新建分支、删除分支
const createBranchFormRef = ref(null);
const createBranchForm = ref({
  branchName: '',
  branchPoint: '',
  branchReviewer: '',
  isCodecheck: '0',
  aniPoisoningCheck: '0',
  isProtect: '0',
  baseType: 'branch',
  branchNewDTOList: [],
  isPlatformDelete: '0',
});
const checkBranchNameApi = async (branchName) => {
  const params = {
    branchName,
    projectName: app.projectInfo?.projectName,
    repoId: props.repo.repoId,
    repoName: props.repo.repoName,
    platform: props.repo.platform,
    platformOwner: props.repo.platformOwner,
  };
  try {
    const { code, data, msg } = await checkBranchNameAxios(
      {
        data: params,
      },
      {
        disabledLoading: true,
        enabledErrorMsg: false,
      },
    );
    if (code === 200) {
      return {
        valid: data === 'SUCCESS',
        message: msg || '',
      };
    } else {
      // 业务异常当作校验失败
      return {
        valid: false,
        message: '后台检验异常',
      };
    }
  } catch (error) {
    return {
      valid: false,
      message: '后台检验异常',
    };
  }
};
const _doValidateBranchName = async (value, callback) => {
  // 如果不是“创建”模式，就直接通过，不调接口
  if (!isCreateType.value) {
    callback();
    return;
  }

  // 空值交给 required 规则处理，这里直接通过
  if (!value) {
    callback();
    return;
  }
  try {
    const res = await checkBranchNameApi(value);
    if (!res.valid) {
      callback(new Error(res.message || '分支名不合规'));
    } else {
      callback();
    }
  } catch (e) {
    callback(new Error(e.message));
  }
};
const debouncedValidateBranchName = _.debounce((value, callback) => {
  _doValidateBranchName(value, callback);
}, 300);
const validateBranchName = (rule, value, callback) => {
  debouncedValidateBranchName(value, callback);
};

const createBranchFormRules = ref({
  branchName: [
    { required: true, message: '请输入分支名', trigger: 'change' },
    { validator: validateBranchName, trigger: 'change' },
  ],
  branchReviewer: [
    { required: true, message: '请选择审核人', trigger: 'change' },
  ],
  branchPoint: [
    { required: true, message: '请选择分支起点', trigger: 'change' },
  ],
});
const branchReviewerList = ref([]);
const relatedReposTableData = ref([]);

const isCreateType = computed(() => branchOperateType.value === 'create');

const relatedReposCreatColumn = computed(() => {
  if (branchOperateType.value === 'create') {
    return [
      {
        label: '代码仓',
        prop: 'repoName',
        width: '180px',
      },
      {
        label: '基于',
        prop: 'baseName',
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
const getRepoBranchPoint = (queryString, cb) => {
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
    row.branchOptions = res.data || [];
  });
};

// 获取关联的代码仓
const getRelatedReposTableData = () => {
  queryRepo(
    {
      data: {
        projectId: app.projectInfo?.projectId,
        pageNum: 1,
        pageSize: 1, // 后端判断为1时返回所有数据
        branchCount: true,
        platform: '',
        repoId: '',
      },
    },
    {
      enabledAuth: active.value,
    },
  ).then((res) => {
    relatedReposTableData.value =
      res?.data?.list?.filter(
        (item) =>
          item.repoId !== props.repo.repoId &&
          item.platform === props.repo.platform,
      ) || [];
  });
};

const handleOperateBranch = (type) => {
  // branchOperateType.value = type;
  // showCreateBranchDialog.value = true;
  // getRepoBranchReviewer();
  // getRelatedReposTableData();
};
const syncRepoLoading = ref(false);
const syncReposBranchClick = () => {
  syncRepoLoading.value = true;
  syncRepoBranch({
    data: {
      repoId: props.repo.repoId,
    },
  })
    .then((res) => {
      if (res.code !== 200) {
        ElMessage.error(res.msg || '未知错误');
      } else {
        ElMessage.success('同步成功！');
        getBranchedData();
        emits('freshData');
      }
    })
    .catch((err) => {})
    .finally(() => {
      syncRepoLoading.value = false;
    });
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

  createBranchForm.value.branchNewDTOList = val;
};

const handleBaseTypeChange = (val) => {
  createBranchForm.value.baseType = val;

  relatedReposTableData.value.forEach((row) => {
    row.baseValue = '';
  });
};

const branchNewDTOList = computed(() => {
  return createBranchForm.value.branchNewDTOList.map((item) => {
    return {
      repoId: item.repoId,
      branchRef: item.baseValue,
    };
  });
});

const confirmCreateBranch = () => {
  if (!createBranchFormRef.value) return;
  createBranchFormRef.value.validate((valid, fields) => {
    if (valid) {
      let data = {
        repoId: props.repo.repoId,
        branchName: createBranchForm.value.branchName,
        branchRef: createBranchForm.value.branchPoint,
        reviewerId: createBranchForm.value.branchReviewer,
        isCodecheck: createBranchForm.value.isCodecheck,
        aniPoisoningCheck: createBranchForm.value.aniPoisoningCheck,
        branchNewDTOList: branchNewDTOList.value,
        isProtect: createBranchForm.value.isProtect,
        operationType: '0', // 新建分支
      };
      addRepoNewBranchAxios({
        data: data,
      }).then((res) => {
        ElMessage({
          type: 'success',
          message: '申请成功，请等待审核...',
        });
        closeBranchOperateDialog();
      });
    }
  });
};

const confirmDeleteBranch = () => {
  if (!createBranchFormRef.value) return;
  createBranchFormRef.value.validate((valid, fields) => {
    if (valid) {
      if (createBranchForm.value.isPlatformDelete === '1') {
        deletePlatfromRepoBranchAxios({
          data: {
            repoId: props.repo.repoId,
            branchName: createBranchForm.value.branchName,
            branchId: createBranchForm.value.branchId,
            reviewerId: createBranchForm.value.branchReviewer,
            isCodecheck: createBranchForm.value.isCodecheck,
            aniPoisoningCheck: createBranchForm.value.aniPoisoningCheck,
            branchNewDTOList: branchNewDTOList.value,
            operationType: '1', // 删除分支
          },
        }).then((res) => {
          ElMessage({
            type: 'success',
            message: '申请成功，请等待审核...',
          });
          closeBranchOperateDialog();
        });
      } else {
        deleteRepoBranch({
          params: {
            id: createBranchForm.value.branchId,
          },
        }).then(() => {
          ElMessage({
            type: 'success',
            message: '删除成功',
          });
          currentPage.value = 1;
          getBranchedData();
          closeBranchOperateDialog();
          emits('freshData');
        });
      }
    }
  });
};

const closeBranchOperateDialog = () => {
  showCreateBranchDialog.value = false;
  createBranchFormRef.value?.resetFields();
};

const activeName = ref('branch');

const tabList = ref([
  { label: '分支管理', props: 'branch' },
  { label: 'Tag管理', props: 'tag' },
]);

onMounted(() => {
  getBranchedData();
});
</script>

<style lang="less" scoped>
@import '#/assets/css/shared/designed/designed_tab.less';

.branch-header {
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

.custom-table-header {
  display: flex;
  align-items: center;
}

.create-branch-btn {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.reviewer-tip {
  position: absolute;
  right: -20px;
  color: #999;
}

.to-update {
  color: #5e7ce0;
  &:hover {
    cursor: pointer;
    text-decoration: underline;
  }
}

.el-table.branch-manage-table {
  --el-table-border: 1px solid #dbdbdb;
  --el-table-border-color: #dbdbdb;
  --el-table-text-color: #000;
}

.el-pagination.branch-manage-pager {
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

.el-button.branch-manage-table-op-btn {
  --el-button-text-color: #000;
  --el-button-hover-link-text-color: #000;
  --el-button-hover-bg-color: transparent;
  --el-button-hover-border-color: transparent;
  --el-button-active-bg-color: transparent;
  --el-button-active-border-color: transparent;
  padding: 0;
}
</style>
