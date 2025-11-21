<script setup>
import { computed, onActivated, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import {
  getGitCodeBranchAxios,
  getGitCodePrBuildCheck,
  getGitcodeRepoMembers,
  getGiteeBranchAxios,
  getPrBuildCheck,
  getPrRepoMembers,
  queryAccessLabels,
  queryGitCodePr,
  queryGitCodePrDetail,
  queryGiteePr,
  queryPlatformOwner,
  queryPrDetail,
  queryRepo,
} from '@/api/api';
import Empty from '@/components/Empty.vue';
import useRouterActive from '@/hooks/routerActive.js';
import { useAppStore } from '@/stores/app';
import { goToNotice } from '@/utils/until.js';
import AccessLabelDrawer from '@/views/PRManage/accessLabelDrawer.vue';
import {
  CircleCheck,
  CircleCheckFilled,
  CircleCloseFilled,
  Loading,
  More,
  PieChart,
  Refresh,
  Search,
  WarningFilled,
} from '@element-plus/icons-vue';

const active = useRouterActive();
const app = useAppStore();
const router = useRouter();
const route = useRoute();
const stateMap = {
  open: '开启的',
  merged: '已合并',
  closed: '已关闭',
};
const stateList = [
  {
    value: 'all',
    label: '全部',
  },
  {
    value: 'open',
    label: '开启的',
  },
  {
    value: 'merged',
    label: '已合并',
  },
  {
    value: 'closed',
    label: '已关闭',
  },
];

const projectId = ref('');

const formData = reactive({
  owner: '',
  repo: '',
  author: '',
  state: 'open',
  search: '',
  base: '', // 目标分支
});
const tableData = ref([]);
const prDetailTableData = ref(new Map());
const pageInfo = reactive({
  page: 1,
  per_page: 10,
  total: 0,
});
const ownerList = ref([]);
const repoList = ref([]);
const baseList = ref([]);
const authorList = ref([]);
const prId = ref();
const platform = ref(
  app?.loginInfo?.openLiBingUserInfo?.currentLoginPlatform === 'gitcode'
    ? 'gitcode'
    : 'gitee',
);
const approval_reviewers_number = ref(0);

onActivated(() => {
  if (route?.query?.platform && platform.value !== route?.query?.platform) {
    platform.value = route?.query?.platform;
  }
  if (projectId.value !== app.projectInfo?.projectId) {
    projectId.value = app.projectInfo?.projectId;
    queryAllData();
  }
});

watch(
  [platform, () => app.projectInfo?.projectId],
  ([platformValue, projectValue], [, oldProject]) => {
    if (!active.value) {
      return;
    }
    if (platformValue && app.projectInfo?.projectId) {
      projectId.value = app.projectInfo?.projectId;
      changePlatform(platformValue);
    } else if (projectValue && oldProject) {
      projectId.value = app.projectInfo?.projectId;
      queryAllData();
    }
  },
  { immediate: true, deep: true },
);

async function searchById() {
  if (!prId.value) {
    await searchPr();
    return;
  }
  const api = platform.value === 'gitee' ? queryPrDetail : queryGitCodePrDetail;
  tableData.value = [];
  await api(
    {
      data: {
        owner: formData.owner,
        repo: formData.repo,
      },
    },
    {
      restfulParams: {
        projectId: projectId.value,
        number: prId.value,
      },
    },
  )
    .then((res) => {
      const { code, data, msg } = res;
      if (code === 200) {
        tableData.value = data ? [{ ...data, loadingCheck: true }] : [];
        pageInfo.total = tableData.value.length;
        getAllPrBuildCheck();
      }
    })
    .catch(() => {
      pageInfo.total = 0;
    });
}

function searchPr() {
  if (!formData.owner || !formData.repo) {
    return;
  }
  const param = {
    ...formData,
    ...pageInfo,
  };
  prId.value = '';
  tableData.value = [];
  const api = platform.value === 'gitee' ? queryGiteePr : queryGitCodePr;
  api(
    {
      data: { ...param },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
      enabledAuth: active.value,
    },
  )
    .then((res) => {
      const { code, data, msg } = res;
      if (code === 200) {
        tableData.value =
          data?.list?.map((item) => {
            getDetail(item);
            item.loadingCheck = true;
            return item;
          }) || [];
        pageInfo.total = data?.totalCount || 0;
        getAllPrBuildCheck();
      }
    })
    .catch(() => {
      pageInfo.total = 0;
    });
}

function getDetail(row) {
  const api = platform.value === 'gitee' ? queryPrDetail : queryGitCodePrDetail;
  const detailData = { loadingPrDetail: true };
  prDetailTableData.value.set(row.number, detailData);
  api(
    {
      data: {
        owner: formData.owner,
        repo: formData.repo,
      },
    },
    {
      restfulParams: {
        projectId: projectId.value,
        number: row.number,
      },
      enabledAuth: active.value,
      disabledLoading: true,
      enabledErrorMsg: false,
    },
  )
    .then((res) => {
      const { code, data, msg } = res;
      if (code === 200) {
        const detailData = data
          ? { ...data, loadingPrDetail: false }
          : { loadingPrDetail: false };
        prDetailTableData.value.set(row.number, detailData);
      } else {
        const detailData = { loadingPrDetail: false };
        prDetailTableData.value.set(row.number, detailData);
      }
    })
    .catch(() => {
      const detailData = { loadingPrDetail: false };
      prDetailTableData.value.set(row.number, detailData);
    });
}

function getAllPrBuildCheck() {
  const api =
    platform.value === 'gitee' ? getPrBuildCheck : getGitCodePrBuildCheck;
  for (const item of tableData.value) {
    if (!checkBuildLabel(item)) {
      item.loadingCheck = false;
      continue;
    }
    api(
      {
        params: {
          owner: formData.owner,
          repo: formData.repo,
          number: item.number,
        },
      },
      {
        restfulParams: {
          projectId: app.projectInfo?.projectId,
        },
        enabledAuth: active.value,
        disabledLoading: true,
        enabledErrorMsg: false,
      },
    ).then((res) => {
      if (res.code === 200) {
        item.loadingCheck = false;
        item.buildChecks = res?.data || [];
      }
    });
  }
}

function checkBuildLabel(item) {
  const buildCheckLabels = new Set([
    'ci-pipeline-failed',
    'ci-pipeline-passed',
  ]);
  return item.labels.some((label) =>
    buildCheckLabels.has(label.name.toLowerCase()),
  );
}

function handleSizeChange(val) {
  pageInfo.per_page = val;
  pageInfo.page = 1;
  searchPr();
}

function handleCurrentChange(val) {
  pageInfo.page = val;
  searchPr();
}

function getNameTag(name) {
  return name.charAt(0).toUpperCase();
}

function getRandomColor(item) {
  const first = getNameTag(item).charCodeAt();
  const colors = ['#7693F5', '#FFD138', '#FF8B87'];
  const index = first % 3;
  return colors[index];
}

function getAcceptStatus(row, key) {
  const acceptList = row[key].filter((item) => item.accept);
  return key === 'approval_reviewers'
    ? acceptList.length >= approval_reviewers_number.value
    : acceptList.length >= row[`${key}_number`];
}

function getBuildStatus(row) {
  const result = {
    status: 'none',
    text: '无流水线门禁信息',
  };
  if (!row?.buildChecks || row?.buildChecks.length === 0) {
    return result;
  }
  const hasFailed = row.buildChecks.find(
    (item) => item.state === 'failed' || item.state === 'processing',
  );
  if (hasFailed) {
    result.status = 'failed';
    result.text = '失败';
  } else {
    result.status = 'success';
    result.text = '成功';
  }
  return result;
}

async function changeOwner() {
  await queryRepoList();
  changeState();
}

function changeRepo() {
  changeState();
}

function changeBase() {
  changeState();
}

watch(
  () => formData.repo,
  (val) => {
    if (val && active) {
      formData.base = '';
      formData.author = '';
      queryBaseList();
      queryAuthorList();
    }
  },
);

function changeState(value) {
  formData.search = '';
  pageInfo.page = 1;
  pageInfo.per_page = 10;
  searchPr();
  if (!value) {
    queryAccessLabelList();
  }
}

async function queryOwners() {
  await queryPlatformOwner(
    {
      params: {
        projectId: app.projectInfo?.projectId,
        platform: platform.value,
        assumePr: '1',
      },
    },
    {
      enabledAuth: active.value,
    },
  ).then((res) => {
    const { code, data, msg } = res;
    if (code === 200) {
      ownerList.value = data.map((item) => {
        return {
          value: item,
          label: item,
        };
      });
      formData.owner = data[0];
    }
  });
}

async function queryRepoList() {
  if (!formData.owner) {
    formData.repo = '';
    return;
  }
  await queryRepo(
    {
      data: {
        projectId: app.projectInfo?.projectId,
        platformOwner: formData.owner,
        pageSize: 100,
        pageNum: 1,
        assumePr: '1',
        platform: platform.value,
      },
    },
    {
      enabledAuth: active.value,
    },
  ).then((res) => {
    const { code, data, msg } = res;
    if (code === 200) {
      repoList.value = data.list;
      formData.repo = data.list?.[0]?.repoName;
    }
  });
}

async function queryBaseList() {
  if (!formData.repo) {
    formData.base = '';
    return;
  }
  const api =
    platform.value === 'gitee' ? getGiteeBranchAxios : getGitCodeBranchAxios;

  api(
    {
      data: {
        owner: formData.owner,
        repo: formData.repo,
      },
    },
    {
      enabledAuth: active.value,
      disabledLoading: true,
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  ).then((res) => {
    const { code, data, msg } = res;
    if (code === 200) {
      baseList.value = data || [];
    }
  });
}

async function queryAuthorList() {
  if (!formData.repo) {
    formData.author = '';
    return;
  }
  const api =
    platform.value === 'gitee' ? getPrRepoMembers : getGitcodeRepoMembers;
  api(
    {
      params: {
        owner: formData.owner,
        repo: formData.repo,
      },
    },
    {
      enabledAuth: active.value,
      disabledLoading: true,
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  ).then((res) => {
    const { code, data, msg } = res;
    if (code === 200) {
      authorList.value = data?.collaborators || [];
    }
  });
}

function toDetail(row) {
  router.push({
    name: platform.value === 'gitee' ? 'prDetail' : 'gitcodePrDetail',
    query: {
      owner: formData.owner,
      repo: formData.repo,
      number: row.number,
    },
  });
}

function changePlatform(val) {
  router.replace({ path: route.path, query: { platform: val } });
  queryAllData();
}

async function queryAllData() {
  resetFromData();
  const api =
    platform.value === 'gitee' ? app.checkGiteeLogin : app.checkGitcodeLogin;
  const checkPlatFormResult = await api();
  if (!checkPlatFormResult) {
    return;
  }
  await queryOwners();
  await queryRepoList();
  searchPr();
  queryAccessLabelList();
}

function resetFromData() {
  Object.keys(formData).forEach((key) => {
    formData[key] = key === 'state' ? 'open' : '';
  });
  tableData.value = [];
}

function handleCommand(command) {
  if (command === 'multRepo') {
    router.push({
      name: 'multRepoDebugging',
    });
  }
  if (command === 'commentInstruction') {
    toCommentInstruction();
  }
  if (command === 'accessLabel') {
    showAccessLabelDrawer();
  }
}

function toCommentInstruction() {
  router.push({
    name: 'commentInstruction',
  });
}

const showAccessLabel = ref(false);
const accessLabelRepo = ref();
const accessLabels = ref([]);

function showAccessLabelDrawer() {
  accessLabelRepo.value = {
    platform: platform.value,
    owner: formData.owner,
    repo: formData.repo,
  };
  showAccessLabel.value = true;
}

function queryAccessLabelList() {
  if (!formData.owner || !formData.repo) {
    return;
  }
  queryAccessLabels(
    {
      params: {
        owner: formData.owner,
        repo: formData.repo,
        platform: platform.value,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  ).then((res) => {
    const { code, data, msg } = res;
    if (code === 200) {
      accessLabels.value = data || [];
    }
  });
}

function closeAccessLabel(hasUpdate) {
  if (hasUpdate) {
    queryAccessLabelList();
  }
  showAccessLabel.value = false;
}

function getAccessLabelStatus(row) {
  const result = {
    hasLabels: [],
    noLabels: [],
    stateText: '满足',
    color: '#43d03c',
  };
  const pullLabels = new Set(row.labels.map((item) => item.id));
  accessLabels.value.forEach((label) => {
    if (pullLabels.has(label.id)) {
      result.hasLabels.push(label.name);
    } else {
      result.noLabels.push(label.name);
    }
  });
  if (result.noLabels.length > 0 || result.hasLabels.length === 0) {
    result.stateText = '不满足';
    result.color = '#f14333';
  }
  if (accessLabels.value.length === 0) {
    result.stateText = '未维护准入标签';
    result.color = '#dc935c';
  }
  return result;
}
</script>

<template>
  <div class="pr-manage-container">
    <div class="ow-container">
      <div class="filter">
        <div class="select-filter">
          <el-form ref="formRef" :model="formData" inline>
            <el-form-item label="所属平台" prop="platform">
              <el-select
                size="default"
                style="width: 140px"
                v-model="platform"
              >
                <el-option value="gitee" label="gitee" />
                <el-option value="gitcode" label="gitcode" />
              </el-select>
            </el-form-item>
            <el-form-item label="仓库所属空间" prop="owner">
              <el-select
                size="default"
                style="width: 200px"
                v-model="formData.owner"
                @change="changeOwner"
              >
                <el-option
                  v-for="item in ownerList"
                  :key="item"
                  :value="item.value"
                  :label="item.label"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="代码仓" prop="repo">
              <el-select
                size="default"
                style="width: 200px"
                v-model="formData.repo"
                @change="changeRepo"
              >
                <el-option
                  v-for="item in repoList"
                  :key="item.repoId"
                  :value="item.repoName"
                  :label="item.repoName"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="目标分支" prop="base">
              <el-select
                size="default"
                style="width: 180px"
                v-model="formData.base"
                @change="changeBase"
                filterable
                clearable
              >
                <el-option
                  v-for="(item, index) in baseList"
                  :key="index"
                  :value="item.name"
                  :label="item.name"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="创建人" prop="author">
              <el-select
                size="default"
                style="width: 180px"
                v-model="formData.author"
                @change="changeState"
                filterable
                clearable
              >
                <el-option
                  v-for="(item, index) in authorList"
                  :key="index"
                  :value="item.login"
                  :label="item.name"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="状态" prop="state">
              <el-select
                size="default"
                style="width: 120px"
                v-model="formData.state"
                @change="changeState"
              >
                <el-option
                  v-for="item in stateList"
                  :key="item"
                  :value="item.value"
                  :label="item.label"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="PR序号检索" prop="prId">
              <el-input
                v-model="prId"
                style="width: 120px"
                size="default"
                placeholder="输入PR序号"
                @change="searchById"
                clearable
              >
                <template #suffix>
                  <el-icon class="cu-pointer" @click="searchById">
                    <Search />
                  </el-icon>
                </template>
              </el-input>
            </el-form-item>
            <el-form-item label="标题检索" prop="search">
              <el-tooltip
                content="仅支持对开启状态的PR进行标题检索"
                placement="top"
                trigger="hover"
                :disabled="formData.state === 'open'"
              >
                <el-input
                  v-model="formData.search"
                  :disabled="formData.state !== 'open'"
                  placeholder="搜索 pull request"
                  style="width: 250px"
                  clearable
                  @change="handleSizeChange(10)"
                >
                  <template #suffix>
                    <el-icon class="cu-pointer" @click="handleSizeChange(10)">
                      <Search />
                    </el-icon>
                  </template>
                </el-input>
              </el-tooltip>
            </el-form-item>
          </el-form>
        </div>
        <div class="refresh-btn">
          <el-button
            link
            :icon="Refresh"
            @click="searchPr"
            v-uem-record="{ operationModule: 'PR列表' }"
          >
            刷新
          </el-button>
          <el-dropdown
            style="margin-left: 10px"
            placement="bottom-end"
            trigger="click"
            @command="handleCommand"
          >
            <el-button link :icon="More" class="ml-5" />
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item
                  v-if="platform === 'gitee'"
                  command="multRepo"
                >
                  <span v-uem-record="{ operationModule: '多仓联调' }"
                    >多仓联调</span
                  >
                </el-dropdown-item>
                <el-dropdown-item command="commentInstruction">
                  <span v-uem-record="{ operationModule: '评论指令管理' }"
                    >评论指令管理</span
                  >
                </el-dropdown-item>
                <el-dropdown-item
                  v-if="canHandle('pr_access_label')"
                  command="accessLabel"
                  v-uem-record="{ operationModule: '准入标签维护' }"
                >
                  <span v-uem-record="{ operationModule: '准入标签维护' }"
                    >准入标签维护</span
                  >
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
      <div class="result-table">
        <el-table
          ref="resultTable"
          :data="tableData"
          max-height="calc(100vh - 250px)"
          header-cell-class-name="center-cell"
          fit
          stripe
        >
          <template #empty>
            <Empty />
          </template>
          <el-table-column
            label="pr序号"
            prop="number"
            show-overflow-tooltip
            width="100"
          />
          <el-table-column label="标题" prop="title" show-overflow-tooltip>
            <template #default="scope">
              <a
                @click="toDetail(scope.row)"
                v-uem-record="{ operationModule: 'PR详情' }"
                >{{ scope.row.title }}</a>
            </template>
          </el-table-column>
          <el-table-column label="PR链接" prop="html_url" show-overflow-tooltip>
            <template #default="scope">
              <a @click="goToNotice(scope.row.html_url)" target="_blank">{{
                scope.row.html_url
              }}</a>
            </template>
          </el-table-column>
          <el-table-column label="源分支" width="130px" show-overflow-tooltip>
            <template #default="scope">
              <span>{{ scope.row?.head?.label }}</span>
            </template>
          </el-table-column>
          <el-table-column label="目标分支" width="130px" show-overflow-tooltip>
            <template #default="scope">
              <span>{{ scope.row?.base?.label }}</span>
            </template>
          </el-table-column>
          <el-table-column label="创建人" width="130px" show-overflow-tooltip>
            <template #default="scope">
              <span>{{ scope.row?.user?.name }}</span>
            </template>
          </el-table-column>
          <el-table-column label="创建时间" prop="created_at" width="180px" />
          <el-table-column label="门禁检查项" width="150px" align="center">
            <template #default="scope">
              <template v-if="scope.row.loadingCheck">
                <el-icon class="loading-icon">
                  <Loading />
                </el-icon>
              </template>
              <el-tooltip
                v-else
                placement="right"
                effect="light"
                trigger="hover"
                popper-class="cooperate-table"
                :show-after="200"
                :disabled="getBuildStatus(scope.row).status === 'none'"
              >
                <template #content>
                  <el-table
                    :data="scope.row.buildChecks"
                    fit
                    stripe
                    header-cell-class-name="sub-center-cell"
                  >
                    <el-table-column
                      label="检查项"
                      prop="title"
                      align="center"
                      width="120px"
                      show-overflow-tooltip
                    />
                    <el-table-column label="状态" prop="state" align="center">
                      <template #default="subScope">
                        <el-icon
                          :class="{
                            'success-icon': subScope.row.state === 'success',
                            'failed-icon': subScope.row.state !== 'success',
                          }"
                        >
                          <CircleCheckFilled
                            v-if="subScope.row.state === 'success'"
                            class="success-icon"
                          />
                          <Loading
                            v-else-if="subScope.row.state === 'processing'"
                            class="progress-icon"
                          />
                          <WarningFilled
                            v-else-if="subScope.row.state === 'warn'"
                            class="warning-icon"
                          />
                          <CircleCloseFilled v-else class="failed-icon" />
                        </el-icon>
                      </template>
                    </el-table-column>
                    <el-table-column label="操作" align="center">
                      <template #default="subScope">
                        <a @click="goToNotice(subScope.row.url)" type="primary">链接</a>
                      </template>
                    </el-table-column>
                  </el-table>
                </template>
                <span
                  class="build-status"
                  :class="getBuildStatus(scope.row).status"
                  >{{ getBuildStatus(scope.row).text }}</span>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column label="评审">
            <el-table-column label="评审人" width="300px">
              <template #default="scope">
                <div
                  class="dis-flex"
                  v-if="
                    prDetailTableData.has(scope.row.number) &&
                    !prDetailTableData.get(scope.row.number).loadingPrDetail
                  "
                >
                  <el-tooltip placement="top" effect="light" :show-after="200">
                    <template #content>
                      <div style="max-height: 100px; overflow: auto">
                        <div
                          v-for="item in prDetailTableData.get(scope.row.number)
                            .assignees"
                          :key="item.name"
                        >
                          {{ item.name }}
                        </div>
                      </div>
                    </template>
                    <div
                      v-if="
                        prDetailTableData.get(scope.row.number)?.assignees
                          ?.length > 0
                      "
                      class="committer-tag"
                    >
                      <div
                        v-for="item in prDetailTableData.get(scope.row.number)
                          .assignees"
                        :key="item.name"
                      >
                        <div
                          class="tag"
                          :class="{ success: item.accept }"
                          :style="{
                            'background-color': getRandomColor(item.name),
                          }"
                        >
                          {{ getNameTag(item.name) }}
                        </div>
                      </div>
                    </div>
                  </el-tooltip>
                  <div>
                    <template
                      v-if="
                        getAcceptStatus(
                          prDetailTableData.get(scope.row.number),
                          'assignees',
                        )
                      "
                    >
                      <el-icon class="success-icon">
                        <CircleCheck />
                      </el-icon>
                      <span class="ml-5">已完成</span>
                    </template>
                    <template v-else>
                      <el-icon class="progress-icon">
                        <PieChart />
                      </el-icon>
                      <span class="ml-5">进行中</span>
                    </template>
                    <span>{{
                      `( ${prDetailTableData.get(scope.row.number).assignees.filter((item) => item.accept).length} / ${prDetailTableData.get(scope.row.number)?.assignees_number} )`
                    }}</span>
                  </div>
                </div>
                <div class="dis-flex" v-else>
                  <el-icon class="loading-icon"><Loading /></el-icon>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="审查人" width="300px">
              <template #default="scope">
                <div
                  class="dis-flex"
                  v-if="
                    prDetailTableData.has(scope.row.number) &&
                    !prDetailTableData.get(scope.row.number).loadingPrDetail
                  "
                >
                  <el-tooltip placement="top" effect="light" :show-after="200">
                    <template #content>
                      <div style="max-height: 100px; overflow: auto">
                        <div
                          v-for="item in prDetailTableData.get(scope.row.number)
                            .approval_reviewers"
                          :key="item.name"
                        >
                          {{ item.name }}
                        </div>
                      </div>
                    </template>
                    <div
                      v-if="
                        prDetailTableData.get(scope.row.number)
                          ?.approval_reviewers?.length > 0
                      "
                      class="committer-tag"
                    >
                      <div
                        v-for="item in prDetailTableData.get(scope.row.number)
                          .approval_reviewers"
                        :key="item.name"
                      >
                        <div
                          class="tag"
                          :class="{ success: item.accept }"
                          :style="{
                            'background-color': getRandomColor(item.name),
                          }"
                        >
                          {{ getNameTag(item.name) }}
                        </div>
                      </div>
                    </div>
                  </el-tooltip>
                  <div>
                    <template
                      v-if="
                        getAcceptStatus(
                          prDetailTableData.get(scope.row.number),
                          'approval_reviewers',
                        )
                      "
                    >
                      <el-icon class="success-icon">
                        <CircleCheck />
                      </el-icon>
                      <span class="ml-5">已完成</span>
                    </template>
                    <template v-else>
                      <el-icon class="progress-icon">
                        <PieChart />
                      </el-icon>
                      <span class="ml-5">进行中</span>
                    </template>
                    <span>{{
                      `( ${prDetailTableData.get(scope.row.number).approval_reviewers.filter((item) => item.accept).length} / ${approval_reviewers_number} )`
                    }}</span>
                  </div>
                </div>
                <div class="dis-flex" v-else>
                  <el-icon class="loading-icon"><Loading /></el-icon>
                </div>
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column
            label="准入标签"
            prop="state"
            width="150px"
            align="center"
          >
            <template #default="scope">
              <el-tooltip
                placement="left"
                effect="light"
                trigger="hover"
                :show-after="200"
                :disabled="
                  getAccessLabelStatus(scope.row).stateText === '未维护准入标签'
                "
              >
                <template #content>
                  <div style="max-width: 300px">
                    <div
                      v-if="
                        getAccessLabelStatus(scope.row).hasLabels.length > 0
                      "
                      style="color: #43d03c"
                    >
                      已有标签：{{
                        getAccessLabelStatus(scope.row).hasLabels.join('，')
                      }}
                    </div>
                    <div
                      v-if="getAccessLabelStatus(scope.row).noLabels.length > 0"
                      style="color: #f14333"
                      class="mt-20"
                    >
                      未具备标签：{{
                        getAccessLabelStatus(scope.row).noLabels.join('，')
                      }}
                    </div>
                  </div>
                </template>
                <span
                  :style="{ color: getAccessLabelStatus(scope.row).color }"
                  >{{ getAccessLabelStatus(scope.row).stateText }}</span>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column
            label="状态"
            prop="state"
            width="100px"
            align="center"
          >
            <template #default="scope">
              <span class="state-text" :class="scope.row.state">{{
                stateMap[scope.row.state]
              }}</span>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
          background
          style="margin-top: 20px"
          :current-page="pageInfo.page"
          :page-size="pageInfo.per_page"
          :page-sizes="[10, 20]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pageInfo.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
      <AccessLabelDrawer
        v-if="showAccessLabel"
        :show-access-label="showAccessLabel"
        :repo-info="accessLabelRepo"
        @close="closeAccessLabel"
      />
    </div>
  </div>
</template>

<style scoped lang="less">
@keyframes rotateInfinite {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}
.dis-flex {
  display: flex;
  justify-content: space-evenly;
  align-items: center;
}
.ml-5 {
  margin-left: 5px;
}
.ml-10 {
  margin-left: 10px;
}
.cu-pointer {
  cursor: pointer;
}
.pr-manage-container {
  padding: 20px;
  height: 100%;
  .ow-container {
    background-color: #ffffff;
    border-radius: 6px;
    padding: 20px;
    height: 100%;
    overflow: auto;
  }
  .filter {
    display: flex;
    align-items: center;
    .select-filter {
      display: flex;
      align-items: center;
      :deep(.el-form-item) {
        margin-bottom: 0;
        margin-right: 10px;
      }
      .clear-filter {
        margin-left: 10px;
        display: flex;
        align-items: center;
        &:hover {
          color: #1d77d2;
        }
        .clear-icon {
          font-size: 16px;
          margin-right: 5px;
        }
      }
    }
    .refresh-btn {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      margin-left: auto;
    }
  }
  :deep(.result-table) {
    margin-top: 10px;
    .center-cell {
      .cell {
        line-height: 15px;
        display: flex;
        justify-content: center;
      }
    }
    .committer-tag {
      display: flex;
      width: 35%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      justify-content: flex-end;
      cursor: pointer;
      position: relative;
      .tag {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 22px;
        height: 22px;
        border-radius: 50%;
        color: white;
        margin-right: 4px;
      }
      .success {
        &:after {
          content: '\e60f';
          color: #43d03c;
          font-family: 'iconfont', serif;
          position: absolute;
          font-size: 14px;
          margin-top: 14px;
          margin-left: 20px;
        }
      }
    }
    .build-status {
      cursor: pointer;
      &.success {
        color: #43d03c;
      }
      &.failed {
        color: #f14333;
      }
    }
    .success-icon {
      color: #43d03c;
      vertical-align: middle;
      font-size: 16px;
    }
    .progress-icon {
      color: #dc935c;
      vertical-align: middle;
      font-size: 16px;
    }
    .loading-icon {
      color: #409eff;
      vertical-align: middle;
      font-size: 16px;
      animation: rotateInfinite 2s linear infinite;
    }
    .state-text {
      &.open {
        color: #409eff;
      }
      &.merged {
        color: #43d03c;
      }
      &.closed {
        color: #f14333;
      }
    }
    .hasFilter {
      color: #5e7ce0;
    }
    a {
      color: #5e7ce0;
      &:hover {
        cursor: pointer;
        text-decoration: underline;
      }
    }
  }
}
</style>
<style lang="less">
.cooperate-table {
  padding: 0;
  .sub-center-cell {
    .cell {
      display: block !important;
    }
  }
  .success-icon {
    color: #43d03c;
    vertical-align: middle;
    font-size: 16px;
  }
  .failed-icon {
    color: #f14333;
    vertical-align: middle;
    font-size: 16px;
  }
  .progress-icon {
    color: #409eff;
    vertical-align: middle;
    font-size: 16px;
  }
  .warning-icon {
    color: #dc935c;
    vertical-align: middle;
    font-size: 16px;
  }
  a {
    color: #5e7ce0;
    &:hover {
      cursor: pointer;
      text-decoration: underline;
    }
  }
}
.custom-filter {
  margin-top: 10px;
  max-height: 250px;
  overflow: auto;
  .custom-member {
    padding: 5px 5px;
    max-width: 130px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    &:hover {
      color: #000000d9;
      background-color: #fe73000d;
    }
    &.checked {
      color: #000000d9;
      background-color: #fe73000d;
    }
  }
}
</style>
