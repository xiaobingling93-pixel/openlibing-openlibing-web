<script setup>
import { computed, onMounted, ref, toRefs } from 'vue';

import {
  getPipelineDetailAxios,
  getRepoList,
  postPipelineRun,
} from '@/api/api';
import { useAppStore } from '@/stores/app';
import { CirclePlus, Remove } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

const props = defineProps({
  pipelineId: {
    type: String,
  },
  visible: {
    type: Boolean,
    default: false,
  },
});
const emits = defineEmits(['closeDrawer']);

const app = useAppStore();
const ubmcProjectId = import.meta.env.MODE === 'production' ? 2 : 100_141;
const isUbmc = computed(() => {
  return app.projectInfo.projectId === ubmcProjectId;
});
const { pipelineId, visible } = toRefs(props);
const pipelineDetailData = ref({});
const repoList = ref([]);
const branchLabelValue = ref('branch');
const branchLabelOptions = ref([
  {
    label: '分支',
    value: 'branch',
  },
  {
    label: '标签',
    value: 'label',
  },
]);
const branchLabelSubValue = ref('');
const activeDrawerNames = ref(['1']);
const executionParams = ref([
  {
    name: '',
    type: 'string',
    value: '',
  },
]);
const ruleFormRef = ref(null);
const ruleForm = ref({
  executionParams,
});

const itemRules = [
  {
    validator: (rule, value, callback) => {
      const len = executionParams.value.filter((i) => i.name === value).length;

      if (len > 1) {
        callback(new Error('重复名称'));
      } else {
        callback();
      }
    },
    trigger: 'change',
  },
];

const executionTypeOptions = ref([
  {
    label: '字符串',
    value: 'string',
  },
]);

const addIp = (index) => {
  const tmp = {
    name: '',
    type: 'string',
    value: '',
  };
  executionParams.value.splice(index + 1, 0, tmp);
};

const subIp = (index) => {
  executionParams.value.splice(index, 1);
};

// 执行流水线
const executePipeline = async () => {
  await getPipelineDetailAxios(
    {},
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
        pipelineId: pipelineId.value,
      },
    },
  ).then((res) => {
    pipelineDetailData.value = res.data || {};
    branchLabelSubValue.value =
      res.data?.sources?.[0]?.params?.default_branch || '';
    if (res.data?.variables?.length) {
      executionParams.value = res.data.variables.map((item) => {
        return {
          name: item.name,
          type: 'string',
          value: item.value,
        };
      });
    }
  });
};

// 提交执行结果
const confirmClick = async () => {
  await ruleFormRef.value.validate();

  const variables = executionParams.value.map((item) => {
    return {
      name: item.name,
      value: item.value,
    };
  });
  postPipelineRun(
    {
      data: {
        branch: branchLabelSubValue.value,
        buildType: branchLabelValue.value,
        repo: pipelineDetailData.value?.sources?.[0]?.params?.git_url,
        gitType: pipelineDetailData.value?.sources?.[0]?.params?.git_type,
        endpointId: pipelineDetailData.value?.sources?.[0]?.params?.endpoint_id,
        pipelineId: pipelineDetailData.value?.id,
        variables,
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  ).then((res) => {
    if (res.code === 200) {
      if (res.data === 'QUEUE') {
        ElMessage.error(res.msg || '当前执行任务较多，进入排队序列');
      } else if (res.data === 'ABORT') {
        ElMessage.error(res.msg || '当前执行任务较多');
      } else {
        closeDrawer(res.data);
      }
    } else {
      ElMessage.error(res.msg || '未知错误');
    }
  });
};

const cancelClick = () => {
  closeDrawer();
};

const closeDrawer = (pipelineRunId) => {
  emits('closeDrawer', pipelineRunId);
};

const queryRepoList = async () => {
  const res = await getRepoList(
    {},
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
    },
  );

  repoList.value = res?.data || [];
};

onMounted(async () => {
  if (isUbmc.value) {
    await queryRepoList();
  }
  await executePipeline();
});
</script>

<template>
  <el-drawer
    v-model="visible"
    size="800px"
    destroy-on-close
    @close="closeDrawer"
  >
    <template #header>
      <div class="execute-config-title">执行配置</div>
    </template>
    <template #default>
      <div>
        <div class="source-setting">
          <div class="source-txt">代码源</div>
          <div class="source-code-table">
            <div class="source-header">
              <div class="repo-column" style="width: 450px">仓库</div>
              <div class="branch-label-column">资源类型</div>
              <div class="branch-label-column">分支/标签</div>
            </div>
            <div>
              <div class="source-content-row">
                <div class="repository-form repo-column">
                  <div class="repository-txt">
                    {{ pipelineDetailData?.sources?.[0]?.params?.repo_name }}
                  </div>
                </div>
                <div class="branch-label-column repository-form">
                  <el-select
                    v-model="branchLabelValue"
                    disabled
                    style="width: 120px"
                  >
                    <el-option
                      v-for="item in branchLabelOptions"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                  <el-input
                    v-model="branchLabelSubValue"
                    style="margin-left: 20px"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        <el-collapse v-model="activeDrawerNames">
          <el-collapse-item name="1">
            <template #title>
              <div class="execution-txt">运行参数配置</div>
            </template>
            <template #default>
              <div class="execution-table">
                <div class="execution-header">
                  <div class="name-column">名称</div>
                  <div class="type-column">类型</div>
                  <div class="value-column">默认值</div>
                </div>
                <el-form ref="ruleFormRef" :model="ruleForm">
                  <div>
                    <div
                      class="execution-content-row"
                      v-for="(item, index) in executionParams"
                      :key="index"
                    >
                      <el-form-item
                        :rules="itemRules"
                        style="margin: 0"
                        :prop="`executionParams.${index}.name`"
                      >
                        <el-input
                          v-model="item.name"
                          class="name-content-column"
                        />
                      </el-form-item>
                      <el-select
                        v-model="item.type"
                        disabled
                        class="type-content-column"
                      >
                        <el-option
                          v-for="typeItem in executionTypeOptions"
                          :key="typeItem.value"
                          :label="typeItem.label"
                          :value="typeItem.value"
                        />
                      </el-select>

                      <el-select
                        v-if="item.name === 'repo' && isUbmc"
                        v-model="item.value"
                        class="value-content-column"
                      >
                        <el-option
                          v-for="typeItem in repoList"
                          :key="typeItem"
                          :label="typeItem"
                          :value="typeItem"
                        />
                      </el-select>
                      <el-input
                        v-else
                        v-model="item.value"
                        class="value-content-column"
                      />

                      <el-icon
                        style="
                          color: #409eff;
                          font-size: 18px;
                          margin: 0 5px;
                          cursor: pointer;
                        "
                      >
                        <CirclePlus @click="addIp(index)" />
                      </el-icon>
                      <el-icon
                        style="color: #f78686; font-size: 18px; cursor: pointer"
                      >
                        <Remove
                          @click="subIp(index)"
                          v-if="executionParams.length > 1"
                        />
                      </el-icon>
                    </div>
                  </div>
                </el-form>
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

.source-setting {
  margin-bottom: 20px;

  .source-txt {
    margin-bottom: 12px;
    font-weight: 700;
    color: #252b3a;
  }
  .source-code-table {
    .source-header {
      display: flex;
      width: 100%;
      background: #f2f5fc;
      border-radius: 6px 6px 0 0;

      & > div {
        padding-left: 20px;
        font-size: 12px;
        font-weight: 700;
        height: 42px;
        line-height: 42px;
      }
      .repo-column {
        width: 220px;
      }
      .branch-label-column {
        width: calc(100% - 220px);
      }
    }

    .source-content-row {
      display: flex;
      width: 100%;

      & > div {
        height: 44px;
        padding: 6px 0 5px 20px;
        border-bottom: 1px solid #dfe1e6;
      }

      .repo-column {
        width: 220px;
      }

      .repository-form {
        display: flex;
        flex-direction: row;

        .repository-txt {
          margin-left: 8px;
          margin-top: 5px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }

      .branch-label-column {
        width: calc(100% - 220px);
      }
    }
  }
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
      padding-left: 20px;
      font-size: 12px;
      font-weight: 700;
      height: 42px;
      line-height: 42px;
    }

    .name-column {
      flex: 2;
    }
    .type-column {
      flex: 2;
    }

    .value-column {
      flex: 6;
    }
  }

  .execution-content-row {
    display: flex;
    align-items: center;
    width: 100%;
    border-bottom: 1px solid #dfe1e6;

    .name-content-column {
      padding: 0;
      flex: 2;
      width: 158px;
    }
    .type-content-column {
      padding: 20px;
      flex: 2;
    }

    .value-content-column {
      padding: 10px;
      flex: 6;
    }
  }
}
</style>
