<script setup>
import { computed, onActivated, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { useTabbarStore } from '@vben/stores';

import {
  addGitCodePullComment,
  associateGitcodePrIssues,
  deleteGitcodePrIssues,
  deleteGitCodePullComment,
  editGitCodePullComment,
  getGitCodePrBuildCheck,
  getGitcodePrCommit,
  getGitcodePrIssues,
  getGitCodePullComments,
  getGitCodeRepoAllLabel,
  getGitcodeRepoIssues,
  mergeGitCodePr,
  queryCrossInfo,
  queryGitCodePrDetail,
  updateCrossRegion,
  updateGitCodePr,
  updateGitCodePrLabel,
  uploadCommentImage,
} from '@/api/api';
import pullRequest from '@/assets/images/home/mr.png';
import issueClose from '@/assets/images/management/issueClose.svg';
import issueOpen from '@/assets/images/management/issueOpen.svg';
import ImagePreview from '@/components/ImagePreview.vue';
import useRouterActive from '@/hooks/routerActive.js';
import { useAppStore } from '@/stores/app';
import { calculateTimeDifference } from '@/utils/tools';
import {
  goToNotice,
  imgAdd,
  mavonToolbarsForPr,
  whiteListObj,
  xssFilter,
} from '@/utils/until.js';
import DetailTable from '@/views/PRManage/detailTable.vue';
import PrCommentEditor from '@/views/PRManage/prCommentEditor.vue';
import {
  CaretRight,
  CircleCheck,
  CircleCheckFilled,
  CircleCloseFilled,
  CopyDocument,
  Edit,
  Loading,
  More,
  PieChart,
  PriceTag,
  Refresh,
  Search,
  WarningFilled,
} from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { mavonEditor } from 'mavon-editor';

import 'mavon-editor/dist/css/index.css';

const tabbarStore = useTabbarStore();
const active = useRouterActive();
const stateMap = {
  open: '开启的',
  merged: '已合并',
  closed: '已关闭',
};

const collaborationStatus = {
  start: '待创建',
  running: '进行中',
  success: '成功',
  failure: '失败',
};

const buildCheckState = {
  warn: '告警',
  success: '通过',
  failed: '不通过',
  processing: '处理中',
};

const app = useAppStore();
const route = useRoute();
const router = useRouter();
const detail = ref();
const editOldBody = ref();
const markdown = ref();
const imgPreview = ref({ imgUrl: '', show: false });
const approval_reviewers_number = ref(0);
const auditData = computed(() => {
  const result = [];
  result.push(
    {
      type: '评审门禁',
      name: 'assignees',
      numbers: detail.value.assignees_number,
      members: detail.value.assignees,
    },
    {
      type: '审查门禁',
      name: 'approval_reviewers',
      numbers: approval_reviewers_number.value,
      members: detail.value.approval_reviewers,
    },
  );
  return result;
});
const collaborationData = ref([
  {
    type: 'compile',
    btnName: '同步黄区MR',
    taskUrl: '',
    status: '',
    failReason: '',
    startTime: '',
  },
]);
const totalCommentList = ref([]);
const commentList = ref([]);
const addComment = computed(() => {
  return {
    owner: repoInfo.value.owner,
    repo: repoInfo.value.repo,
    number: detail.value.number,
    body: '',
  };
});
const commentPage = reactive({
  pageNum: 1,
  pageSize: 20,
});
const filterTagKey = ref('');
const checkedTags = ref([]);
const prTagList = ref([]);
const filterIssueKey = ref([]);
const repoIssues = ref([]);
const prIssueIds = ref([]);
const editMd = ref(false);

const commitList = ref([]);

const filterTagList = computed(() => {
  return prTagList.value.filter((item) =>
    item.name.includes(filterTagKey.value),
  );
});

const filterIssueList = computed(() => {
  return repoIssues.value.filter((item) =>
    item.title.includes(filterIssueKey.value),
  );
});

const gitcodeLogin = computed(() => {
  return app.user?.gitcodeName?.[0];
});

const projectId = computed(() => {
  return app.projectInfo?.projectId || '';
});
const getEditBody = computed(() => {
  return (
    detail.value?.user?.name === gitcodeLogin.value ||
    detail.value?.base?.basePermission === 'admin'
  );
});

const getMergeSelf = computed(() => {
  return detail.value.disallowSelfMerge === 1
    ? detail.value?.user?.name !== gitcodeLogin.value
    : true;
});

const repoInfo = ref({});
const tabContent = ref('comment');

watch(
  projectId,
  (value, oldValue) => {
    if (value) {
      if (oldValue) {
        changeProject();
      } else {
        queryAllData();
      }
    }
  },
  {
    immediate: true,
  },
);

onActivated(() => {
  if (JSON.stringify(route.query) !== JSON.stringify(repoInfo.value)) {
    repoInfo.value = route.query;
    queryAllData();
  }
});

async function changeProject() {
  const tab = tabbarStore.tabs.find((tab) => tab.name === 'gitcodePrDetail');
  if (tab) {
    await tabbarStore.closeTab(tab, router);
  }
  if (active.value) {
    router.push({ name: 'prManage', query: { platform: 'gitcode' } });
  }
}

async function queryAllData() {
  if (
    !repoInfo.value?.owner ||
    !repoInfo.value?.repo ||
    !repoInfo.value?.number ||
    !projectId.value
  ) {
    return;
  }
  const gitcodeResult = await app.checkGitcodeLogin();
  if (!gitcodeResult) {
    return;
  }

  await getDetail();
  if (!detail.value.number) {
    return;
  }
  getBuildCheck();
  getPrAssIssues();
  getLabels();
  getRepoIssues();
  queryCrossRegionInfo();
  queryAllComments('refresh');
  queryAllCommits();
}

function addImg(pos, $file) {
  imgAdd(pos, $file, uploadCommentImage, markdown);
}

function imgClick(img) {
  imgPreview.value.imgUrl = img.src;
  imgPreview.value.show = true;
}

async function copyBranch(branchName) {
  const domUrl = document.createElement('input');
  domUrl.value = branchName;
  domUrl.id = 'creatDom';
  document.body.append(domUrl);
  domUrl.select(); // 选择对象
  document.execCommand('Copy'); // 执行浏览器复制命令
  const creatDom = document.querySelector('#creatDom');
  creatDom?.parentNode?.removeChild(creatDom);
  ElMessage.success('复制成功');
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

function getAcceptStatus(row) {
  const { members, numbers } = row;
  const acceptList = members.filter((item) => item.accept);
  return acceptList.length >= numbers;
}

function getAuditStatus() {
  const { assignees, approval_reviewers, assignees_number } = {
    ...detail.value,
  };
  const assigneesStatus =
    assignees.filter((item) => item.accept).length >= assignees_number;
  const approveStatus =
    approval_reviewers.filter((item) => item.accept).length >=
    approval_reviewers_number.value;
  const status = assigneesStatus & approveStatus;
  return {
    status: status ? 'success' : 'error',
    msg: status ? '评审已完成' : '评审未完成',
  };
}

function getBuildState() {
  const result = {
    status: detail.value?.base?.baseProtected ? 'error' : 'warning',
    text: '无流水线门禁信息',
    failedReason: detail.value?.base?.baseProtected
      ? '流水线门禁未通过'
      : 'warning',
  };
  if (!detail.value?.buildChecks || detail.value?.buildChecks.length === 0) {
    return result;
  }
  const hasFailed = detail.value.buildChecks.find(
    (item) => item.state === 'failed' || item.state === 'processing',
  );
  if (hasFailed) {
    result.status = 'error';
    result.text = '流水线门禁未通过';
    result.failedReason = `${hasFailed.title}检验未通过`;
  } else {
    result.status = 'success';
    result.text = '流水线门禁已通过';
  }
  return result;
}

function getMergeStatus() {
  const auditResult = getAuditStatus();
  const buildResult = getBuildState();
  const result = {
    status: 'success',
    text: 'PR状态满足合入要求',
    failedReason: '',
  };
  if (auditResult.status === 'error' || buildResult.status === 'error') {
    result.status = 'error';
    result.text = 'PR状态不满足合入要求';
    result.failedReason +=
      auditResult.status === 'error' ? auditResult.msg : '';
    result.failedReason +=
      buildResult.status === 'error' ? buildResult.failedReason : '';
  }
  if (!detail.value.mergeable) {
    result.status = 'error';
    result.text = 'PR状态不满足合入要求';
    result.failedReason += `${result.failedReason ? '，' : ''}代码存在冲突。`;
  }
  return result;
}

function getBtnStatus(row) {
  const { members } = row;
  const result = {
    status: false,
  };
  const acceptStatus = getAcceptStatus(row);
  const personAccept = members.find((item) => item.name === gitcodeLogin.value);
  if (personAccept) {
    result.status = !acceptStatus && !personAccept.accept;
  } else {
    return result;
  }
  return result;
}

async function updatePrState(state) {
  await updateGitCodePr(
    {
      data: {
        owner: repoInfo.value.owner,
        repo: repoInfo.value.repo,
        brName: detail.value.base.ref,
        state,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
        number: detail.value.number,
      },
    },
  );
  await queryAllData();
}

async function editBody() {
  editMd.value = !editMd.value;
  editOldBody.value = detail.value.body;
  if (!editMd.value) {
    await updateGitCodePr(
      {
        data: {
          owner: repoInfo.value.owner,
          repo: repoInfo.value.repo,
          body: detail.value.body,
        },
      },
      {
        restfulParams: {
          projectId: app.projectInfo?.projectId,
          number: detail.value.number,
        },
      },
    );
  }
}

function cancelEditBody() {
  editMd.value = false;
  detail.value.body = editOldBody.value;
}

async function merge() {
  await mergeGitCodePr(
    {
      data: {
        owner: repoInfo.value.owner,
        repo: repoInfo.value.repo,
        brName: detail.value.base.ref,
        title: detail.value.title,
        merge_method: 'merge',
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
        number: detail.value.number,
      },
    },
  ).then((res) => {
    if (res.code === 200) {
      ElMessage({
        message: '合并成功',
        type: 'success',
      });
    }
  });
  await queryAllData();
}

async function getDetail() {
  detail.value = '';
  await queryGitCodePrDetail(
    {
      data: {
        owner: repoInfo.value.owner,
        repo: repoInfo.value.repo,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
        number: repoInfo.value.number,
      },
      enabledAuth: active.value,
      canCancel: true,
    },
  ).then((res) => {
    const { code, data, msg } = res;
    if (code === 200) {
      detail.value = data;
      detail.value.body = xssFilter(data?.body || '暂无描述');
      checkedTags.value = data?.labels?.map((item) => item.id) || [];
    }
  });
}

function getBuildCheck() {
  if (!checkBuildLabel()) {
    return;
  }
  getGitCodePrBuildCheck(
    {
      params: {
        owner: repoInfo.value.owner,
        repo: repoInfo.value.repo,
        number: repoInfo.value.number,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
      enabledAuth: active.value,
      disabledLoading: true,
    },
  ).then((res) => {
    if (res.code === 200) {
      detail.value.buildChecks = res?.data || [];
    }
  });
}

function checkBuildLabel() {
  const buildCheckLabels = new Set([
    'ci-pipeline-failed',
    'ci-pipeline-passed',
  ]);
  return detail.value.labels.some((label) =>
    buildCheckLabels.has(label.name.toLowerCase()),
  );
}

async function queryCrossRegionInfo() {
  const uniportalResult = await app.checkUniportal();
  if (!uniportalResult) {
    return;
  }

  if (!app?.user?.haveUniportal) {
    return;
  }
  queryCrossInfo(
    {
      data: {
        org_name: repoInfo.value.owner,
        repo_name: repoInfo.value.repo,
        pr_id: detail.value.number,
        platform: 'gitcode',
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
      enabledAuth: active.value,
      canCancel: true,
      disabledLoading: true,
    },
  ).then((res) => {
    const { code, data, msg } = res;
    if (code === 200) {
      collaborationData.value[0] = {
        type: 'compile',
        btnName: '同步黄区MR',
        ...data,
      };
    }
  });
}

async function updateCrossRegionInfo(type) {
  await updateCrossRegion(
    {
      data: {
        org_name: repoInfo.value.owner,
        repo_name: repoInfo.value.repo,
        pr_id: detail.value.number,
        br_name: detail.value.base.ref,
        req_type: type,
        title: detail.value.title,
        description: detail.value.body,
      },
      params: {
        platform: 'gitcode',
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  );
  ElMessage.success('同步黄区MR任务触发成功');
  setTimeout(() => {
    queryCrossRegionInfo();
  }, 2000);
}

function getMoreComments() {
  commentPage.pageNum += 1;
  queryAllComments('add');
}

function queryAllComments(queryType) {
  if (queryType === 'refresh') {
    commentPage.pageNum = 1;
    commentPage.pageSize = 20;
  }
  getGitCodePullComments(
    {
      params: {
        owner: repoInfo.value.owner,
        repo: repoInfo.value.repo,
        number: detail.value.number,
        pageNumber: commentPage.pageNum,
        pageSize: commentPage.pageSize,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
      disabledLoading: true,
      enabledAuth: active.value,
    },
  ).then((res) => {
    const { code, data, msg } = res;
    if (code === 200) {
      data.forEach((item) => {
        item.body = xssFilter(item.body);
      });
      commentList.value = data;
      totalCommentList.value =
        queryType === 'refresh'
          ? commentList.value
          : totalCommentList.value.concat(commentList.value || []);
    }
  });
}

function queryAllCommits() {
  getGitcodePrCommit(
    {
      params: {
        owner: repoInfo.value.owner,
        repo: repoInfo.value.repo,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
        number: repoInfo.value.number,
      },
    },
  ).then((res) => {
    if (res.code === 200) {
      commitList.value = res?.data || [];
    }
  });
}

function getCommitTimeMonth(commitAuthor) {
  if (!commitAuthor) {
    return '--';
  }
  return `提交于 ${calculateTimeDifference(commitAuthor.date)} 前`;
}

function changeTabContent(tab) {
  tabContent.value = tab;
}

function goTop() {
  if (tabContent.value === 'comment') {
    document.querySelector('#commentsList').scrollTo(0, 0);
  } else if (tabContent.value === 'commit') {
    document.querySelector('#commitListRef').scrollTo(0, 0);
  }
}

function editComment(item, editable) {
  commentList.value.forEach((comment) => {
    comment.edit = false;
  });
  item.edit = editable;
}

async function addCommentCallBack(comment) {
  await addGitCodePullComment(
    {
      data: {
        body: comment.body,
      },
      params: {
        owner: repoInfo.value.owner,
        repo: repoInfo.value.repo,
        number: repoInfo.value.number,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  );
  ElMessage.success('新增评论成功');
  queryAllComments('refresh');
}

async function updateComment(item) {
  await editGitCodePullComment(
    {
      data: {
        body: item.body,
      },
      params: {
        owner: repoInfo.value.owner,
        repo: repoInfo.value.repo,
        commentId: item.id,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  );
  ElMessage.success('修改评论成功');
  editComment(item, false);
}

async function deleteComment(item) {
  await deleteGitCodePullComment(
    {
      params: {
        owner: repoInfo.value.owner,
        repo: repoInfo.value.repo,
        commentId: item.id,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  );
  ElMessage.success('删除评论成功');
  queryAllComments('refresh');
}

async function getLabels() {
  await getGitCodeRepoAllLabel(
    {
      params: {
        owner: repoInfo.value.owner,
        repo: repoInfo.value.repo,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
      enabledAuth: active.value,
      canCancel: true,
      disabledLoading: true,
    },
  ).then((res) => {
    if (res.code === 200) {
      prTagList.value = res?.data || [];
    }
  });
}

async function getPrAssIssues() {
  await getGitcodePrIssues(
    {
      params: {
        owner: repoInfo.value.owner,
        repo: repoInfo.value.repo,
        number: repoInfo.value.number,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
      enabledAuth: active.value,
      canCancel: true,
      disabledLoading: true,
    },
  )
    .then((res) => {
      if (res.code === 200) {
        detail.value.issues = res?.data?.issues || [];
        prIssueIds.value = res?.data?.issues?.map((item) => item.number);
      }
    })
    .catch((error) => {
      detail.value.issues = [];
      prIssueIds.value = [];
    });
}

async function getRepoIssues() {
  await getGitcodeRepoIssues(
    {
      params: {
        owner: repoInfo.value.owner,
        repo: repoInfo.value.repo,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
      enabledAuth: active.value,
      canCancel: true,
      disabledLoading: true,
    },
  ).then((res) => {
    if (res.code === 200) {
      repoIssues.value = res?.data?.issues || [];
    }
  });
}

function changeIssueCheck(item, checked) {
  const api = checked ? associateGitcodePrIssues : deleteGitcodePrIssues;
  api(
    {
      params: {
        owner: repoInfo.value.owner,
        repo: repoInfo.value.repo,
        number: repoInfo.value.number,
      },
      data: [item.number],
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
      enabledAuth: active.value,
      canCancel: true,
      disabledLoading: true,
    },
  ).then((res) => {
    if (res.code === 200) {
      getPrAssIssues();
    }
  });
}

function getCheckedLabel(item) {
  return (
    prTagList.value.find((label) => label.id === item) ||
    detail.value.labels.find((label) => label.id === item)
  );
}

function updateLabels() {
  const checkedTagsList = prTagList.value.filter((label) =>
    checkedTags.value.includes(label.id),
  );
  const checkedTagsName = checkedTagsList.map((tag) => tag.name);
  updateGitCodePrLabel(
    {
      data: {
        owner: repoInfo.value.owner,
        repo: repoInfo.value.repo,
        labels: checkedTagsName.join(','),
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
        number: repoInfo.value.number,
      },
    },
  );
}
</script>

<template>
  <div
    class="pr-detail-container"
    style="background-color: #f0f2f6; min-height: 100vh"
  >
    <el-breadcrumb separator="/">
      <el-breadcrumb-item
        :to="{ name: 'prManage', query: { platform: 'gitcode' } }"
      >
        Pull Requests
      </el-breadcrumb-item>
      <el-breadcrumb-item @click="getDetail">详情</el-breadcrumb-item>
    </el-breadcrumb>
    <div class="content-layout" v-if="detail?.number">
      <div class="center-content">
        <!-- PR基本信息卡片 -->
        <div class="card">
          <div class="title">
            <span class="id">{{ detail.number }}</span>
            <strong>{{ detail.title }}</strong>
            <el-tooltip
              content="刷新PR信息"
              effect="light"
              trigger="hover"
              placement="top"
              :show-after="200"
            >
              <el-button
                type="primary"
                :icon="Refresh"
                class="ml-10"
                @click="queryAllData"
                circle
              />
            </el-tooltip>
          </div>
          <div class="dis-flex mt-10">
            <div class="state-icon" :class="detail.state">
              <img :src="pullRequest" alt="" />
              <span>{{ stateMap[detail.state] }}</span>
            </div>
            <el-alert
              v-if="!detail.mergeable"
              effect="dark"
              type="error"
              class="blank-alert ml-10"
              title="存在冲突"
              :closable="false"
            />
            <div class="branch dis-flex">
              <el-tag type="info" :closable="false">
                <div class="dis-flex">
                  <span>{{
                    `${detail.head.user.name}:${detail.head.label}`
                  }}</span>
                  <el-icon
                    class="branch-icon"
                    @click.stop="copyBranch(detail.head.label)"
                  >
                    <CopyDocument />
                  </el-icon>
                </div>
              </el-tag>
              <el-icon class="caret-right"><CaretRight /></el-icon>
              <el-tag type="info" :closable="false">
                <div class="dis-flex">
                  <span>{{ detail.base.label }}</span>
                  <el-icon
                    class="branch-icon"
                    @click.stop="copyBranch(detail.base.label)"
                  >
                    <CopyDocument />
                  </el-icon>
                </div>
              </el-tag>
            </div>
            <el-button
              class="to-gitee ml-10"
              type="primary"
              @click="goToNotice(detail.html_url)"
            >
              前往GitCode
            </el-button>
          </div>
          <div class="dis-flex mt-10">
            <el-alert
              :type="getMergeStatus().status"
              show-icon
              class="blank-alert"
              effect="dark"
              :closable="false"
            >
              <template #title>
                <div class="blank-text">
                  {{ getMergeStatus().text }}
                </div>
              </template>
            </el-alert>
            <div v-if="getMergeStatus().failedReason" class="ml-10">
              不满足原因：<span class="error-text">
                {{ getMergeStatus().failedReason }}</span>
              >
            </div>
          </div>
          <div class="creator dis-flex">
            <div
              class="tag"
              :style="{
                'background-color': getRandomColor(detail?.user?.name),
              }"
            >
              {{ getNameTag(detail?.user?.name) }}
            </div>
            <span class="ml-10">{{ detail.user.name }}</span>
            <span class="ml-10">创建于</span>
            <span class="ml-10">{{ detail.created_at }}</span>
          </div>
          <div class="pr-editor">
            <mavon-editor
              ref="markdown"
              v-model="detail.body"
              language="zh"
              style="max-height: 350px; width: 100%"
              :subfield="editMd"
              default-open="preview"
              :toolbars-flag="editMd"
              :toolbars="mavonToolbarsForPr"
              :editable="editMd"
              :scroll-style="false"
              :navigation="false"
              :box-shadow="false"
              :ishljs="true"
              :image-click="imgClick"
              @img-add="addImg"
              :xss-options="{
                whiteList: whiteListObj,
                stripIgnoreTag: true,
                stripIgnoreTagBody: ['script'],
              }"
            />
          </div>
          <div class="operate-button">
            <template v-if="detail.state === 'open'">
              <div class="mr-auto">
                <el-button
                  v-if="getEditBody"
                  :type="editMd ? 'warning' : 'primary'"
                  @click="editBody"
                >
                  {{ editMd ? '保存' : '编辑' }}
                </el-button>
                <el-button
                  v-if="getEditBody && editMd"
                  class="mr-auto"
                  @click="cancelEditBody"
                >
                  取消编辑
                </el-button>
              </div>
              <el-button
                v-if="
                  detail?.base?.basePermission !== 'read' &&
                  getMergeStatus().status === 'success' &&
                  getMergeSelf
                "
                type="success"
                class="ml-10"
                @click="merge"
              >
                合并代码
              </el-button>
              <el-button
                type="info"
                class="ml-10"
                @click="updatePrState('closed')"
              >
                关闭
              </el-button>
            </template>
            <template
              v-else-if="
                detail.state === 'closed' && detail?.user?.name === gitcodeLogin
              "
            >
              <el-button
                type="primary"
                class="ml-10"
                @click="updatePrState('open')"
              >
                开启
              </el-button>
            </template>
          </div>
        </div>
        <!-- 审核门禁卡片 -->
        <div class="card mt-20">
          <DetailTable>
            <template #header>
              <span class="ml-10">此 Pull Request 需要通过一些审核项</span>
              <el-alert
                :type="getAuditStatus().status"
                show-icon
                class="blank-alert ml-10"
                effect="dark"
                :closable="false"
              >
                <template #title>
                  <div class="blank-text">
                    {{ getAuditStatus().msg }}
                  </div>
                </template>
              </el-alert>
            </template>
            <template #main>
              <el-table
                :data="auditData"
                header-cell-class-name="center-cell"
                fit
                stripe
              >
                <el-table-column
                  label="类型"
                  prop="type"
                  align="center"
                  width="150px"
                />
                <el-table-column label="仓库成员" align="center">
                  <template #default="scope">
                    <div class="committer-tag">
                      <div v-for="item in scope.row.members" :key="item.name">
                        <el-tooltip
                          :content="item.name"
                          placement="top"
                          effect="light"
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
                        </el-tooltip>
                      </div>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column align="center" width="100px">
                  <template #default="scope">
                    <template v-if="detail.state === 'open'">
                      <template v-if="scope.row.name === 'approval_reviewers'">
                        <el-button
                          v-if="getBtnStatus(scope.row).status"
                          type="primary"
                          @click="goToNotice(detail.html_url)"
                        >
                          去审查
                        </el-button>
                      </template>
                      <template v-else>
                        <el-button
                          v-if="getBtnStatus(scope.row).status"
                          type="primary"
                          @click="goToNotice(detail.html_url)"
                        >
                          去捡视
                        </el-button>
                      </template>
                    </template>
                  </template>
                </el-table-column>
                <el-table-column label="状态" align="center" width="200px">
                  <template #default="scope">
                    <div>
                      <template v-if="getAcceptStatus(scope.row)">
                        <el-icon class="success-icon"><CircleCheck /></el-icon>
                        <span class="ml-10">已完成</span>
                      </template>
                      <template v-else>
                        <el-icon class="progress-icon"><PieChart /></el-icon>
                        <span class="ml-10">进行中</span>
                      </template>
                      <span>{{
                        `( ${scope.row.members.filter((item) => item.accept).length} / ${scope.row.numbers} )`
                      }}</span>
                    </div>
                  </template>
                </el-table-column>
              </el-table>
            </template>
          </DetailTable>
        </div>

        <!-- 流水线门禁卡片 -->
        <div class="card mt-20">
          <DetailTable>
            <template #header>
              <span class="ml-10">流水线门禁信息</span>
              <el-alert
                :type="getBuildState().status"
                show-icon
                class="blank-alert ml-10"
                effect="dark"
                :closable="false"
              >
                <template #title>
                  <div class="blank-text">
                    {{ getBuildState().text }}
                  </div>
                </template>
              </el-alert>
            </template>
            <template #main>
              <el-table
                :data="detail.buildChecks || []"
                header-cell-class-name="center-cell"
                fit
                stripe
              >
                <el-table-column label="流水线" prop="title" align="center" />
                <el-table-column label="任务状态" align="center">
                  <template #default="scope">
                    <span>{{
                      scope.row.taskStatus === 'success' ? '成功' : '失败'
                    }}</span>
                  </template>
                </el-table-column>
                <el-table-column label="检查结果" align="center">
                  <template #default="scope">
                    <div
                      class="dis-flex"
                      style="justify-content: center; cursor: pointer"
                      @click="goToNotice(scope.row.url)"
                    >
                      <el-icon>
                        <CircleCheckFilled
                          v-if="scope.row.state === 'success'"
                          class="success-icon"
                        />
                        <WarningFilled
                          v-else-if="scope.row.state === 'warn'"
                          class="warning-icon"
                        />
                        <Loading
                          v-else-if="scope.row.state === 'processing'"
                          class="progress-icon"
                        />
                        <CircleCloseFilled v-else class="failed-icon" />
                      </el-icon>
                      <span
                        class="build-status ml-10"
                        :class="scope.row.state"
                        >{{ buildCheckState[scope.row.state] }}</span>
                    </div>
                  </template>
                </el-table-column>
              </el-table>
            </template>
          </DetailTable>
        </div>

        <!-- 黄蓝协同卡片 -->
        <div class="card mt-20" v-if="app.user.haveUniportal">
          <DetailTable>
            <template #header>
              <span class="ml-10">黄蓝协同</span>
            </template>
            <template #main>
              <el-table
                :data="collaborationData"
                header-cell-class-name="center-cell"
                fit
                stripe
              >
                <el-table-column
                  label="操作"
                  prop="type"
                  align="center"
                  width="200px"
                >
                  <template #default="scope">
                    <el-button
                      type="primary"
                      @click="updateCrossRegionInfo(scope.row.type)"
                    >
                      {{ scope.row.btnName }}
                    </el-button>
                  </template>
                </el-table-column>
                <el-table-column
                  label="当前状态"
                  prop="message"
                  align="center"
                  show-overflow-tooltip
                >
                  <template #default="scope">
                    <div v-if="scope.row.status === 'start'">
                      <span>消息已同步发送黄区，任务待创建</span>
                    </div>
                    <div v-if="scope.row.status === 'success'">
                      <span>任务创建成功</span>
                    </div>
                    <div v-if="scope.row.status === 'failure'">
                      <span>{{
                        `任务创建失败，失败原因：${scope.row.failReason || '未知原因'}`
                      }}</span>
                    </div>
                    <div v-if="scope.row.status === 'running'">
                      <span>任务创建中</span>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column
                  label="黄区链接"
                  align="center"
                  show-overflow-tooltip
                >
                  <template #default="scope">
                    <el-button
                      v-if="scope.row?.pr?.yellowUrl"
                      type="primary"
                      link
                      @click="goToNotice(scope.row?.pr?.yellowUrl)"
                    >
                      {{ scope.row.pr.yellowUrl }}
                    </el-button>
                  </template>
                </el-table-column>
                <el-table-column
                  label="最近一次同步时间"
                  align="center"
                  prop="startTime"
                />
                <el-table-column label="结果" align="center" width="200px">
                  <template #default="scope">
                    <span class="cross-state" :class="scope.row.status">{{
                      collaborationStatus[scope.row.status]
                    }}</span>
                  </template>
                </el-table-column>
              </el-table>
            </template>
          </DetailTable>
        </div>

        <!-- 评论和提交记录卡片 -->
        <div class="card mt-20">
          <DetailTable>
            <template #header>
              <el-check-tag
                class="ml-10"
                :checked="tabContent === 'comment'"
                @click.stop="changeTabContent('comment')"
              >
                评论列表
              </el-check-tag>
              <el-check-tag
                class="ml-10"
                :checked="tabContent === 'commit'"
                @click.stop="changeTabContent('commit')"
              >
                提交记录
              </el-check-tag>
              <span class="back-to-comment" @click.stop="goTop">回到顶部</span>
            </template>
            <template #main>
              <div
                v-if="tabContent === 'comment'"
                id="commentsList"
                class="pr-comment"
              >
                <PrCommentEditor
                  key="addComment"
                  class="add-comment-md"
                  :comment-data="addComment"
                  type="add"
                  @add-comment="addCommentCallBack"
                  :repo-name="repoInfo.repo"
                />
                <el-timeline>
                  <el-timeline-item
                    v-for="(item, index) in totalCommentList"
                    :key="item.userName + index"
                  >
                    <template #dot>
                      <div
                        class="tag"
                        :style="{
                          'background-color': getRandomColor(item.userName),
                        }"
                      >
                        {{ getNameTag(item.userName) }}
                      </div>
                    </template>
                    <template #default>
                      <div class="comment-content">
                        <div class="userInfo dis-flex">
                          {{ item.userName }}
                          <span class="ml-10">{{ item.createdAt }}</span>
                          <div
                            v-if="item.commentType === 'diff_comment'"
                            class="ml-10"
                          >
                            对<span class="comment-file">{{ item.path }}</span>文件进行了评论
                          </div>
                          <el-tooltip
                            effect="light"
                            trigger="click"
                            placement="bottom"
                            :disabled="item.userName !== gitcodeLogin"
                          >
                            <template #content>
                              <div>
                                <el-button
                                  link
                                  @click="editComment(item, true)"
                                >
                                  编辑
                                </el-button>
                              </div>
                              <el-button
                                link
                                class="mt-10"
                                @click="deleteComment(item)"
                              >
                                删除
                              </el-button>
                            </template>
                            <el-icon style="margin-left: auto">
                              <More />
                            </el-icon>
                          </el-tooltip>
                        </div>
                        <PrCommentEditor
                          :key="item.id + index"
                          :comment-data="item"
                          @cancel-edit="editComment(item, false)"
                          @edit-comment="updateComment(item)"
                        />
                      </div>
                    </template>
                  </el-timeline-item>
                </el-timeline>
                <div
                  v-if="commentList.length === commentPage.pageSize"
                  class="show-more"
                  @click="getMoreComments"
                >
                  加载更多
                </div>
              </div>
              <div v-else class="commit-list" id="commitListRef">
                <el-timeline>
                  <el-timeline-item
                    v-for="(item, index) in commitList"
                    placement="top"
                    :key="item.date + index"
                    :timestamp="`提交于 ${item.date} (${item.count})`"
                  >
                    <div
                      v-for="(commit, subIndex) in item.commits"
                      class="commit-detail"
                      :key="commit.sha + subIndex"
                    >
                      <div class="commit-message">
                        <div class="commit-url">
                          <a @click="goToNotice(commit.html_url)">{{
                            commit?.commit?.message
                          }}</a>
                        </div>
                        <div>
                          <el-input
                            v-model="commit.sha"
                            style="width: 100px"
                            readonly
                            size="small"
                          >
                            <template #append>
                              <el-icon
                                style="cursor: pointer"
                                @click.stop="copyBranch(commit.sha)"
                              >
                                <CopyDocument />
                              </el-icon>
                            </template>
                          </el-input>
                        </div>
                      </div>
                      <div class="mt-10">
                        <span>{{ commit?.commit?.author?.name || '' }}
                          {{ getCommitTimeMonth(commit?.commit?.author) }}</span>
                      </div>
                    </div>
                  </el-timeline-item>
                </el-timeline>
              </div>
            </template>
          </DetailTable>
        </div>
      </div>
      <div class="right-content">
        <el-descriptions class="description" direction="vertical" :column="1">
          <template #title>
            <el-tooltip
              content="可用于标识当前 Pull Request 包含的内容或状态"
              effect="light"
              trigger="hover"
              placement="right"
            >
              <span>标签</span>
            </el-tooltip>
          </template>
          <template #extra>
            <el-popover placement="bottom-end" width="300" trigger="click">
              <template #reference>
                <el-button
                  style="padding: 2px"
                  v-uem-record="{ operationModule: 'PR详情修改标签' }"
                  :icon="Edit"
                  link
                />
              </template>
              <el-input
                v-model="filterTagKey"
                placeholder="搜索标签"
                :suffix-icon="Search"
                clearable
              />
              <el-checkbox-group
                v-model="checkedTags"
                @change="updateLabels"
                class="labels-check-group"
              >
                <el-checkbox
                  v-for="item in filterTagList"
                  :key="item.id"
                  :value="item.id"
                  :style="{ color: item.color }"
                >
                  <div class="dis-flex">
                    <el-icon :style="{ transform: 'rotate(-45deg)' }">
                      <PriceTag />
                    </el-icon>
                    <span class="label-check-title ml-10">{{ item.name }}</span>
                  </div>
                </el-checkbox>
              </el-checkbox-group>
            </el-popover>
          </template>
          <el-descriptions-item v-for="item in checkedTags" :key="item">
            <div
              :style="{ color: getCheckedLabel(item)?.color }"
              class="dis-flex"
            >
              <el-icon :style="{ transform: 'rotate(-45deg)' }">
                <PriceTag />
              </el-icon>
              <span class="label-title ml-10">{{
                getCheckedLabel(item)?.name
              }}</span>
            </div>
          </el-descriptions-item>
        </el-descriptions>
        <el-descriptions class="description" direction="vertical" :column="1">
          <template #title>
            <span>关联Issue</span>
          </template>
          <template #extra>
            <el-popover placement="bottom-end" width="300" trigger="click">
              <template #reference>
                <el-button
                  style="padding: 2px"
                  v-uem-record="{ operationModule: 'PR关联Issue' }"
                  :icon="Edit"
                  link
                />
              </template>
              <el-input
                v-model="filterIssueKey"
                placeholder="搜索Issue"
                :suffix-icon="Search"
                clearable
              />
              <el-checkbox-group
                v-model="prIssueIds"
                class="labels-check-group"
              >
                <el-checkbox
                  v-for="item in filterIssueList"
                  :key="item.number"
                  :value="item.number"
                  @change="(value) => changeIssueCheck(item, value)"
                >
                  <div class="dis-flex">
                    <img
                      class="issue-state"
                      :src="item.state === 'open' ? issueOpen : issueClose"
                      alt=""
                    />
                    <span class="ml-5">#{{ item.number }}</span>
                    <span class="label-check-title ml-5">{{ item.title }}</span>
                  </div>
                </el-checkbox>
              </el-checkbox-group>
            </el-popover>
          </template>
          <el-descriptions-item v-for="item in detail.issues" :key="item">
            <a @click="goToNotice(item.html_url)">
              <div class="dis-flex issue-title">
                <img
                  class="issue-state"
                  :src="item.state === 'open' ? issueOpen : issueClose"
                  alt=""
                />
                <span class="label-title ml-5">{{ item.title }}</span>
              </div>
            </a>
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </div>
    <ImagePreview
      v-if="imgPreview.show"
      :url="imgPreview.imgUrl"
      v-model:show="imgPreview.show"
      @close="(value) => (imgPreview.show = value)"
    />
  </div>
</template>

<style scoped lang="less">
.dis-flex {
  display: flex;
  align-items: center;
}

.ml-5 {
  margin-left: 5px;
}

.ml-10 {
  margin-left: 10px;
}

.mt-10 {
  margin-top: 10px;
}

.mr-auto {
  margin-right: auto;
}

.error-text {
  color: #f14333;
}

.pr-detail-container {
  padding: 10px 10px 20px 10px;
  background-color: #f0f2f6;
  min-height: 100vh;
  a {
    color: #5e7ce0;

    &:hover {
      cursor: pointer;
      text-decoration: underline;
    }
  }

  .content-layout {
    display: flex;

    .center-content {
      width: 60%;
      margin-left: 15%;
      display: flex;
      flex-direction: column;
      .card {
        background-color: white;
        border-radius: 10px;
        padding: 20px;
        box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.08);
      }
      .mt-20 {
        margin-top: 20px;
      }
    }

    .right-content {
      margin: 0 0 0 20px;
      width: 15%;
      display: flex;
      flex-direction: column;
      gap: 20px;
      .description {
        background-color: white;
        border-radius: 10px;
        min-height: 200px;
        max-height: 300px;
        padding: 15px;
        box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.08);
        :deep(.el-descriptions__body) {
          .el-descriptions__cell {
            padding-bottom: 10px;
          }
        }

        .issue-title {
          color: #252b3a;

          &:hover {
            color: #5e7ce0;
          }
        }

        .issue-state {
          width: 16px;
          height: 16px;
        }

        .label-title {
          max-width: 200px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }
  }

  .title {
    margin-top: 10px;
    font-size: 24px;
    display: flex;

    .id {
      margin-right: 20px;

      &:before {
        content: '!';
      }
    }
  }

  .state-icon {
    display: flex;
    padding: 5px;
    align-items: center;
    border-radius: 5px;

    &.open {
      background-color: #4baf50;
    }

    &.merged {
      background-color: #8c92a4;
    }

    &.closed {
      background-color: #f56c6c;
    }

    img {
      width: 15px;
      height: 15px;
    }

    span {
      margin-left: 5px;
      font-size: 14px;
      color: white;
    }
  }

  .branch {
    margin-left: 10px;

    .branch-icon {
      font-size: 14px;
      margin-left: 5px;
    }

    .caret-right {
      margin-left: 5px;
      margin-right: 5px;
      font-size: 16px;
    }
  }

  .to-gitee {
    margin-left: auto;
  }

  .pr-editor {
    margin-top: 10px;

    .empty-body {
      padding-top: 10px;
      height: 50px;
      width: 100%;
    }
  }

  .operate-button {
    margin-top: 10px;
    display: flex;
    align-items: center;
    flex-direction: row;
    justify-content: flex-end;
  }
  :deep(.center-cell) {
    .cell {
      display: flex;
      justify-content: center;
    }
  }
  .committer-tag {
    display: flex;
    justify-content: center;
    align-items: center;
    .tag {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 25px;
      height: 25px;
      border-radius: 50%;
      color: white;
      margin-left: 10px;
      cursor: pointer;
    }
    .success {
      &:after {
        content: '\e60f';
        color: #43d03c;
        font-family: 'iconfont', serif;
        position: absolute;
        font-size: 14px;
        margin-top: 20px;
        margin-left: 20px;
      }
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
  .warning-icon {
    color: #dc935c;
    vertical-align: middle;
    font-size: 16px;
  }
  .progress-icon {
    color: #5e7ce0;
    vertical-align: middle;
    font-size: 16px;
  }
  .cross-state {
    &.success {
      color: #50d4ab;
    }

    &.failure {
      color: #f66f6a;
    }

    &.running {
      color: #5e7ce0;
    }
  }
  .pr-comment {
    display: flex;
    flex-direction: column;
    max-height: 800px;
    padding: 10px 20px 20px 20px;
    overflow: auto;
    .add-comment-md {
      margin-bottom: 20px;
    }
    :deep(.el-timeline-item) {
      padding-bottom: 10px;
    }
    .tag {
      display: flex;
      width: 25px;
      height: 25px;
      border-radius: 50%;
      color: white;
      margin-left: -7px;
      cursor: pointer;
      align-items: center;
      justify-content: center;
    }
    .comment-content {
      display: flex;
      flex-direction: column;
      .comment-file {
        padding: 0 5px;
        color: #3ac295;
      }
    }
    .show-more {
      width: 30%;
      margin-left: 35%;
      line-height: 30px;
      box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
      text-align: center;
      cursor: pointer;
      color: #005980;
      &:hover {
        background-color: #f4f4f4;
      }
    }
  }
  .back-to-comment {
    cursor: pointer;
    margin-left: auto;
    color: #2fa4e7;
  }
  .commit-list {
    max-height: 800px;
    overflow-y: auto;
    padding: 20px;
    .commit-detail {
      padding: 14px 0;
      border-bottom: 1px solid #dce3e8;
      .commit-message {
        display: flex;
        align-items: center;
        justify-content: space-between;
        :deep(.el-input-group__append) {
          padding: 0 5px;
        }
        .commit-url {
          max-width: 50%;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          a {
            color: #40485b;
            &:hover {
              color: #5e7ce0;
            }
          }
        }
      }
    }
  }

  .creator {
    margin-top: 10px;

    .tag {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      color: white;
    }
  }

  .blank-alert {
    width: auto;
    height: 26px;
    border-radius: 5px;
    padding: 8px 5px 8px 8px;

    :deep(.el-alert__title) {
      .blank-text {
        color: #909399;
        background: white;
        padding: 0 5px;
      }
    }
  }

  .build-status {
    &.success {
      color: #43d03c;
    }

    &.failed {
      color: #f14333;
    }

    &.processing {
      color: #5e7ce0;
    }

    &.warning {
      color: #dc935c;
    }
  }
}
</style>
<style>
.labels-check-group {
  max-height: 200px;
  overflow: auto;
  display: flex;
  flex-direction: column;

  .label-check-title {
    max-width: 200px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.issue-state {
  width: 16px;
  height: 16px;
}
</style>
