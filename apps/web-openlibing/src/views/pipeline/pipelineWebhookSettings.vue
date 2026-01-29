<script setup>
import { computed, h, onMounted, reactive, toRefs, watch } from 'vue';

import { ElMessageBox } from 'element-plus';

const props = defineProps({
  pipelineDetailData: {
    type: Object,
    default: () => ({}),
  },
  currentPipelineRunDetail: {
    type: Object,
    default: () => ({}),
  },
});
const { pipelineDetailData, currentPipelineRunDetail } = toRefs(props);
const eventTypes = {
  PR_COMMENT: {
    id: 1,
    name: 'PR评论触发',
  },
  PR_CREATE: {
    id: 2,
    name: 'PR创建触发',
  },
  PR_UPDATE: {
    id: 3,
    name: 'PR代码更新触发',
  },
  // PR_CLOSE: {
  //   id: 4,
  //   name: 'PR关闭触发',
  // },
};
const actionTypes = {
  PIPELINE_RUN: {
    id: 1,
    name: '启动流水线',
  },
  PIPELINE_RETRY: {
    id: 2,
    name: '重试流水线',
  },
  PIPELINE_STOP: {
    id: 3,
    name: '停止流水线',
  },
};
const repoRelationForm = reactive({ repoRelationList: [] });
const pipelineWebhookConfig = reactive({
  isEnablePipelineWebhook: false,
  isInvalidPipelineWebhook: false,
});
const confirmEnablePipelineWebhook = () => {
  if (pipelineWebhookConfig.isEnablePipelineWebhook) {
    return true;
  }
  return ElMessageBox.confirm(
    h('div', [
      h('div', '开启后自动设置华为云webhook，并关闭事件触发配置'),
      h(
        'div',
        { style: { color: '#f56c6c', fontWeight: 600, marginTop: '8px' } },
        '该变动不可恢复',
      ),
    ]),
    '提示',
    {
      confirmButtonText: '确认开启',
      cancelButtonText: '取消',
      type: 'warning',
      distinguishCancelAndClose: true,
    },
  )
    .then(() => true)
    .catch(() => false);
};
const eventTriggerForm = reactive({ actions: [] });
const syncRepoRelation = (arr) => {
  const sourceList = arr || [];
  const repoRelationMap = new Map(
    sourceList.map((v) => [
      v.repoUrl,
      {
        isEnableWebhook: Boolean(v.isEnableWebhook),
        isInvalidWebhook: v.verifyRepoWebhook === false,
      },
    ]),
  );
  const repoRelationList =
    currentPipelineRunDetail.value.sources?.map((v) => ({
      repoUrl: v.params.git_url,
      isEnableWebhook: false,
      isInvalidWebhook: false,
    })) ?? [];
  repoRelationForm.repoRelationList = repoRelationList.map((item) => ({
    ...item,
    isEnableWebhook: repoRelationMap.has(item.repoUrl)
      ? repoRelationMap.get(item.repoUrl).isEnableWebhook
      : item.isEnableWebhook,
    isInvalidWebhook: repoRelationMap.has(item.repoUrl)
      ? repoRelationMap.get(item.repoUrl).isInvalidWebhook
      : item.isInvalidWebhook,
  }));
};
const syncEventTriggers = (arr) => {
  const sourceList = arr || [];
  const actionMap = {};
  for (const item of sourceList) {
    if (!item || !item.actionType || !item.eventType) continue;
    const actionType = item.actionType;
    const eventType = item.eventType;
    const eventComment = item.eventComment ?? '';
    const isEnable = Boolean(item.isEnable);

    // 第一层：actionType
    if (!actionMap[actionType]) {
      actionMap[actionType] = {};
    }

    // 第二层：eventType（去重）
    if (!actionMap[actionType][eventType]) {
      actionMap[actionType][eventType] = {
        eventComment,
        isEnable,
      };
    }
  }
  const eventTriggers = [
    {
      actionType: 'PIPELINE_RUN',
      eventTypes: ['PR_COMMENT', 'PR_CREATE', 'PR_UPDATE'],
      defaultPrompt: 'compile',
      commentTips: h('div', [
        h(
          'div',
          { style: { fontSize: '14px', fontWeight: 600 } },
          'usage: <command> [<pipeline-names>]',
        ),

        h('div', { style: { fontSize: '12px', marginTop: '8px' } }, [
          h('p', '用法：'),
          h('p', '1、评论命令(必选) + 流水线名称(可选) ，空格隔开'),
          h('p', '2、多个流水线名称用英文逗号隔开'),
          h('p', '示例：'),
          h('p', '启动全部流水线： compile'),
          h('p', '启动指定流水线(单个)： compile PR-openlibing'),
          h(
            'p',
            '启动指定流水线(多个)： compile PR-openlibing,test_PR-openlibing',
          ),
        ]),
      ]),
    },
    {
      actionType: 'PIPELINE_RETRY',
      eventTypes: ['PR_COMMENT'],
      defaultPrompt: 'retry',
      commentTips: h('div', [
        h(
          'div',
          { style: { fontSize: '14px', fontWeight: 600 } },
          'usage: <command> [<task-names> [<pipeline-name>]]',
        ),

        h('div', { style: { fontSize: '12px', marginTop: '8px' } }, [
          h('p', '用法：'),
          h(
            'p',
            '1、评论命令(必选) + 任务名称(可选) + 流水线名称(指定任务名称后可选)，空格隔开',
          ),
          h('p', '2、多个任务名称用英文逗号隔开，任务名称不指定用 - 表示'),
          h('p', '示例：'),
          h('p', '重试全部流水线： retry'),
          h('p', '重试指定任务(单个)： retry codecheck'),
          h('p', '重试指定任务(多个)： retry codecheck,build'),
          h('p', '重试指定流水线(指定任务)： retry codecheck PR-openlibing'),
          h('p', '重试指定流水线(不指定任务)： retry - PR-openlibing'),
        ]),
      ]),
    },
    {
      actionType: 'PIPELINE_STOP',
      eventTypes: ['PR_COMMENT'],
      defaultPrompt: 'stop',
      commentTips: h('div', [
        h(
          'div',
          { style: { fontSize: '14px', fontWeight: 600 } },
          'usage: <command> [<pipeline-names>]',
        ),

        h('div', { style: { fontSize: '12px', marginTop: '8px' } }, [
          h('p', '用法：'),
          h('p', '1、评论命令(必选) + 流水线名称(可选) ，空格隔开'),
          h('p', '2、多个流水线名称用英文逗号隔开'),
          h('p', '示例：'),
          h('p', '停止全部流水线： stop'),
          h('p', '停止指定流水线(单个)： stop PR-openlibing'),
          h(
            'p',
            '停止指定流水线(多个)： stop PR-openlibing,test_PR-openlibing',
          ),
        ]),
      ]),
    },
  ];
  const eventTriggerList = eventTriggers.map((item) => {
    const { id, name } = actionTypes[item.actionType];
    const defaultPrompt = item.defaultPrompt;
    const commentTips = item.commentTips;
    const eventMap = actionMap[id];
    const children = item.eventTypes.map((e) => {
      const { id, name } = eventTypes[e];
      const { isEnable, eventComment } = eventMap?.[id] ?? {};
      return {
        id,
        name,
        isEnable,
        isComment: e === 'PR_COMMENT',
        commentTips,
        prompt: eventComment,
        defaultPrompt,
      };
    });
    return {
      id,
      name,
      children,
    };
  });
  eventTriggerForm.actions = eventTriggerList;
};
const eventTriggers = computed(() => {
  const result = [];

  for (const action of eventTriggerForm.actions) {
    const actionType = action?.id;
    if (!actionType || !Array.isArray(action.children)) continue;
    for (const child of action.children) {
      result.push({
        actionType,
        eventType: child.id,
        eventComment: child.isComment ? (child.prompt ?? '') : '',
        isEnable: !!child.isEnable,
      });
    }
  }

  return result;
});
const pipelineRepoWebhooks = computed(() => {
  return repoRelationForm.repoRelationList.map((i) => ({
    repoUrl: i.repoUrl,
    isEnableWebhook: !!i.isEnableWebhook,
  }));
});
const syncWebHookSettings = (settingData) => {
  const { pipelineRepoWebhooks, eventTriggers } = settingData ?? {};
  pipelineWebhookConfig.isEnablePipelineWebhook =
    !!settingData?.isEnablePipelineWebhook;
  pipelineWebhookConfig.isInvalidPipelineWebhook =
    settingData?.verifyPipelineWebhook === false;
  syncRepoRelation(pipelineRepoWebhooks);
  syncEventTriggers(eventTriggers);
};
const handleEventEnable = (val, event) => {
  if (val && event.isComment && !event.prompt) {
    event.prompt = event.defaultPrompt;
  }
};
watch(
  () => pipelineDetailData.value,
  (val) => {
    syncWebHookSettings(val);
  },
  {
    immediate: true,
  },
);
onMounted(() => {});
defineExpose({
  eventTriggers,
  pipelineRepoWebhooks,
  isEnablePipelineWebhook: computed(
    () => pipelineWebhookConfig.isEnablePipelineWebhook,
  ),
});
</script>

<template>
  <div class="settings-container">
    <div class="wrapper">
      <el-card shadow="never">
        <div class="title-wrapper">
          <div class="title">
            WebHook
            <div class="title-switch">
              <el-switch
                v-model="pipelineWebhookConfig.isEnablePipelineWebhook"
                :before-change="confirmEnablePipelineWebhook"
              />
              <el-tooltip
                content="当前配置与华为云webhook配置不一致"
                placement="right"
                effect="light"
              >
                <el-tag
                  v-if="pipelineWebhookConfig.isInvalidPipelineWebhook"
                  type="danger"
                  effect="plain"
                >
                  配置异常
                </el-tag>
              </el-tooltip>
            </div>
          </div>
          <div class="desc">
            <span>
              勾选以下代码仓，系统将自动为该代码仓添加当前流水线的webhook链接，并通过【事件触发】设置操作流水线
            </span>
          </div>
          <el-form
            @submit.prevent
            :model="repoRelationForm"
            label-width="auto"
            label-position="top"
            class="webhook-form"
          >
            <el-form-item
              v-for="(repo, index) in repoRelationForm.repoRelationList"
              :key="repo.repoUrl"
              :prop="index"
              :label="index === 0 ? '代码仓' : ''"
            >
              <div class="action-container">
                <div class="event-container">
                  <el-checkbox
                    v-model="repo.isEnableWebhook"
                    :label="repo.repoUrl"
                  />
                  <el-tooltip
                    content="当前配置与代码仓实际配置不一致"
                    placement="right"
                    effect="light"
                  >
                    <el-tag
                      v-if="repo.isInvalidWebhook"
                      type="danger"
                      effect="plain"
                    >
                      配置异常
                    </el-tag>
                  </el-tooltip>
                </div>
              </div>
            </el-form-item>
          </el-form>
        </div>
      </el-card>
      <el-card shadow="never">
        <div class="title-wrapper">
          <div class="title">事件触发</div>
          <div class="desc">
            <span>可配置流水线事件的触发方式</span>
          </div>
          <el-form
            @submit.prevent
            :model="eventTriggerForm"
            label-width="auto"
            label-position="top"
            class="webhook-form"
          >
            <el-form-item
              v-for="action in eventTriggerForm.actions"
              :key="action.id"
              :label="action.name"
              :prop="action.id"
            >
              <div class="action-container">
                <div
                  v-for="event in action.children"
                  :key="event.id"
                  class="event-container"
                >
                  <el-checkbox
                    @change="(val) => handleEventEnable(val, event)"
                    v-model="event.isEnable"
                    :label="event.name"
                  />
                  <el-input
                    v-if="event.isComment"
                    v-model="event.prompt"
                    clearable
                    :disabled="!event.isEnable"
                    style="width: 300px"
                  >
                    <template #prepend>
                      <span>评论命令</span>
                    </template>
                  </el-input>
                  <el-tooltip placement="right" effect="light">
                    <template #content>
                      <component :is="{ render: () => event.commentTips }" />
                    </template>
                    <el-icon
                      v-if="event.isComment"
                      color="#5e7ce0"
                      style="position: relative; left: -10px"
                    >
                      <Opportunity />
                    </el-icon>
                  </el-tooltip>
                </div>
              </div>
            </el-form-item>
          </el-form>
        </div>
      </el-card>
    </div>
  </div>
</template>

<style lang="less" scoped>
.settings-container {
  padding: 15px;
  background-color: #f6f6f8;

  :deep .el-card__body {
    padding: 16px;
  }

  :deep .el-card {
    border-radius: 8px;
  }

  .wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
    min-height: 650px;
    padding: 4px;
    gap: 12px;
    .title-wrapper {
      padding: 0;
      .title {
        height: 22px;
        font-size: 16px;
        font-weight: 700;
        color: #252b3a;
        line-height: 22px;
        display: flex;
        align-items: center;
        gap: 12px;

        .title-switch {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-weight: 400;
        }
      }
      .desc {
        margin-top: 4px;
        span {
          font-size: 14px;
          line-height: 20px;
          color: #71757f;
        }
      }
      .webhook-form {
        margin-top: 8px;
        &.el-form {
          background-color: #f9f9f9;
          padding: 30px 10px 10px 10px;
          border-radius: 8px;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);

          :deep .el-form-item {
            margin-bottom: 20px;

            .el-form-item__label {
              color: #333;
              font-weight: 600;
              font-size: 14px;
            }
          }
        }
        .action-container {
          flex-direction: column;
          display: flex;
          margin-left: 20px;
        }
        .event-container {
          display: flex;
          gap: 24px;
          align-items: center;
        }
      }
    }
  }
}
</style>
