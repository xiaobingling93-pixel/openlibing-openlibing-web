import { ref } from 'vue';
import { defineStore } from 'pinia';

export const useAppStore = defineStore('app', () => {
    const user = ref({});
    const needEmail = ref(false);
    const initApp = ref(false);
    const projectInfo = ref({});

    function setProjectInfo(val: {}) {
        projectInfo.value = val;
    }

    return { user, needEmail, initApp, projectInfo, setProjectInfo };
});
