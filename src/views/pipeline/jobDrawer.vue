<template>
  <el-drawer
    v-model="showLogDrawer"
    class="job-drawer-container"
    size="90%"
    destroy-on-close
    @close="closeDrawer"
  >
    <template #header>
      <div class="task-name">{{ jobData.name }}</div>
    </template>
    <template #default>
      <div v-loading="drawerLoading">
        <el-tabs v-model="activeName">
          <el-tab-pane label="任务日志" name="log">
            <div class="log-container">
              <div class="left-content">
                <div class="step-node active">
                  <div class="step-decoration">
                    <div class="step-number" :class="getClassName(jobData.status)">1</div>
                  </div>
                  <div class="step-content">
                    <div class="step-name">{{ jobData.name }}</div>
                    <div class="running-time">
                      {{ convertSecondsToHMS(jobData.start_time, jobData.end_time) }}
                    </div>
                  </div>
                </div>
              </div>
              <div ref="editorContainer" class="log-content"></div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </template>
  </el-drawer>
</template>

<script setup>
import { ref, toRefs, onMounted, computed, watch, onUnmounted, nextTick } from 'vue';
import * as monaco from 'monaco-editor';
import { convertSecondsToHMS, getClassName } from '@/utils/tools';
import { getPipelineLogsAxios } from '@/api/api';
import { useAppStore } from '@/stores/app';

const app = useAppStore();
const props = defineProps(['jobData', 'pipelineRunIdDetail']);
const { jobData, pipelineRunIdDetail } = toRefs(props);
const showLogDrawer = ref(false);
const logData = ref('');
const drawerLoading = ref(false);
const activeName = ref('log');
const editorContainer = ref(null);

const showDrawer = () => {
  showLogDrawer.value = true;
  drawerLoading.value = true;
  nextTick(() => {
    getPipelineLogsAxios(
      {
        data: {
          pipelineId: pipelineRunIdDetail.value.pipeline_id,
          pipelineRunId: pipelineRunIdDetail.value.id,
          jobRunId: jobData.value.id,
          stepRunId: jobData.value.steps?.[0].id,
        },
      },
      {
        restfulParams: {
          projectId: app.projectInfo?.projectId,
        },
      },
    )
      .then(res => {
        logData.value = res.data?.log || '';
        monaco.editor.create(editorContainer.value, {
          value: logData.value,
          language: 'plaintext',
          theme: 'vs-dark',
          automaticLayout: true, // 自动适应容器大小
          readOnly: true, // 设置为只读模式
        });
      })
      .finally(() => {
        drawerLoading.value = false;
      });
  });
};

const closeDrawer = () => {
  logData.value = '';
};

onMounted(() => {});

defineExpose({
  showDrawer,
});
</script>

<style lang="less" scoped>
.job-drawer-container {
  .task-name {
    font-size: 20px;
    font-weight: 700;
    color: #252b3a;
    line-height: 28px;
  }

  .log-container {
    display: flex;
    height: calc(100vh - 145px);

    .left-content {
      width: 288px;
      height: 100%;
      overflow: auto;
      margin-right: 20px;
      margin-top: 16px;

      .step-node {
        display: flex;
        align-items: center;
        width: 288px;
        height: 36px;
        padding-left: 12px;
        padding-right: 8px;
        border-radius: 2px;
        user-select: none;

        &.active {
          background-color: #e9edfa;
          font-weight: 700;
        }

        .step-decoration {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;

          .step-number {
            display: inline-block;
            width: 14px;
            height: 14px;
            line-height: 14px;
            background: #5e7ce0;
            color: #fff;
            border-radius: 50%;
            position: relative;
            text-align: center;
            vertical-align: middle;
            font-size: 12px;

            &.completed {
              background: #3dcca6;
            }

            &.failed {
              background: #f66f6a;
            }

            &.running {
              background: #5e7ce0;
            }
          }
        }

        .step-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 250px;
          height: 36px;
          padding: 0 12px;
          border-radius: 2px;
          color: #252b3a;

          .step-name {
            font-size: 14px;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
          }
          .running-time {
            font-size: 14px;
            margin: 0 10px;
          }
        }
      }
    }

    .log-content {
      flex-grow: 1;
      overflow: hidden;
      overflow-y: auto;
      //   background: black;
      height: 100%;
      position: relative;
    }
  }
}
</style>
