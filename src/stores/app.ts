import { ref } from 'vue';
import { defineStore } from 'pinia';
import { getOpenLibingToken } from '@/api/api';

export const useAppStore = defineStore('app', () => {
    const user = ref({});
    const appTokenInfo = ref({
        initToken: false,
        token: {
            token: '',
            csrfToken: ''
        }
    });
    const needEmail = ref(false);
    const initApp = ref(false);
    const projectInfo = ref({});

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

        const res = await getOpenLibingToken();

        appTokenInfo.value = {
            initToken: true,
            token: res.data
        };
    }

    return {
        user,
        needEmail,
        initApp,
        projectInfo,
        addProjectStatus,
        appTokenInfo,
        setAddProjectStatus,
        setProjectInfo,
        initAppToken,
        updateProjectStatus,
        setUpdateProjectStatus
    };
});
