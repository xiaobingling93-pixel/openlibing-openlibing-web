<template>
  <el-drawer
    v-model="showAccessLabel"
    size="800px"
    destroy-on-close
    @close="closeDrawer"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
  >
    <template #header>
      <div class="execute-config-title">准入标签维护</div>
    </template>
    <template #default>
      <el-form ref="formRef" :model="repoInfo" inline>
        <el-form-item label="仓库所属空间" prop="owner">
          <el-select
            size="default"
            style="width: 200px"
            v-model="repoInfo.owner"
            @change="changeOwner"
          >
            <el-option
              v-for="item in ownerList"
              :key="item"
              :value="item.value"
              :label="item.label"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="代码仓" prop="repo">
          <el-select
            size="default"
            style="width: 200px"
            v-model="repoInfo.repo"
            @change="queryRepoLabels"
          >
            <el-option
              v-for="item in repoList"
              :key="item.repoId"
              :value="item.repoName"
              :label="item.repoName"
            ></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div class="grid-transfer">
        <el-transfer
          v-model="accessLabel"
          :data="labelList"
          :filter-method="filterLabel"
          filterable
          filter-placeholder="请输入标签名"
          :titles="['仓库标签', '准入标签']"
        >
          <template #default="{ option }">
            <el-tooltip
              :content="option.name"
              trigger="hover"
              effect="light"
              :show-after="500"
              placement="top"
            >
              <span>{{ option.name }}</span>
            </el-tooltip>
          </template>
        </el-transfer>
      </div>
    </template>
    <template #footer>
      <div style="display: flex; justify-content: center">
        <el-button type="primary" @click="submit">确认</el-button>
        <el-button @click="closeDrawer">关闭</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup>
import { computed, onMounted, ref, toRefs } from 'vue';
import {
  getGitCodeRepoAllLabel,
  getRepoAllLabel,
  queryAccessLabels,
  queryPlatformOwner,
  queryRepo,
  updateAccessLabels,
} from '@/api/api';
import { useAppStore } from '@/stores/app';
import { ElMessage } from 'element-plus';

const props = defineProps({
  showAccessLabel: {
    type: Boolean,
    default: false,
  },
  repoInfo: {
    type: Object,
  },
});

const { showAccessLabel, repoInfo } = toRefs(props);
const ownerList = ref([]);
const repoList = ref([]);
const app = useAppStore();
const labelList = ref([]);
const accessLabel = ref([]);
const hasUpdate = ref(false);

const checkLabels = computed(() => {
  return labelList.value.filter((label) =>
    accessLabel.value.includes(label.id),
  );
});

const emits = defineEmits(['close']);

function closeDrawer() {
  emits('close', hasUpdate.value);
}

async function queryOwners() {
  await queryPlatformOwner({
    params: {
      projectId: app.projectInfo?.projectId,
      platform: repoInfo.value.platform,
      assumePr: '1',
    },
  }).then((res) => {
    const { code, data, msg } = res;
    if (code === 200) {
      ownerList.value = data.map((item) => {
        return {
          value: item,
          label: item,
        };
      });
    }
  });
}

function changeOwner() {
  repoInfo.value.repo = '';
  labelList.value = [];
  queryRepoList();
}

async function queryRepoList() {
  if (!repoInfo.value.owner) {
    repoInfo.value.repo = '';
    return;
  }
  await queryRepo({
    data: {
      projectId: app.projectInfo?.projectId,
      platformOwner: repoInfo.value.owner,
      pageSize: 100,
      pageNum: 1,
      assumePr: '1',
      platform: repoInfo.value.value,
    },
  }).then((res) => {
    const { code, data, msg } = res;
    if (code === 200) {
      repoList.value = data.list;
    }
  });
}

function queryRepoLabels() {
  if (!repoInfo.value?.owner || !repoInfo.value?.repo) {
    return;
  }
  const api =
    repoInfo.value.platform === 'gitee'
      ? getRepoAllLabel
      : getGitCodeRepoAllLabel;
  api(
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
      disabledLoading: true,
    },
  ).then((res) => {
    if (res.code === 200) {
      labelList.value =
        res?.data?.map((item) => {
          return {
            ...item,
            key: item.id,
          };
        }) || [];
      if (!res?.data) {
        ElMessage.warning('当前仓库无标签或该账号无权限获取该仓库标签');
      }
    }
  });
}

function filterLabel(query, item) {
  return item.name.toLowerCase().includes(query.toLowerCase());
}

function queryAccessLabelList() {
  queryAccessLabels(
    {
      params: {
        owner: repoInfo.value.owner,
        repo: repoInfo.value.repo,
        platform: repoInfo.value.platform,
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
      accessLabel.value = data?.map((item) => item.id);
    }
  });
}

async function queryAllData() {
  await queryOwners();
  await queryRepoList();
  queryRepoLabels();
  queryAccessLabelList();
}

function submit() {
  const param = {
    owner: repoInfo.value.owner,
    repo: repoInfo.value.repo,
    labels: checkLabels.value,
    platform: repoInfo.value.platform,
  };
  updateAccessLabels(
    {
      data: { ...param },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  ).then((res) => {
    if (res.code === 200) {
      ElMessage.success('更新准入标签成功');
      hasUpdate.value = true;
    }
  });
}

onMounted(() => {
  if (!repoInfo.value?.owner || !repoInfo.value?.repo) {
    return;
  }
  queryAllData();
});
</script>

<style scoped lang="less">
.execute-config-title {
  height: 28px;
  width: calc(100% - 16px);
  line-height: 28px;
  font-weight: 700;
  text-align: left;
  color: #252b3a;
  font-size: 18px;
}

.grid-transfer {
  display: grid;
  grid-template-rows: auto auto auto;
  justify-items: center;
  width: 100%;
  margin-top: 20px;

  &:deep(.el-transfer) {
    display: contents; /* 使子元素直接参与网格布局 */
  }

  /* 上方面板 */

  &:deep(.el-transfer-panel:first-child) {
    grid-row: 1;
    grid-column: 1;
    width: 100%;
    margin-bottom: 10px;
  }

  /* 按钮容器 - 改为垂直排列 */

  &:deep(.el-transfer__buttons) {
    grid-row: 2;
    grid-column: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    margin: 10px 0;
    padding: 0;
    width: auto;

    .el-button {
      margin: 5px 0;
      transform: rotate(0deg); /* 确保按钮文字方向正常 */
      /* 调整按钮图标为上下方向 */

      i {
        transform: rotate(90deg);
        display: inline-block;
      }
    }
  }

  /* 下方面板 */

  &:deep(.el-transfer-panel:last-child) {
    grid-row: 3;
    grid-column: 1;
    width: 100%;
    margin-top: 10px;
  }
}
</style>
