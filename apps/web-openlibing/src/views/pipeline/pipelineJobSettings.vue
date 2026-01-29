<script setup>
import { computed, onMounted, reactive, ref, toRefs, watch } from 'vue';

import { getPinelineJobTypesAxios } from '@/api/api';
import emptyPic from '@/assets/images/common/no-data.png';

const props = defineProps({
  pipelineDetailData: {
    type: Object,
  },
  currentPipelineRunDetail: {
    type: Object,
  },
});
const { pipelineDetailData, currentPipelineRunDetail } = toRefs(props);
const PRINT_TYPE_STAGE = 'pipelineTablePrintType';
const jobList = ref([]);
const jobConfig = reactive({});
const activeStage = ref('');
const selectStageJob = ref([]);
const handleActiveStage = (job) => {
  activeStage.value = job.stage.id;
  selectStageJob.value = job.jobs;
};
const showScheduleTaskList = ref(true);
const handleShowScheduleTaskList = () => {
  showScheduleTaskList.value = !showScheduleTaskList.value;
};
const pipelineTablePrintType = ref('2');
const activeStageName = computed(() => {
  return (
    jobList.value.find((item) => item.stage.id === activeStage.value)?.stage
      .name || ''
  );
});
const jobTypes = ref([]);
const getPinelineJobTypes = () => {
  getPinelineJobTypesAxios().then((res) => {
    const { code, data, msg } = res;
    if (code === 200) {
      jobTypes.value =
        data.map((v) => ({ jobTypeCode: v.code, jobTypeName: v.nameCn })) || [];
    } else {
      ElMessage({ message: msg || '异常', type: 'error' });
    }
  });
};
const findJob = (selectJob) => {
  const find = jobTypes.value.find((v) => v.jobTypeCode === selectJob);
  return find
    ? { jobTypeCode: selectJob, jobTypeName: find.jobTypeName }
    : { jobTypeCode: '-1', jobTypeName: selectJob };
};
const pipelineJobTypes = computed(() => {
  const arr = Object.entries(jobConfig).map(([key, value]) => {
    const { jobTypeCode, jobTypeName } = findJob(value);
    return {
      jobIdentifier: key,
      jobTypeCode,
      jobTypeName,
    };
  });
  return arr;
});
watch(
  () => pipelineDetailData.value,
  (val) => {
    const pipelineJobTypes = val?.pipelineJobTypes ?? [];
    const obj = Object.fromEntries(
      pipelineJobTypes.map((item) => [
        item.jobIdentifier,
        item.jobTypeCode === '-1' ? item.jobTypeName : item.jobTypeCode,
      ]),
    );
    // 获取任务全集
    jobList.value =
      currentPipelineRunDetail.value.stages?.map((item) => ({
        stage: { id: item.identifier, name: item.name },
        jobs: item.jobs.map((v) => ({ id: v.identifier, name: v.name })),
      })) ?? [];
    // 数组转对象
    const jobMap = jobList.value
      .flatMap((v) => v.jobs)
      .map((v) => v.id)
      .reduce((acc, cur) => {
        acc[cur] = '';
        return acc;
      }, {});
    // 初始化表单
    Object.assign(jobConfig, jobMap, obj);
    if (jobList.value.length > 0) {
      handleActiveStage(jobList.value[0]);
    } else {
      activeStage.value = '';
    }
    pipelineTablePrintType.value = val?.pipelineTablePrintType ?? '2';
  },
  {
    immediate: true,
  },
);
onMounted(() => {
  getPinelineJobTypes();
});
defineExpose({ pipelineJobTypes, pipelineTablePrintType });
</script>

<template>
  <div class="trigger-settings-container">
    <el-card shadow="never">
      <div class="wrapper">
        <div class="left-content">
          <div
            class="schedule-list-header-wrapper"
            @click="handleShowScheduleTaskList"
          >
            <div class="plan-item-title">
              任务阶段
              <el-tooltip effect="dark" placement="top">
                <template #content>
                  <span>
                    根据流水线各任务阶段配置的报告类别在PR评论区打印流水线报告，
                  </span>
                  <a
                    class="help-link"
                    href="/helpCenter?id=64"
                    target="_blank"
                    @click.stop
                  >
                    帮助文档
                  </a>
                </template>
                <a
                  class="help-link"
                  href="/helpCenter?id=64"
                  target="_blank"
                  @click.stop
                >
                  <el-icon class="help-icon"><QuestionFilled /></el-icon>
                </a>
              </el-tooltip>
            </div>
            <el-icon
              class="m-icon-right"
              :class="{ down: showScheduleTaskList }"
            >
              <ArrowRight />
            </el-icon>
          </div>
          <div class="schedule-tasks-wrapper" v-show="showScheduleTaskList">
            <div v-if="jobList.length > 0">
              <div
                class="task-wrapper"
                :class="{ active: activeStage === job.stage.id }"
                v-for="job in jobList"
                :key="job.stage.id"
                @click="handleActiveStage(job)"
              >
                <div class="name-isActive-wrapper">
                  <span class="task-name" :title="job.stage.name">{{
                    job.stage.name
                  }}</span>
                </div>
              </div>
            </div>
            <div v-else class="nodata-container">
              <div><img class="no-data-pic" :src="emptyPic" /></div>
              <span>暂无流水线阶段</span>
            </div>
          </div>
          <div
            class="schedule-list-header-wrapper"
            :class="{ active: activeStage === PRINT_TYPE_STAGE }"
            @click="activeStage = PRINT_TYPE_STAGE"
          >
            <div class="plan-item-title">输出方式</div>
          </div>
        </div>
        <div v-if="activeStage === PRINT_TYPE_STAGE" class="right-content">
          <div class="right-top-content">
            <div class="task-info-content-right">
              <div class="task-info-name-wrapper">
                <div class="task-info-name">
                  <div class="task-name">输出方式</div>
                </div>
              </div>
              <div class="content-tip">配置流水线报告在PR评论区的输出方式</div>
            </div>
          </div>
          <div class="line"></div>
          <div class="right-main-content">
            <div class="form-wrapper">
              <el-form label-width="auto" label-position="top">
                <el-form-item label="PR评论打印方式" required>
                  <el-radio-group
                    v-model="pipelineTablePrintType"
                    class="print-type-radio"
                  >
                    <el-radio label="2">
                      每次流水线执行时新增一条PR评论报告
                    </el-radio>
                    <el-radio label="1">
                      代码仓PR创建时立即发送评论报告，后续始终更新（需要开启WebHook功能）
                    </el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-form>
            </div>
          </div>
        </div>
        <div v-else-if="activeStage" class="right-content">
          <div class="right-top-content">
            <div class="task-info-content-right">
              <div class="task-info-name-wrapper">
                <div class="task-info-name">
                  <div class="task-name">{{ activeStageName }}</div>
                </div>
              </div>
              <div class="content-tip">
                根据任务配置报告类别，在PR评论区输出流水线报告
              </div>
            </div>
          </div>
          <div class="line"></div>
          <div class="right-main-content">
            <div class="form-wrapper">
              <el-form
                :model="jobConfig"
                label-width="auto"
                style="max-width: 600px"
                label-position="left"
              >
                <el-form-item
                  v-for="job in selectStageJob"
                  :key="job.id"
                  :label="job.name"
                >
                  <el-select
                    v-model="jobConfig[job.id]"
                    placeholder=""
                    clearable
                    allow-create
                    filterable
                    default-first-option
                  >
                    <el-option
                      v-for="jobType in jobTypes"
                      :key="jobType.jobTypeCode"
                      :label="jobType.jobTypeName"
                      :value="jobType.jobTypeCode"
                    />
                  </el-select>
                </el-form-item>
              </el-form>
            </div>
          </div>
        </div>
        <div v-else class="no-task-no-event">
          <div><img style="width: 300px" :src="emptyPic" /></div>
          <div>暂无阶段任务</div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<style lang="less" scoped>
.trigger-settings-container {
  padding: 15px;
  background-color: #f6f6f8;

  :deep .el-card__body {
    padding: 0;
  }

  .wrapper {
    height: 100%;
    display: flex;
    min-height: 650px;

    .left-content {
      max-height: 100%;
      width: 360px;
      overflow-y: auto;
      overflow-x: hidden;
      display: flex;
      flex-direction: column;
      padding: 12px;
      border-right: 1px solid #adb0b8;
      box-shadow: 0 0 !important;
      border-radius: 2px 0 0 2px !important;

      .schedule-list-header-wrapper {
        display: flex;
        justify-content: space-between;
        width: 100%;
        padding: 12px 8px;
        border-radius: 2px;
        cursor: pointer;

        &:hover {
          cursor: pointer;
          background: #f2f5fc;
        }

        .plan-item-title {
          height: 22px;
          font-size: 14px;
          font-weight: 700;
          color: #252b3a;
          line-height: 22px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .m-icon-right {
          font-size: 16px;
          color: #252b3a;
          cursor: pointer;
          transition: transform 0.25s ease-out;

          &.down {
            transform: rotate(90deg);
          }
        }
      }

      .schedule-tasks-wrapper {
        .task-wrapper {
          display: flex;
          align-items: center;
          justify-content: space-between;
          cursor: pointer;
          width: 100%;
          font-weight: 400;
          color: #252b3a;
          margin-bottom: 4px;
          border-radius: 4px;
          position: relative;
          padding: 8px 20px;

          &.active {
            background-color: #e9edfa;

            .task-name {
              font-weight: 700;
            }
          }

          &:hover {
            cursor: pointer;
            background: #f2f5fc;
          }

          .name-isActive-wrapper {
            max-width: calc(100% - 105px);
            display: flex;

            .task-name {
              font-size: 14px;
              line-height: 24px;
              display: inline-block;
              padding-right: 8px;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }
          }

          .right-icon-area {
            display: flex;
            align-items: center;

            .status-tag {
              display: inline-block;
              overflow: hidden;
              width: 56px;
              height: 24px;
            }

            .operate-container {
              display: inline-block;
              text-align: center;
              margin-left: 8px;
              border-radius: 4px;
            }
          }
        }

        .add-schedule-btn-wrapper {
          margin: 8px 0 8px 8px;

          .operate-container {
            min-width: 32px;
            min-height: 32px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            border-radius: 4px;
            padding: 0 8px;

            &:hover {
              background-color: #f2f5fc;
            }
          }
        }

        .nodata-container {
          text-align: center;

          .no-data-pic {
            width: 150px;
          }

          .no-task-tip-create {
            color: #5e7ce0;
            cursor: pointer;
            margin: 0 0 0 4px;
          }
        }
      }
    }

    .right-content {
      max-height: 100%;
      width: calc(100% - 360px);
      display: flex;
      padding: 0;
      flex-direction: column;
      overflow: hidden;

      .right-top-content {
        margin: 15px 0 0 20px;
        display: flex;
        align-items: center;
        height: 60px;

        .task-info-content-right {
          padding-left: 8px;
          width: calc(100% - 100px);

          .task-info-name-wrapper {
            display: flex;
            flex-direction: row;
            position: relative;
            width: 100%;

            .task-info-name {
              max-width: 420px;
              min-width: 80px;
              height: 32px;
              font-size: 18px;
              font-weight: 400;
              text-align: left;
              color: #252b3a;
              line-height: 26px;

              .task-name {
                height: 32px;
                line-height: 32px;
                max-width: 390px;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
              }
            }

            .task-info-name-edit {
              width: 32px;
              height: 32px;
            }
          }

          .content-tip {
            width: 600px;
            height: 22px;
            font-size: 14px;
            font-weight: 400;
            text-align: left;
            color: #71757f;
            line-height: 22px;
            margin: 12px 0 0;
          }
        }

        .content-icon {
          margin: 0 20px 20px auto;
          display: flex;
        }
      }

      .line {
        width: 100%;
        height: 1px;
        background-color: #adb0b8;
        margin-top: 20px;
      }

      .right-main-content {
        overflow-x: hidden;
        overflow-y: scroll;
        height: calc(100% - 96px);
        width: 100%;

        .form-wrapper {
          padding: 20px 0 0 20px;
        }
      }
    }

    .no-task-no-event {
      width: calc(100% - 360px);
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      padding: 30px 0;
    }
  }
}

.help-link {
  display: inline-flex;
  align-items: center;
  color: var(--el-color-primary);
}

.help-icon {
  font-size: 14px;
}

.print-type-radio {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-start;
}
</style>
