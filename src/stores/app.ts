import { ref } from 'vue';
import { defineStore } from 'pinia';
import { getOpenLibingToken, getProjectName } from '@/api/api';
import { ElMessageBox } from 'element-plus';
import router from '@/router/index';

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

    function setTagList(val: []) {
        tagList.value = val;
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

    return {
        user,
        needEmail,
        initApp,
        projectInfo,
        addProjectStatus,
        appTokenInfo,
        updateProjectStatus,
        loading,
        tagList,

        setAddProjectStatus,
        setProjectInfo,
        initAppToken,
        setUpdateProjectStatus,
        setTagList,
        checkGitee,
    };
});
