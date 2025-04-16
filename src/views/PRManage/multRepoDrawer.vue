<template>
  <el-drawer v-model="showMultRepoDrawer" size="800px" destroy-on-close @close="closeDrawer">
    <template #header>
      <div class="execute-config-title">多仓联调</div>
    </template>
    <template #default>
      <div>
        <el-collapse v-model="activeDrawerNames">
          <el-collapse-item name="1">
            <template #title>
              <div class="execution-txt">运行参数配置</div>
            </template>
            <template #default>
              <div class="execution-table">
                <div class="execution-header">
                  <div class="owner-column">仓库所属空间</div>
                  <div class="repo-column">代码仓</div>
                  <div class="pr-column">PR序号</div>
                </div>
                <div>
                  <el-form ref="ruleFormRef" :model="ruleForm">
                    <div
                      class="execution-content-row"
                      v-for="(item, index) in executionParams"
                      :key="index"
                    >
                      <el-form-item
                        :prop="'executionParams.' + index + '.owner'"
                        :rules="itemRules"
                        class="owner-content-column"
                      >
                        <el-select v-model="item.owner" @change="handleOwnerChange(item, index)">
                          <el-option
                            v-for="ownerItem in ownerList"
                            :key="ownerItem.value"
                            :label="ownerItem.label"
                            :value="ownerItem.value"
                          />
                        </el-select>
                      </el-form-item>
                      <el-form-item
                        :prop="'executionParams.' + index + '.repo'"
                        :rules="itemRules"
                        class="repo-content-column"
                      >
                        <el-select v-model="item.repo">
                          <el-option
                            v-for="repoItem in item.repoList"
                            :key="repoItem.repoId"
                            :value="repoItem.repoName"
                            :label="repoItem.repoName"
                          />
                        </el-select>
                      </el-form-item>
                      <el-form-item
                        :prop="'executionParams.' + index + '.prId'"
                        :rules="itemRules"
                        class="pr-content-column"
                      >
                        <el-input v-model="item.prId" />
                      </el-form-item>
                      <el-icon
                        style="color: #409eff; font-size: 18px; margin: 0 5px 5px 0; cursor: pointer"
                        ><CirclePlus @click="addIp(index)"
                      /></el-icon>
                      <el-icon style="color: #f78686; font-size: 18px; margin: 0 0 5px 0; cursor: pointer"
                        ><Remove @click="subIp(index)" v-if="executionParams.length > 1"
                      /></el-icon>
                    </div>
                  </el-form>
                </div>
              </div>
            </template>
          </el-collapse-item>
        </el-collapse>
      </div>
    </template>
    <template #footer>
      <div style="display: flex; justify-content: center">
        <el-button type="primary" @click="confirmClick">执行</el-button>
        <el-button @click="cancelClick">取消</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup>
import { CirclePlus, Remove } from '@element-plus/icons-vue';
import { computed, onMounted, ref, toRefs, defineModel, watch } from 'vue';
import { useAppStore } from '@/stores/app';
import { queryPlatformOwner, queryRepo, multiRepoBuildAxios } from '@/api/api';
import { ElMessage } from 'element-plus';

const app = useAppStore();
const showMultRepoDrawer = defineModel();
const ownerList = ref([]);
const repoList = ref([]);
const activeDrawerNames = ref(['1']);
const executionParams = ref([
  {
    owner: '',
    repo: '',
    prId: '',
    repoList: [],
  },
]);
const ruleFormRef = ref(null);
const ruleForm = ref({
  executionParams,
});

const itemRules = [
  {
    required: true,
    message: '请配置对应参数',
    trigger: ['blur', 'change'],
  },
];

const projectId = computed(() => {
  return app.projectInfo?.projectId;
});

async function queryOwners() {
  await queryPlatformOwner({
    params: {
      projectId: app.projectInfo?.projectId,
    },
  }).then(res => {
    const { code, data, msg } = res;
    if (code === 200) {
      ownerList.value = data.map(item => {
        return {
          value: item,
          label: item,
        };
      });
    }
  });
}

async function queryRepoList() {
  await queryRepo({
    data: {
      projectId: app.projectInfo?.projectId,
      pageSize: 1000,
      pageNum: 1,
      assumePr: '1',
    },
  }).then(res => {
    const { code, data, msg } = res;
    if (code === 200) {
      repoList.value = data.list;
    }
  });
}

function handleOwnerChange(item, index) {
  executionParams.value[index].repo = '';
  executionParams.value[index].repoList = getRepoListByOwner(item.owner);
}

function getRepoListByOwner(owner) {
  return repoList.value.filter(item => item.platformOwner === owner);
}

async function queryAllData() {
  await queryOwners();
  await queryRepoList();
}

watch(
  projectId,
  async value => {
    if (value) {
      await queryAllData();
    }
  },
  { immediate: true },
);

const addIp = index => {
  const tmp = {
    owner: '',
    repo: '',
    prId: '',
    repoList: [],
  };
  executionParams.value.splice(index + 1, 0, tmp);
};

const subIp = index => {
  executionParams.value.splice(index, 1);
};

// 提交执行结果
const confirmClick = async () => {
  await ruleFormRef.value.validate((valid, fields) => {
    if (valid) {
      let variables = executionParams.value.map(item => {
        return {
          org_name: item.owner,
          repo_name: item.repo,
          pr_id: item.prId,
        };
      });
      multiRepoBuildAxios({
        data: variables,
      }).then(res => {
        const { code, data, msg } = res;
        if (code === 200) {
          ElMessage.success('执行成功');
          closeDrawer();
        }
      });
    }
  });
};

const cancelClick = () => {
  closeDrawer();
};

const closeDrawer = () => {
  executionParams.value = [
    {
      owner: '',
      repo: '',
      prId: '',
      repoList: [],
    },
  ];
  showMultRepoDrawer.value = false;
};

onMounted(async () => {});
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

.execution-txt {
  margin-left: 4px;
  font-size: 14px;
  font-weight: 700;
  color: #252b3a;
}

.execution-table {
  .execution-header {
    display: flex;
    width: 100%;
    background: #f2f5fc;
    border-radius: 6px 6px 0 0;

    & > div {
      padding-left: 10px;
      font-size: 12px;
      font-weight: 700;
      height: 42px;
      line-height: 42px;
    }

    .owner-column {
      flex: 1;
    }

    .repo-column {
      flex: 1;
    }

    .pr-column {
      flex: 1;
    }
  }

  .execution-content-row {
    display: flex;
    align-items: center;
    width: 100%;
    border-bottom: 1px solid #dfe1e6;
    padding: 10px 0;

    .owner-content-column {
      margin: 0 20px 5px 0;
      flex: 4;
    }
    .repo-content-column {
      margin: 0 20px 5px 0;
      flex: 4;
    }

    .pr-content-column {
      margin: 0 20px 5px 0;
      flex: 3;
    }
  }
}
</style>
