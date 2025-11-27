<template>
  <el-dialog v-if="visible" v-model="visible" width="600" title="项目选择">
    <div class="transition-project">
      <el-alert
        title="当前仓库存在于多个项目内，请选择项目"
        type="warning"
        :closable="false"
        show-icon
      />
      <div class="project-group">
        <div
          v-for="(item, index) in projectInfoList"
          :key="index"
          class="select-item"
          @click="redirectPr(item)"
          v-uem-record="{ operationModule: item.projectName }"
        >
          {{ item.projectName }}
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { addProjectSelectMemory, getProjectForUser } from '@/api/api';
import { useAppStore } from '@/stores/app';
import { ElMessageBox } from 'element-plus';

const visible = ref(false);
const route = useRoute();
const router = useRouter();
const queryParam = computed(() => {
  return route.query || {};
});
const projectInfoList = ref([]);
const app = useAppStore();

function getUserProject() {
  const param = {
    owner: queryParam.value.owner,
    repo: queryParam.value.repo,
    platform: queryParam.value.platform,
  };
  getProjectForUser({
    data: { ...param },
  }).then((res) => {
    const { code, msg, data } = res;
    if (code === 200) {
      if (data?.length > 1) {
        projectInfoList.value = data;
        visible.value = true;
      } else {
        redirectPr(data?.[0]);
      }
    }
  });
}

function redirectPr(data) {
  if (!data?.projectId) {
    noticeToRepo();
    return;
  }
  app.setProjectInfo(data);
  addProjectSelectMemory(
    {
      data: {
        scene: 'project',
        projectId: data.projectId,
      },
    },
    { enabledErrorMsg: false },
  );
  const name =
    queryParam.value.platform === 'gitee'
      ? '/apps/prDetail'
      : '/apps/gitcodePrDetail';
  const query = {
    owner: queryParam.value.owner,
    repo: data.repoName,
    number: queryParam.value.number,
    target: queryParam.value.target,
  };
  router.replace({ path: name, query: { ...query } });
}

function noticeToRepo() {
  ElMessageBox.close();
  ElMessageBox.alert(
    '当前代码仓未维护在项目代码仓内，是否前往代码仓管理进行维护',
    '通知',
    {
      confirmButtonText: '确认',
      callback: (action) => {
        if (action === 'confirm') {
          router.push({ name: 'repos' });
        }
      },
    },
  );
}

watch(
  () => app.initProjectInfo,
  (value) => {
    if (value) {
      if (
        !queryParam.value.owner ||
        !queryParam.value.repo ||
        !queryParam.value.number ||
        !queryParam.value.platform
      ) {
        return;
      }
      getUserProject();
    }
  },
);
</script>

<style scoped lang="less">
.transition-project {
  .project-group {
    display: flex;
    flex-direction: column;
    align-items: center;
    .select-item {
      font-size: 18px;
      margin-top: 15px;
      background: #f6f6f8;
      padding: 5px 8px;
      border-radius: 8px;
      margin-right: 15px;
      cursor: pointer;
      margin-bottom: 12px;
    }
  }
}
</style>
