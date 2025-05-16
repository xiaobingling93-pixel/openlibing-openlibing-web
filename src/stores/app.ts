import { ref } from 'vue';
import { defineStore } from 'pinia';
import { checkGiteeToken, getOpenLibingToken, getProjectName } from '@/api/api';
import { ElMessageBox } from 'element-plus';
import router from '@/router/index';


const defaultTag = { name: 'versionCheck', label: '版本级检查', fullPath: '/apps/versionCheck' };

export const useAppStore = defineStore('app', () => {
    const user = ref({});
    const appTokenInfo = ref({
        initToken: false,
        token: {
            token: '',
            csrfToken: '',
        },
        projectName: ''
    });
    const loading = ref(0);
    const needEmail = ref(false);
    const initApp = ref(false);
    const projectInfo = ref({});
    const tagList = ref([]);

    function setTagList(val: any) {
        if (val?.length === 0) {
            val.push(defaultTag)
        }
        tagList.value = val;
        saveTagListStorage()
    }

    function initTagList() {
        const appTagsStr = sessionStorage.getItem('appTags');
        const appTags = appTagsStr ? JSON.parse(appTagsStr) : {};
        setTagList(appTags.tagsList || [])
    }

    function addMenuTag(tag: any) {
        tagList.value.push(tag)
        saveTagListStorage()
    }

    function deleteMenuTag(index) {
        tagList.value.splice(index, 1);
        saveTagListStorage()
    }

    function replaceMenuTag(menuTag) {
        tagList.value.forEach(item => {
            if(item.label === menuTag.label) {
                item.fullPath = menuTag.fullPath
            }
        })
        saveTagListStorage()
    }

    const addProjectStatus = ref(false); // 用于更新项目管理页面数据

    function setAddProjectStatus(val: boolean) {
        addProjectStatus.value = val;
    }
    const updateProjectStatus = ref(false); 

    function setUpdateProjectStatus(val: boolean) {
        updateProjectStatus.value = val;
    }

    function setProjectInfo(val: {}) {
        projectInfo.value = val;
    }

    async function initAppToken() {
        appTokenInfo.value.initToken = false;

        const res = await Promise.all([getOpenLibingToken(), getProjectName({ params: { projectName: projectInfo.value.projectName } })]);

        if (res?.data?.message) {
            ElMessageBox.close();
            ElMessageBox.alert('该功能需绑定代码托管平台账号，确认是否跳转绑定？', '通知', {
                confirmButtonText: '确认',
                callback: action => {
                    if (action === 'confirm') {
                        router.push({ name: 'accountBind' });
                    }
                }
            });

            return;
        }

        appTokenInfo.value = {
            initToken: true,
            token: res[0].data,
            projectName: res[1].data || projectInfo.value.projectName
        };
    }

    function checkGitee() {
        if(user.value?.giteeLogin.length > 0) {
            return true;
        }
        ElMessageBox.close();
        ElMessageBox.alert('该功能需绑定Gitee平台账号，确认是否跳转绑定？', '通知', {
            confirmButtonText: '确认',
            callback: action => {
                if (action === 'confirm') {
                    router.push({ name: 'accountBind' });
                }
            }
        });
        return false
    }

    async function checkGiteeLogin() {
        if(!checkGitee()) {
            return
        }
        if(!await checkGiteeToken()) {
            // 前后端约定url中&的分隔符替换
            ElMessageBox.close();
            await ElMessageBox.alert('该功能需要前往gitee授权，是否前往？', '通知', {
                confirmButtonText: '确认',
                callback: action => {
                    if (action === 'confirm') {
                        const href = window.location.href.replaceAll('&','-SPLIT-')
                        window.location.href = `/gateway/platform/account/bind/gitee?redirect=${href}`
                    }
                }
            });
            return false
        }
        return true
    }

    function saveTagListStorage() {
        sessionStorage.setItem(
          'appTags',
          JSON.stringify({
              tagsList: tagList.value,
          }),
        );
    }
    
    const showCookiePolicyDrawer = ref(false);

    function setShowCookiePolicy(val: boolean) {
        showCookiePolicyDrawer.value = val;
    }

    const openLibingCsrfToken = ref('')

    function setOpenLibingCsrfToken(val: string) {
        openLibingCsrfToken.value = val;
    }

    return {
        openLibingCsrfToken,
        setOpenLibingCsrfToken,
        user,
        needEmail,
        initApp,
        projectInfo,
        addProjectStatus,
        appTokenInfo,
        updateProjectStatus,
        loading,
        tagList,
        showCookiePolicyDrawer,
        setShowCookiePolicy,
        setAddProjectStatus,
        setProjectInfo,
        initAppToken,
        setUpdateProjectStatus,
        setTagList,
        checkGitee,
        initTagList,
        addMenuTag,
        deleteMenuTag,
        replaceMenuTag,
        checkGiteeLogin,
    };
});
