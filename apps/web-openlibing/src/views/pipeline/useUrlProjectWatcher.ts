import { computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { useTabbarStore } from '@vben/stores';

import { useAppStore } from '@/stores/app';

export function useUrlProjectWatcher() {
  const route = useRoute();
  const router = useRouter();
  const appStore = useAppStore();
  const tabbarStore = useTabbarStore();

  const storeProjectId = computed(
    () => `${appStore.projectInfo?.projectId || ''}`,
  );

  const ensureProjectId = () => {
    if (!storeProjectId.value) {
      return;
    }
    if (!route.query?.projectId) {
      router.replace({
        query: {
          ...route.query,
          projectId: storeProjectId.value,
        },
      });
    }
  };

  onMounted(() => {
    ensureProjectId();
  });

  watch(
    () => route.query,
    () => {
      ensureProjectId();
    },
    { immediate: true },
  );

  watch(storeProjectId, () => {
    if (!storeProjectId.value) {
      return;
    }
    if (!route.query?.projectId) {
      // 处理页面刚进入时的情况
      ensureProjectId();
    } else if (storeProjectId.value !== route.query.projectId) {
      // 用户手动切换project后要返回流水线页面
      const tab = tabbarStore.tabs.find((tab) => tab.name === 'pipelineDetail');
      if (tab) {
        tabbarStore.closeTab(tab, router);
      }
      router.replace({ name: 'pipeline' });
    }
  });

  return {
    storeProjectId,
  };
}
