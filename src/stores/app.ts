import { ref } from 'vue';
import { defineStore } from 'pinia';

export const useAppStore = defineStore('app', () => {
    const user = ref({});
    const needEmail = ref(false);
    const initApp = ref(false);
    const projectInfo = ref({});

    const addProjectStatus = ref(false); // 用于更新项目管理页面数据

    function setProjectInfo(val: {}) {
        projectInfo.value = val;
    }

    function setAddProjectStatus(val: boolean) {
        addProjectStatus.value = val;
    }

    return {
        user,
        needEmail,
        initApp,
        projectInfo,
        addProjectStatus,
        setAddProjectStatus,
        setProjectInfo,
    };
});
