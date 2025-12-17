import { ref, watch } from 'vue';

import {
  checkGitcodeToken,
  checkGiteeToken,
  getOpenLibingToken,
  getProjectName,
  getTrustDomains,
  getUserMenuTags,
  saveTrustDomains,
  updateUserMenuTags,
} from '@/api/api';
import { ElMessageBox } from 'element-plus';
import { defineStore } from 'pinia';

import { router } from '#/router';

const defaultTag = {
  name: 'entryCheck',
  label: '门禁检查',
  fullPath: '/apps/entryCheck',
};

export const useAppStore = defineStore('app', () => {
  const user = ref({});
  const appTokenInfo = ref({
    initToken: false,
    token: {
      token: '',
      csrfToken: '',
    },
    projectName: '',
  });
  const loginInfo = ref({});
  const loading = ref(0);
  const needEmail = ref(false);
  const initApp = ref(false);
  const projectInfo = ref({});
  const newMenuProjectIdSet = ref(null as null | Set<string>);
  const tagList = ref([] as (typeof defaultTag)[]);
  const showBroadcast = ref(sessionStorage.getItem('showBroadcast') || 'true');
  const preRoute = ref({});
  const trustDomains = ref([]);

  const initProjectInfo = ref(false);

  async function initTagList() {
    const res = await getUserMenuTags({}, { disabledLoading: true });
    let appTags = [];
    if (res.code === 200) {
      appTags = res?.data?.tagsList || [];
    }
    tagList.value = appTags;
  }

  async function setTagList(val: any) {
    if (val?.length === 0) {
      val.push(defaultTag);
    }
    tagList.value = val;
    await saveTagListStorage();
  }

  async function addMenuTag(tag: any) {
    tagList.value.push(tag);
    await saveTagListStorage();
  }

  async function deleteMenuTag(index) {
    if (index < 0) {
      return;
    }
    tagList.value.splice(index, 1);
    await saveTagListStorage();
  }

  async function replaceMenuTag(menuTags: (typeof defaultTag)[]) {
    menuTags.forEach((menuTag) => {
      tagList.value.forEach((item) => {
        if (item.label === menuTag.label) {
          item.fullPath = menuTag.fullPath;
        }
      });
    });
    await saveTagListStorage();
  }

  const addProjectStatus = ref(false); // 用于更新项目管理页面数据

  function setAddProjectStatus(val: boolean) {
    addProjectStatus.value = val;
  }

  const updateProjectStatus = ref(false);

  function setUpdateProjectStatus(val: boolean) {
    updateProjectStatus.value = val;
  }

  function setProjectInfo(val: object) {
    projectInfo.value = val;
  }

  async function initAppToken() {
    appTokenInfo.value.initToken = false;

    const res = await Promise.all([
      getOpenLibingToken(),
      getProjectName({
        params: { projectName: projectInfo.value.projectName },
      }),
    ]);

    appTokenInfo.value = {
      initToken: true,
      token: res[0].data,
      projectName: res[1].data || projectInfo.value.projectName,
    };
  }

  function checkGitee() {
    if (user.value?.giteeLogin?.length > 0) {
      return true;
    }
    ElMessageBox.close();
    ElMessageBox.alert(
      '该功能需绑定gitee平台账号，确认是否跳转绑定？',
      '通知',
      {
        confirmButtonText: '确认',
        callback: (action) => {
          if (action === 'confirm') {
            router.push({ name: 'accountBind' });
          }
        },
      },
    );
    return false;
  }

  async function checkGiteeLogin() {
    if (!checkGitee()) {
      return;
    }
    if (!(await checkGiteeToken())) {
      // 前后端约定url中&的分隔符替换
      ElMessageBox.close();
      await ElMessageBox.alert('该功能需要前往gitee授权，是否前往？', '通知', {
        confirmButtonText: '确认',
        callback: (action) => {
          if (action === 'confirm') {
            const href = window.location.href.replaceAll('&', '-SPLIT-');
            window.location.href = `/gateway/platform/account/bind/gitee?redirect=${href}`;
          }
        },
      });
      return false;
    }
    return true;
  }

  function checkGitcode() {
    if (user.value?.gitcodeLogin?.length > 0) {
      return true;
    }
    ElMessageBox.close();
    ElMessageBox.alert(
      '该功能需绑定gitcode平台账号，确认是否跳转绑定？',
      '通知',
      {
        confirmButtonText: '确认',
        callback: (action) => {
          if (action === 'confirm') {
            router.push({ name: 'accountBind' });
          }
        },
      },
    );
    return false;
  }

  async function checkGitcodeLogin() {
    if (!checkGitcode()) {
      return;
    }
    if (!(await checkGitcodeToken())) {
      // 前后端约定url中&的分隔符替换
      ElMessageBox.close();
      await ElMessageBox.alert(
        '该功能需要前往gitcode授权，是否前往？',
        '通知',
        {
          confirmButtonText: '确认',
          callback: (action) => {
            if (action === 'confirm') {
              const href = window.location.href.replaceAll('&', '-SPLIT-');
              window.location.href = `/gateway/platform/account/bind/gitcode?redirect=${href}`;
            }
          },
        },
      );
      return false;
    }
    return true;
  }

  async function checkUniportal() {
    const { query } = router.currentRoute.value;
    if (query.target && query.target === 'codeCooperate') {
      if (user.value?.haveUniportal) {
        return true;
      }
      ElMessageBox.close();
      await ElMessageBox.alert(
        'PR代码协同功能需绑定uniportal平台账号，确认是否跳转绑定？',
        '通知',
        {
          confirmButtonText: '确认',
          callback: (action) => {
            if (action === 'confirm') {
              const href = window.location.href.replaceAll('&', '-SPLIT-');
              window.location.href = `/gateway/platform/account/bind/uniportal?redirect=${href}`;
            }
          },
        },
      );
      return false;
    }
    return true;
  }

  async function saveTagListStorage() {
    const appTags = {
      tagsList: tagList.value,
    };
    await updateUserMenuTags({
      data: { ...appTags },
    });
  }

  function queryTrustDomains() {
    getTrustDomains({}, { disabledLoading: true }).then((res) => {
      if (res.code === 200) {
        trustDomains.value = res.data;
        localStorage.setItem(
          'trustDomains',
          JSON.stringify(trustDomains.value),
        );
      }
    });
  }

  function saveTrustDomain(domain: string) {
    saveTrustDomains({
      params: { trustDomains: domain },
    }).then(() => {
      queryTrustDomains();
    });
  }

  const showCookiePolicyDrawer = ref(false);

  function setShowCookiePolicy(val: boolean) {
    showCookiePolicyDrawer.value = val;
  }

  const openLibingCsrfToken = ref('');

  function setOpenLibingCsrfToken(val: string) {
    openLibingCsrfToken.value = val;
  }

  const pendingReviewCount = ref(0);

  function setPendingReviewCount(val: number) {
    pendingReviewCount.value = val;
  }

  const permissionCount = ref(0);

  function setPermissionCount(val: number) {
    permissionCount.value = val;
  }

  const branchCount = ref(0);

  function setBranchCount(val: number) {
    branchCount.value = val;
  }

  const repoCount = ref(0);

  function setRepoCount(val: number) {
    repoCount.value = val;
  }

  const pendingManagerFeedBackCount = ref(0);

  function setPendingManagerFeedBackCount(val: number) {
    pendingManagerFeedBackCount.value = val;
  }

  const pendingHandlerFeedBackCount = ref(0);

  function setPendingHandlerFeedBackCount(val: number) {
    pendingHandlerFeedBackCount.value = val;
  }

  function setShowBroadcast(val: string) {
    showBroadcast.value = val;
  }

  function setPreRoute(val: any) {
    preRoute.value = val;
  }

  const scaNoticeData = ref({ applyNum: 0, reviewNum: 0 });

  function setScaNoticeData(val: any) {
    scaNoticeData.value = val;
  }

  watch(
    () => projectInfo,
    (info) => {
      if (info.value.projectName) initAppToken();
    },
    { deep: true },
  );

  return {
    scaNoticeData,
    setScaNoticeData,
    openLibingCsrfToken,
    setOpenLibingCsrfToken,
    user,
    loginInfo,
    initProjectInfo,
    needEmail,
    initApp,
    projectInfo,
    newMenuProjectIdSet,
    addProjectStatus,
    appTokenInfo,
    updateProjectStatus,
    loading,
    tagList,
    showCookiePolicyDrawer,
    pendingReviewCount,
    pendingManagerFeedBackCount,
    pendingHandlerFeedBackCount,
    permissionCount,
    repoCount,
    branchCount,
    showBroadcast,
    preRoute,
    trustDomains,
    setPermissionCount,
    setRepoCount,
    setBranchCount,
    setPendingReviewCount,
    setPendingManagerFeedBackCount,
    setPendingHandlerFeedBackCount,
    setShowCookiePolicy,
    setAddProjectStatus,
    setProjectInfo,
    initAppToken,
    setUpdateProjectStatus,
    setTagList,
    initTagList,
    addMenuTag,
    deleteMenuTag,
    replaceMenuTag,
    checkGiteeLogin,
    checkGitcodeLogin,
    setShowBroadcast,
    checkUniportal,
    setPreRoute,
    setNewMenuProjectIdSet: (newSet: Set<string>) => {
      newMenuProjectIdSet.value = newSet;
    },
    queryTrustDomains,
    saveTrustDomain,
  };
});
