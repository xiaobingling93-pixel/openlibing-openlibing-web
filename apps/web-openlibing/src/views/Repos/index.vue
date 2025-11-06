<template>
  <div class="backend-main">
    <div v-if="!showUserManage" class="repo-container">
      <div v-if="showEmpty">
        <el-empty description="仅支持展示项目下的代码仓"></el-empty>
      </div>
      <div v-else>
        <div class="top">
          <el-button
            v-uem-record="{ operationModule: 'gitcode角色映射' }"
            v-if="canHandle('repo_manage:add')"
            type="primary"
            @click="openRoleMappingDialog"
          >
            gitcode角色映射
            <el-tooltip effect="light" trigger="hover" placement="top">
              <template #content>
                用于同步gitcode平台仓库成员。gitcode平台角色与openLiBing平台角色的映射关系，用于功能鉴权
              </template>
              <el-icon style="margin-left: 5px"><question-filled /></el-icon>
            </el-tooltip>
          </el-button>
          <el-button
            v-uem-record="{ operationModule: '录入仓库' }"
            v-if="canHandle('repo_manage:add')"
            type="primary"
            @click="openDialog('add', {})"
            :icon="Plus"
          >
            录入仓库
          </el-button>
          <el-button
            v-uem-record="{ operationModule: '新建仓库' }"
            v-if="canHandle('repo_manage:add')"
            type="primary"
            @click="openDialog('create', {})"
            :icon="Plus"
          >
            新建仓库
          </el-button>
          <el-form ref="topFormRef" :model="topFormData" inline>
            <el-form-item label="代码托管平台" prop="platform">
              <el-select
                size="default"
                v-model="topFormData.platform"
                clearable
                style="width: 240px"
                @change="handleSearchRepo"
              >
                <el-option value="gitee" label="gitee"></el-option>
                <el-option value="gitcode" label="gitcode"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="仓库名称" prop="repoId">
              <el-select
                v-model="topFormData.repoId"
                filterable
                placeholder="请选择仓库"
                clearable
                remote
                :remote-method="getRepoOptions"
                style="width: 240px"
                @change="handleSearchRepo"
              >
                <el-option
                  v-for="item in repoNameOptions"
                  :key="item.repoId"
                  :label="item.repoName"
                  :value="item.repoId"
                />
              </el-select>
            </el-form-item>
          </el-form>
        </div>
        <el-table
          class="repo-manage-table"
          :data="tableData"
          :header-cell-style="{
            background: '#f4f6fa',
            height: '40px',
            borderBottom: '1px solid #f0f0f0',
            fontSize: '12px',
            lineHeight: '20px',
          }"
          :row-style="{ height: '40px' }"
          max-height="calc(100vh - 280px)"
          :show-overflow-tooltip="true"
        >
          <template #empty>
            <Empty />
          </template>
          <el-table-column label="仓库名称" min-width="180px" fixed="left">
            <template #default="props">
              <a
                @click="goToNotice(props.row)"
                target="_blank"
                style="cursor: pointer"
                >{{ props.row.repoName }}</a
              >
            </template>
          </el-table-column>
          <el-table-column
            label="仓库责任人"
            prop="repoOwner"
            width="140px"
          ></el-table-column>
          <el-table-column
            label="分支数量"
            prop="branchCount"
            width="80px"
          ></el-table-column>
          <el-table-column
            label="代码托管平台"
            prop="platform"
            width="100px"
          ></el-table-column>
          <el-table-column label="接管PR管理" prop="assumePr" width="100px">
            <template #default="scope">
              <span>{{ scope.row.assumePr === '1' ? '是' : '否' }}</span>
              <el-tooltip
                v-if="scope.row.assumePr === '1'"
                effect="light"
                show-after="200"
                placement="top"
                :disabled="scope.row.webhookStatus === '1'"
              >
                <template #content>
                  <div v-if="scope.row.webhookStatus !== '2'">
                    <span v-if="scope.row.webhookMessage" class="mr-10">{{
                      scope.row.webhookMessage
                    }}</span>
                    <el-button
                      type="primary"
                      link
                      @click="setWebhook(scope.row)"
                      >重新配置</el-button
                    >
                  </div>
                  <el-button v-else type="primary" link @click="getRepos"
                    >刷新配置结果</el-button
                  >
                </template>
                ({{ webhookMap[scope.row.webhookStatus] || '未配置' }})
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column
            label="禁止合并自己的PR"
            prop="disallowSelfMerge"
            width="100px"
          >
            <template #default="scope">
              <span>{{
                scope.row.assumePr === '1'
                  ? scope.row.disallowSelfMerge === 1
                    ? '是'
                    : '否'
                  : '--'
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="评审问题全部解决才能合并"
            prop="disallowUnresolvedDiscussionsMerge"
            width="100px"
          >
            <template #default="scope">
              <span>{{
                scope.row.assumePr === '1'
                  ? scope.row.disallowUnresolvedDiscussionsMerge === 1
                    ? '是'
                    : '否'
                  : '--'
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="自动触发门禁流水线"
            prop="autoTrigger"
            width="100px"
          >
            <template #default="scope">
              <span>{{ scope.row.autoTrigger === '1' ? '是' : '否' }}</span>
              <el-tooltip
                v-if="scope.row.autoTrigger === '1'"
                effect="light"
                show-after="200"
                placement="top"
                :disabled="scope.row.webhookStatus === '1'"
              >
                <template #content>
                  <div v-if="scope.row.webhookStatus !== '2'">
                    <span v-if="scope.row.webhookMessage" class="mr-10">{{
                      scope.row.webhookMessage
                    }}</span>
                    <el-button
                      type="primary"
                      link
                      @click="setWebhook(scope.row)"
                      >重新配置</el-button
                    >
                  </div>
                  <el-button v-else type="primary" link @click="getRepos"
                    >刷新配置结果</el-button
                  >
                </template>
                ({{ webhookMap[scope.row.webhookStatus] || '未配置' }})
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column
            label="用途"
            prop="purpose"
            width="120px"
          ></el-table-column>
          <el-table-column label="可见性" prop="visibility" width="100px">
            <template #default="scope">{{
              visibilityMap[scope.row.visibility]
            }}</template>
          </el-table-column>
          <el-table-column
            label="语言"
            prop="repoLanguage"
            min-width="120px"
          ></el-table-column>
          <el-table-column
            label="创建时间"
            prop="createTime"
            width="170px"
          ></el-table-column>
          <el-table-column
            label="创建人"
            prop="createBy"
            width="140px"
          ></el-table-column>
          <el-table-column label="更新时间" prop="modifyTime" width="170px">
            <template #default="scope">{{
              scope.row.modifyTime || '--'
            }}</template>
          </el-table-column>
          <el-table-column label="更新人" prop="updateBy" width="140px">
            <template #default="scope">{{
              scope.row.updateBy || '--'
            }}</template>
          </el-table-column>
          <el-table-column label="操作" width="140px" fixed="right">
            <template #default="scope">
              <el-tooltip
                :hide-after="0"
                class="box-item"
                effect="dark"
                content="编辑代码仓"
                placement="top"
              >
                <el-button
                  class="repo-manage-table-op-btn"
                  :disabled="!canHandle('repo_manage:update')"
                  v-uem-record="{ operationModule: '编辑代码仓' }"
                  @click="openDialog('edit', scope.row)"
                  :icon="Edit"
                  link
                />
              </el-tooltip>
              <el-tooltip
                :hide-after="0"
                class="box-item"
                effect="dark"
                content="删除代码仓"
                placement="top"
              >
                <el-button
                  class="repo-manage-table-op-btn"
                  v-uem-record="{ operationModule: '删除代码仓' }"
                  @click="handleDeleteRepo(scope.row)"
                  :icon="Delete"
                  link
                />
              </el-tooltip>
              <el-tooltip
                :hide-after="0"
                class="box-item"
                effect="dark"
                content="仓库成员管理"
                placement="top"
              >
                <el-button
                  class="repo-manage-table-op-btn"
                  v-uem-record="{ operationModule: '仓库成员管理' }"
                  :disabled="!canHandle('repo_user_manage')"
                  link
                  @click="handleShowUserManage(scope.row)"
                >
                  <img
                    src="@/assets/images/home/userManagement.png"
                    class="user-manage-img"
                  />
                </el-button>
              </el-tooltip>
              <el-tooltip
                :hide-after="0"
                class="box-item"
                effect="dark"
                content="仓库分支管理"
                placement="top"
              >
                <el-button
                  class="repo-manage-table-op-btn"
                  v-uem-record="{ operationModule: '仓库分支管理' }"
                  @click="goBranch(scope.row)"
                  :icon="Share"
                  link
                />
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
          class="repo-manage-pager"
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 40, 50]"
          :size="size"
          layout="sizes,total,prev,pager,next"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
        <!-- 新增、录入、编辑仓库 -->
        <el-dialog
          v-if="showDialog"
          :title="title"
          v-model="showDialog"
          destroy-on-close
          :before-close="resetFormData"
          width="50%"
        >
          <el-form
            :model="formData"
            ref="formRef"
            label-width="auto"
            :rules="rules"
            class="repo-dialog"
            label-position="left"
          >
            <div class="repo-dialog-left">
              <el-form-item label="仓库名称" prop="repoName">
                <el-input
                  v-if="!isUBMC || operateType == 'edit'"
                  :disabled="operateType == 'edit'"
                  v-model="formData.repoName"
                />
                <el-autocomplete
                  v-else
                  v-model="formData.repoName"
                  clearable
                  placeholder="请选择"
                  :fetch-suggestions="goSearch"
                >
                </el-autocomplete>
              </el-form-item>
              <el-form-item
                v-if="operateType !== 'create'"
                label="仓库链接"
                prop="repoUrl"
              >
                <el-input
                  :disabled="operateType == 'edit'"
                  v-model="formData.repoUrl"
                />
              </el-form-item>
              <el-form-item
                v-if="operateType !== 'create'"
                label="仓库责任人"
                prop="repoOwner"
              >
                <el-input v-model="formData.repoOwner" />
              </el-form-item>
              <el-form-item label="代码托管平台" prop="platform">
                <el-select
                  v-model="formData.platform"
                  :disabled="operateType === 'edit'"
                  @change="changePlatform"
                >
                  <el-option label="gitcode" value="gitcode"></el-option>
                  <el-option label="gitee" value="gitee"></el-option>
                </el-select>
              </el-form-item>
              <el-form-item
                v-if="operateType === 'create'"
                label="审核人"
                prop="reviewerId"
              >
                <el-select v-model="formData.reviewerId">
                  <el-option
                    v-for="item in reviewerList"
                    :key="item.userId"
                    :label="item.accountName || item.userName"
                    :value="item.userId"
                  ></el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="接管PR管理" prop="assumePr">
                <el-radio-group v-model="formData.assumePr">
                  <el-radio value="1">是</el-radio>
                  <el-radio value="0">否</el-radio>
                </el-radio-group>
                <el-tooltip
                  popper-class="webhook-tooltip"
                  effect="light"
                  trigger="hover"
                  placement="right"
                >
                  <template #content>
                    选择接管PR管理需将AtlasAccount(gitee)/openLiBingCI(gitcode)账号添加为代码仓管理员，<br />系统将自动配置相关webhook
                  </template>
                  <el-icon class="ml-20">
                    <question-filled />
                  </el-icon>
                </el-tooltip>
              </el-form-item>
              <el-form-item
                v-if="formData.assumePr === '1'"
                label="禁止合并自己的PR"
                prop="disallowSelfMerge"
              >
                <el-radio-group v-model="formData.disallowSelfMerge">
                  <el-radio :value="1">是</el-radio>
                  <el-radio :value="0">否</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item
                v-if="
                  formData.assumePr === '1' && formData.platform === 'gitcode'
                "
                label="评审问题全部解决才能合并"
                prop="disallowUnresolvedDiscussionsMerge"
              >
                <el-radio-group
                  v-model="formData.disallowUnresolvedDiscussionsMerge"
                >
                  <el-radio :value="1">是</el-radio>
                  <el-radio :value="0">否</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item label="自动触发门禁流水线" prop="autoTrigger">
                <el-radio-group v-model="formData.autoTrigger">
                  <el-radio value="1">是</el-radio>
                  <el-radio value="0">否</el-radio>
                </el-radio-group>
                <el-tooltip
                  popper-class="webhook-tooltip"
                  effect="light"
                  trigger="hover"
                  placement="right"
                >
                  <template #content>
                    提交PR和更新代码时自动触发蓝区门禁流水线</template
                  >
                  <el-icon class="ml-20">
                    <question-filled />
                  </el-icon>
                </el-tooltip>
              </el-form-item>
              <el-form-item label="是否同步仓库成员" prop="syncRepoUser">
                <el-radio-group v-model="formData.syncRepoUser">
                  <el-radio value="1">是</el-radio>
                  <el-radio value="0">否</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item label="用途" prop="purpose">
                <el-select v-model="formData.purpose">
                  <el-option
                    v-for="item in purposeList"
                    :key="item"
                    :label="item"
                    :value="item"
                  ></el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="可见性" prop="visibility">
                <el-select v-model="formData.visibility">
                  <el-option label="私有" value="private"></el-option>
                  <el-option
                    label="内部开源"
                    value="internal_source"
                  ></el-option>
                  <el-option label="外部开源" value="public"></el-option>
                </el-select>
              </el-form-item>
            </div>
            <div class="repo-dialog-right">
              <el-form-item label="语言" prop="repoLanguage">
                <el-select
                  multiple
                  v-model="formData.repoLanguage"
                  @visible-change="changeLanguage"
                  @remove-tag="changeLanguage(false)"
                >
                  <el-option
                    v-for="item in languageList"
                    :key="item"
                    :labal="item"
                    :value="item"
                  ></el-option>
                </el-select>
              </el-form-item>
              <div>
                <div>
                  <span>仓库规则集配置</span>
                  <span
                    v-if="operateTypeRow.codecheckParentTaskId"
                    class="dis-rule"
                  >
                    当前仓库codeCheck存在使用中的规则集，请前往<a
                      @click="goInspection"
                      >检测中心</a
                    >进行规则集变更
                  </span>
                </div>
                <el-table
                  class="repo-ruleset"
                  max-height="350px"
                  border
                  :data="operateTypeRow.languageTableData"
                >
                  <el-table-column label="语言" prop="language">
                    <template #default="{ row }">
                      <span>{{ formatLanguage(row.language) }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column label="codeCheck规则集">
                    <template #default="{ row }">
                      <el-select
                        v-model="row.selectedCodeCheckRulesetId"
                        clearable
                        :disabled="!!operateTypeRow?.codecheckParentTaskId"
                        @change="(val) => selectRule(row, val, 'codeCheck')"
                        @clear="(val) => selectRule(row, val, 'anti')"
                      >
                        <el-option
                          v-for="item in row.codeCheckRulesetList"
                          :key="item.templateId"
                          :label="item.templateName"
                          :value="item.templateId"
                        ></el-option>
                      </el-select>
                    </template>
                  </el-table-column>
                  <el-table-column label="防投毒规则集">
                    <template #default="{ row }">
                      <el-select
                        v-model="row.selectedAntiRulesetId"
                        clearable
                        @change="(val) => selectRule(row, val, 'anti')"
                        @clear="(val) => selectRule(row, val, 'anti')"
                      >
                        <el-option
                          v-for="item in row.antiRulesetList"
                          :key="item.id"
                          :label="item.templateName"
                          :value="item.id"
                        ></el-option>
                      </el-select>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </el-form>
          <div class="footer-btns form-btns">
            <el-button
              v-uem-record="{ operationModule: '编辑代码仓' }"
              type="primary"
              @click="submit"
              >确定</el-button
            >
            <el-button @click="cancle">取消</el-button>
          </div>
        </el-dialog>
        <el-dialog
          title="代码仓删除"
          v-model="showDeleteRepoDialog"
          align-center
          width="450px"
          destroy-on-close
        >
          <el-form
            ref="deleteRepoFormRef"
            :model="deleteRepoFormData"
            :rules="deleteRepoFormRules"
            label-width="auto"
          >
            <el-form-item label="仓库名" prop="repoName">
              <el-input
                v-model="deleteRepoFormData.repoName"
                style="width: 240px"
                disabled
              />
            </el-form-item>
            <el-form-item label="删除代码平台仓库" prop="isPlatformDelete">
              <el-radio-group v-model="deleteRepoFormData.isPlatformDelete">
                <el-radio :value="1" size="large">是</el-radio>
                <el-radio :value="0" size="large">否</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item
              v-if="deleteRepoFormData.isPlatformDelete === 1"
              label="审核人"
              prop="reviewerId"
            >
              <el-select
                v-model="deleteRepoFormData.reviewerId"
                style="width: 240px"
              >
                <el-option
                  v-for="item in reviewerList"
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
          </el-form>
          <div class="delete-repo-btn">
            <el-button
              v-uem-record="{ operationModule: '删除仓库' }"
              type="primary"
              @click="confirmDeleteRepo"
              >确定</el-button
            >
            <el-button @click="cancelDeleteRepo">取消</el-button>
          </div>
        </el-dialog>
        <roleMappingDialog
          v-if="showRoleMappingDialog"
          v-model="showRoleMappingDialog"
        ></roleMappingDialog>
      </div>
    </div>
    <div
      v-else-if="showBranch"
      style="background-color: #fff; width: 100%; height: 100%; padding: 20px"
    >
      <div class="flex-center back-icon pointer">
        <el-icon
          @click="branchBack"
          size="20"
          style="margin-right: 5px; cursor: pointer"
        >
          <Back />
        </el-icon>
        <span @click="branchBack" style="cursor: pointer"> 返回 </span>
      </div>
      <branches
        @freshData="getRepos"
        :repo="branchData"
        @toUpdate="toUpdate"
      ></branches>
    </div>
    <repoUserManage
      v-else
      :currentRepo="currentRepo"
      @returnRepo="returnRepo"
    ></repoUserManage>
  </div>
</template>

<script setup lang="ts">
import {
  Back,
  Delete,
  Edit,
  Plus,
  QuestionFilled,
  Share,
} from '@element-plus/icons-vue';
import { reactive, ref, watch, getCurrentInstance } from 'vue';
import branches from './branches.vue';
import { useAppStore } from '@/stores/app';
import repoUserManage from './repoUserManage';
import Empty from '@/components/Empty.vue';
import {
  addRepo,
  createNewRepoAxios,
  deletePlatformRepoAxios,
  deleteProjectRepo,
  getCheckOpenUBMC,
  getOpenUBMCResources,
  getProjectAntiRuleset,
  getProjectCodeCheckRuleset,
  getRepoLanguageAxios,
  getRepoRulesetAxios,
  getRepoSelectApi,
  queryRepo,
  queryRepoReviewerAxios,
  setRepoWebhook,
  updateRepo,
} from '@/api/api';
import { ElMessage } from 'element-plus';
import { useRouter } from 'vue-router';
import {
  isExternalLink,
  isTrustDomain,
  safeOpen,
  validateSafeUrl,
} from '@/utils/until';
import useRouterActive from '@/hooks/routerActive.js';
import roleMappingDialog from './roleMappingDialog.vue';
import { formatLanguage } from '@/majun/src/utils/common';

const useApp = useAppStore();
const active = useRouterActive();
const { appContext } = getCurrentInstance();

const purposeList = [
  '工程&配置文件',
  '文档',
  '构建',
  '测试',
  '自研工具（不参与构建）',
  '自研工具（参与构建）',
  '自研源码',
  '运维部署',
  '预研&技术',
];

const webhookMap = {
  '2': '配置中',
  '1': '配置成功',
  '0': '配置失败',
};

const visibilityMap = {
  private: '私有',
  internal_source: '内部开源',
  public: '外部开源',
};
const languageList = ref([]);

const router = useRouter();
const total = ref(0);
const formRef = ref();
const project = ref(useApp.projectInfo);
const showEmpty = ref(false);
const showBranch = ref(false);
const branchData = ref({});
const currentPage = ref(1);
const pageSize = ref(10);
const size = ref(1);

const topFormRef = ref(null);
const topFormData = ref({
  platform: '',
  repoId: '',
});

watch(
  () => useApp.projectInfo,
  (newValue) => {
    project.value = useApp.projectInfo;
    if (project.value.projectId) {
      topFormData.value.repoId = '';
      getRepos();
      getRuleSetList();
      showEmpty.value = false;
    } else {
      showEmpty.value = true;
    }
  },
  {
    immediate: true,
  },
);

const validateUrl = (rule: any, value: any, callback: any) => {
  const result = validateSafeUrl(value);
  if (!value) {
    callback(new Error('仓库链接不可为空！'));
  } else if (!result.validate) {
    callback(new Error(result.message));
  } else {
    callback();
  }
};

const rules = reactive({
  reviewerId: [
    { required: true, message: '审核人不可为空', trigger: 'change' },
  ],
  repoName: [{ required: true, message: '仓库名称不可为空', trigger: 'blur' }],
  repoUrl: [
    { required: true, message: '仓库链接不可为空', trigger: 'blur' },
    { validator: validateUrl, trigger: 'blur' },
  ],
  repoOwner: [
    { required: true, message: '仓库责任人不可为空', trigger: 'blur' },
  ],
  platform: [
    { required: true, message: '代码托管平台不可为空', trigger: 'change' },
  ],
  purpose: [{ required: true, message: '用途不可为空', trigger: 'change' }],
  visibility: [
    { required: true, message: '可见性不可为空', trigger: 'change' },
  ],
  repoLanguage: [
    { required: true, message: '语言不可为空', trigger: 'change' },
  ],
});

function toUpdate(repo) {
  branchBack();
  openDialog('edit', repo);
}

function branchBack() {
  showUserManage.value = false;
  showBranch.value = false;
}

function goBranch(row) {
  branchData.value = row;
  showUserManage.value = true;
  showBranch.value = true;
}

function getRepos() {
  // 获取产品线数据
  queryRepo(
    {
      data: {
        projectId: project.value?.projectId,
        pageNum: currentPage.value,
        pageSize: pageSize.value,
        branchCount: true,
        platform: topFormData.value.platform || '',
        repoId: topFormData.value.repoId || '',
      },
    },
    {
      enabledAuth: active.value,
    },
  )
    .then((res) => {
      tableData.value = res.data.list;
      total.value = res.data.total;
    })
    .catch(() => {
      tableData.value = [];
      total.value = 0;
    });
}
let title = ref('新增代码仓');
const formData = reactive({
  reviewerId: '',
  repoName: '',
  repoUrl: '',
  repoOwner: '',
  platform: '',
  purpose: '',
  visibility: '',
  repoLanguage: [],
  syncRepoUser: '0',
  assumePr: '0',
  disallowSelfMerge: 1,
  disallowUnresolvedDiscussionsMerge: 0,
  autoTrigger: '0',
});
const tableData = ref([]);
const showDialog = ref(false);
const operateType = ref('add');
const operateTypeRow = ref({});
const isUBMC = ref(false);
const openDialog = (type: string, row: any) => {
  try {
    getCheckOpenUBMC({ params: { projectId: project.value?.projectId } }).then(
      (res) => {
        if (res.code === 200) {
          isUBMC.value = res.data;
        } else {
          ElMessage.error('校验是否UBMC项目失败');
          isUBMC.value = false;
        }
      },
    );
  } catch (e) {
    ElMessage.error('校验是否UBMC项目失败');
    isUBMC.value = false;
  }

  getRepoLanguageAxios().then((res) => {
    if (res.code === 200) {
      languageList.value = res.data;
    }
  });

  operateType.value = type;
  operateTypeRow.value = row;

  if (type == 'edit') {
    title.value = '编辑代码仓';
    Object.assign(formData, row);
    formData.repoLanguage = formData.repoLanguage.split(',');
    formData.disallowSelfMerge = formData?.disallowSelfMerge
      ? formData?.disallowSelfMerge
      : 0;
    formData.disallowUnresolvedDiscussionsMerge =
      formData?.disallowUnresolvedDiscussionsMerge || 0;
    formData.autoTrigger = formData?.autoTrigger || '0';
    formData.syncRepoUser = formData?.syncRepoUser || '0'; // 防止为null
  } else {
    if (type === 'create') {
      title.value = '新建代码仓';
    } else if (type === 'add') {
      title.value = '录入代码仓';
    }
    Object.assign(formData, {
      reviewerId: '',
      repoName: '',
      repoUrl: '',
      repoOwner: '',
      platform: '',
      purpose: '',
      visibility: '',
      repoLanguage: [],
      syncRepoUser: '0',
      assumePr: '0',
      disallowSelfMerge: 1,
      disallowUnresolvedDiscussionsMerge: 0,
      autoTrigger: '0',
      languageTableData: [],
    });
  }
  if (type == 'edit') {
    getRepoRuleset(row);
  }
  showDialog.value = true;
};

const changePlatform = () => {
  formData.disallowUnresolvedDiscussionsMerge = 0;
  formData.reviewerId = '';
  getReviewer(formData.platform);
};

const submit = () => {
  if (!formRef.value) {
    return;
  }

  const checkRepoRule = checkRepoRuleset();
  formRef.value.validate((valid: boolean) => {
    if (valid) {
      if (!checkRepoRule) {
        return;
      }
      const repoLanguageRuleset = getRepoRulesetSub();
      if (operateType.value == 'edit') {
        updateRepo({
          data: {
            ...formData,
            ...repoLanguageRuleset,
            repoLanguage: formData.repoLanguage?.join(','),
            projectId: project.value?.projectId,
          },
        }).then((res) => {
          showDialog.value = false;
          getRepos();
        });
      } else if (operateType.value == 'add') {
        addRepo({
          data: {
            ...formData,
            ...repoLanguageRuleset,
            repoLanguage: formData.repoLanguage?.join(','),
            projectId: project.value?.projectId,
          },
        }).then((res) => {
          showDialog.value = false;
          resetFormData();
          getRepos();
        });
      } else if (operateType.value == 'create') {
        createNewRepoAxios({
          data: {
            ...formData,
            repoLanguage: formData.repoLanguage?.join(','),
            projectId: project.value?.projectId,
          },
        }).then(() => {
          ElMessage({
            type: 'success',
            message: '申请成功，请等待审批结果',
          });
          resetFormData();
        });
      }
    }
  });
};
const resetFormData = () => {
  if (formRef.value) {
    formRef.value.resetFields();
  }
  showDialog.value = false;
};
const cancle = () => {
  resetFormData();
  showDialog.value = false;
};

const handleSizeChange = (val: number) => {
  currentPage.value = 1;
  pageSize.value = val;
  getRepos();
};

const handleCurrentChange = (val: number) => {
  currentPage.value = val;
  getRepos();
};

const showDeleteRepoDialog = ref(false);
const deleteRepoFormRef = ref(null);
const deleteRepoFormData = ref({
  repoName: '',
  isPlatformDelete: 0,
  reviewerId: '',
});
const deleteRepoFormRules = ref({
  reviewerId: [{ required: true, message: '请选择审核人', trigger: 'change' }],
});
const reviewerList = ref([]);
const selectedRepoData = ref({});

// 获取仓库审核人
const getReviewer = (platform) => {
  queryRepoReviewerAxios({
    data: {
      projectId: project.value?.projectId,
      platform: platform,
    },
  }).then((res) => {
    reviewerList.value = res?.data || [];
  });
};

const handleDeleteRepo = (rowData) => {
  selectedRepoData.value = rowData;
  deleteRepoFormData.value.repoName = rowData.repoName;
  showDeleteRepoDialog.value = true;
  getReviewer(rowData.platform);
};

const confirmDeleteRepo = () => {
  if (!deleteRepoFormRef.value) return;
  deleteRepoFormRef.value.validate((valid, fields) => {
    if (valid) {
      if (deleteRepoFormData.value.isPlatformDelete === 0) {
        deleteProjectRepo({
          params: {
            id: selectedRepoData.value.repoId,
          },
        }).then(() => {
          ElMessage({
            type: 'success',
            message: '删除成功',
          });
          currentPage.value = 1;
          getRepos();
          cancelDeleteRepo();
        });
      } else {
        deletePlatformRepoAxios({
          data: {
            repoId: selectedRepoData.value.repoId,
            reviewerId: deleteRepoFormData.value.reviewerId,
          },
        }).then(() => {
          ElMessage({
            type: 'success',
            message: '申请成功，请等待审批结果',
          });
          cancelDeleteRepo();
        });
      }
    }
  });
};

const cancelDeleteRepo = () => {
  deleteRepoFormRef.value?.resetFields();
  showDeleteRepoDialog.value = false;
};

const showUserManage = ref(false);
const currentRepo = ref({});

const handleShowUserManage = (row) => {
  showUserManage.value = true;
  currentRepo.value = row;
};

const returnRepo = () => {
  showUserManage.value = false;
};

const goSearch = async (query: string, cb: any) => {
  const res = await getOpenUBMCResources({
    params: {
      reousrce: query,
      pageNum: 1,
      pageSize: 10,
    },
  });
  let results: any[] = [];
  if (res?.data?.list) {
    results = res.data.list.map((item: any) => {
      return {
        value: item,
        label: item,
      };
    });
    cb(results);
  }
};

const goToNotice = (row: any) => {
  const url = row.repoUrl;
  const resultUrl = router.resolve({
    path: '/jumpIntermediate',
    query: {
      url: encodeURIComponent(url),
    },
  });
  if (!isExternalLink(url)) {
    isTrustDomain(url) ? safeOpen(url) : safeOpen(resultUrl.href);
  } else {
    safeOpen(url);
  }
};

const repoNameOptions = ref([]);

const getRepoOptions = (queryString) => {
  getRepoSelectApi({
    data: {
      projectId: project.value?.projectId,
      repoName: queryString,
      platform: topFormData.value.platform || '',
      pageSize: 200,
      pageNum: 1,
    },
  }).then((res) => {
    if (res.code === 200) {
      repoNameOptions.value = res?.data?.data || [];
    }
  });
};

const handleSearchRepo = () => {
  currentPage.value = 1;
  getRepos();
};

async function setWebhook(repoData) {
  const res = await setRepoWebhook({
    params: {
      repoId: repoData.repoId,
    },
  });
  if (res.code === 200) {
    ElMessage.success('重新配置webhook成功');
  }
  getRepos();
}

const showRoleMappingDialog = ref(false);

const openRoleMappingDialog = () => {
  showRoleMappingDialog.value = true;
};

const codeCheckRulesetList = ref([]);
const antiRulesetList = ref([]);

async function getRuleSetList() {
  if (
    !appContext.config.globalProperties.canHandle('repo_manage:update') &&
    !appContext.config.globalProperties.canHandle('repo_manage:add')
  ) {
    return;
  }
  const param = {
    projectId: useApp.projectInfo.projectId,
  };
  const res = await Promise.all([
    getProjectCodeCheckRuleset({ params: { ...param } }),
    getProjectAntiRuleset({ params: { ...param } }),
  ]);
  codeCheckRulesetList.value = res[0]?.data || [];
  antiRulesetList.value = res[1]?.data || [];
}

function changeLanguage(val) {
  if (operateTypeRow.value.codecheckParentTaskId) {
    return;
  }
  if (!val) {
    initLanguageTableData(operateTypeRow.value);
  }
}

function getRepoRuleset(repo) {
  repo.languageTableData = [];
  getRepoRulesetAxios({
    params: {
      repoId: repo.repoId,
    },
  })
    .then((res) => {
      if (res.code === 200) {
        res?.data?.codecheck?.forEach((item) => {
          repo.languageTableData.push({
            language: item.language,
            selectedCodeCheckRulesetId: item.ruleSetId,
            selectedCodeCheckRulesetName: item.templateName,
            codeCheckRulesetList: [],
            selectedAntiRulesetId: '',
            selectedAntiRulesetName: '',
            antiRulesetList: [],
          });
        });
        res?.data?.anti?.forEach((item) => {
          const antiRuleset = repo.languageTableData.find(
            (rule) =>
              formatLanguage(rule.language) === formatLanguage(item.language),
          );
          if (antiRuleset) {
            antiRuleset.selectedAntiRulesetId = item.ruleSetId;
            antiRuleset.selectedAntiRulesetName = item.templateName;
          } else {
            repo.languageTableData.push({
              language: item.language,
              selectedCodeCheckRulesetId: '',
              selectedCodeCheckRulesetName: '',
              codeCheckRulesetList: [],
              selectedAntiRulesetId: item.ruleSetId,
              selectedAntiRulesetName: item.templateName,
              antiRulesetList: [],
            });
          }
        });
        initLanguageTableData(repo);
      } else {
        repo.languageTableData = [];
      }
    })
    .catch(() => {
      repo.languageTableData = [];
    });
}

function initLanguageTableData(repo) {
  const tableData =
    formData.repoLanguage.map((language) => {
      const row = repo.languageTableData?.find(
        (tableRow) =>
          formatLanguage(tableRow.language) === formatLanguage(language),
      ) || {
        language: language,
        selectedCodeCheckRulesetId: '',
        selectedCodeCheckRulesetName: '',
        codeCheckRulesetList: [],
        selectedAntiRulesetId: '',
        selectedAntiRulesetName: '',
        antiRulesetList: [],
      };
      const codeCheckRuleList =
        codeCheckRulesetList.value.filter(
          (rule) => formatLanguage(rule.language) === formatLanguage(language),
        ) || [];
      const poisonRuleList =
        antiRulesetList.value.filter(
          (rule) => formatLanguage(rule.language) === formatLanguage(language),
        ) || [];
      row.codeCheckRulesetList = codeCheckRuleList;
      row.antiRulesetList = poisonRuleList;
      return row;
    }) || [];

  repo.languageTableData = tableData;
}

function selectRule(row, val, type) {
  if (type === 'codeCheck') {
    row.selectedCodeCheckRulesetName =
      row.codeCheckRulesetList.find((rule) => rule.templateId === val)
        ?.templateName || '';
  } else {
    row.selectedAntiRulesetName =
      row.antiRulesetList.find((rule) => rule.id === val)?.templateName || '';
  }
}

function checkRepoRuleset() {
  const allCodeCheckSelect =
    operateTypeRow.value.languageTableData.every(
      (row) => row.selectedCodeCheckRulesetId,
    ) ||
    operateTypeRow.value.languageTableData.every(
      (row) => !row.selectedCodeCheckRulesetId,
    );
  const allAntiSelect =
    operateTypeRow.value.languageTableData.every(
      (row) => row.selectedAntiRulesetId,
    ) ||
    operateTypeRow.value.languageTableData.every(
      (row) => !row.selectedAntiRulesetId,
    );
  if (!allCodeCheckSelect || !allAntiSelect) {
    ElMessage.warning(
      '仓库语言规则集配置错误，codeCheck或防投毒规则集需全部配置',
    );
  }
  return allCodeCheckSelect && allAntiSelect;
}

function getRepoRulesetSub() {
  const codecheckRuleSet = [];
  const antiRuleSet = [];
  operateTypeRow.value.languageTableData?.forEach((row) => {
    if (row.selectedCodeCheckRulesetId) {
      codecheckRuleSet.push({
        language: row.language,
        ruleSetId: row.selectedCodeCheckRulesetId,
      });
    }
    if (row.selectedAntiRulesetId) {
      antiRuleSet.push({
        language: row.language,
        ruleSetId: row.selectedAntiRulesetId,
      });
    }
  });
  return { codecheckRuleSet, antiRuleSet };
}

function goInspection() {
  router.push({
    name: 'inspection',
    query: {
      repo: operateTypeRow.value.repoId,
    },
  });
}
</script>

<style lang="less" scoped>
@import '@/assets/css/backend.less';

.backend-main {
  height: 100%;
  padding: 20px;
  background: unset;
  > div {
    border-radius: 6px;
  }
}

.ml-20 {
  margin-left: 20px;
}
.mr-10 {
  margin-right: 10px;
}
.dis-rule {
  margin-left: 10px;
  color: #f56c6c;
  a {
    color: #5e7ce0;
    &:hover {
      cursor: pointer;
      text-decoration: underline;
    }
  }
}
.back-icon {
  margin: 0 0 20px 0;
  font-size: 18px;
  font-weight: 700;
  width: 70px;
}

.flex-center {
  display: flex;
  align-items: center;
}

.repo-container {
  padding: 20px;
  background-color: #ffffff;
  height: 100%;
  border-radius: 6px;

  .top {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    margin-bottom: 12px;
    .el-button {
      --el-button-bg-color: #006be6;
      --el-button-font-weight: normal;
      margin: 0 16px 0 0;
      height: 32px;
    }
  }
}
.webhook-tooltip {
  width: 200px;
}

.form-btns {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 20px;
}

.delete-repo-btn {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.reviewer-tip {
  margin-left: 10px;
  color: #999;
}
.repo-dialog {
  display: flex;
  flex-direction: row;
  .repo-dialog-left {
    width: 50%;
    margin-bottom: 16px;
    border-right: 3px dashed #cfd5e3;
    padding-right: 20px;
  }
  .repo-dialog-right {
    width: 50%;
    padding-left: 20px;
    .repo-ruleset {
      margin-top: 10px;
    }
  }
}

.el-table.repo-manage-table {
  --el-table-border: 1px solid #dbdbdb;
  --el-table-border-color: #dbdbdb;
  --el-table-text-color: #000;
}

.el-pagination.repo-manage-pager {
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

.el-button.repo-manage-table-op-btn {
  --el-button-text-color: #000;
  --el-button-hover-link-text-color: #000;
  --el-button-hover-bg-color: transparent;
  --el-button-hover-border-color: transparent;
  --el-button-active-bg-color: transparent;
  --el-button-active-border-color: transparent;
  padding: 0;
}

.user-manage-img {
  width: 14px;
  height: 14px;
  filter: brightness(0);
}
</style>
