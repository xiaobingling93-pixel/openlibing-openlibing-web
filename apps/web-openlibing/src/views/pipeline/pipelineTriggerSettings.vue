<script setup>
import { computed, onMounted, reactive, ref, toRefs, watch } from 'vue';

import emptyPic from '@/assets/images/common/no-data.png';
import { getTimeListWithDayjs, secondsToTime } from '@/utils/tools.ts';
import { CopyDocument, Delete, EditPen } from '@element-plus/icons-vue';
import { whenever } from '@vueuse/core';

const props = defineProps({
  pipelineDetailData: {
    type: Object,
  },
});
const { pipelineDetailData } = toRefs(props);
const activeName = ref('');
const scheduleTaskCollapsed = ref(false);
const activeSetting = ref('scheduleTask');
const handleActiveSetting = (setting) => {
  if (setting === 'scheduleTask') {
    scheduleTaskCollapsed.value = !scheduleTaskCollapsed.value;
  } else {
    activeSetting.value = setting;
    activeName.value = '';
  }
};
whenever(
  () => activeName.value,
  () => {
    activeSetting.value = 'scheduleTask';
  },
);
const scheduleTaskList = ref([]);
const concurrencyControl = reactive({
  concurrency_number: '',
  exceed_action: '',
});

const numberToWeekday = (numbers) => {
  const weekdayMap = {
    1: '周日',
    2: '周一',
    3: '周二',
    4: '周三',
    5: '周四',
    6: '周五',
    7: '周六',
  };

  const validNumbers = numbers
    .filter((num) => num >= 1 && num <= 7 && Number.isInteger(num))
    .sort((a, b) => a - b); // 从小到大排序

  const weekdays = validNumbers.map((num) => weekdayMap[num]);

  return weekdays.length > 0 ? `每${weekdays.join('、')}` : '';
};

const editFlag = ref(false);

const handleActiveTask = (item) => {
  activeName.value = item.id;
  taskForm.value = item;
};

const taskNameForm = ref(null);

const handleEditTaskName = () => {
  if (editFlag.value) {
    if (!taskNameForm.value) return;
    taskNameForm.value.validate((valid) => {
      if (valid) {
        editFlag.value = !editFlag.value;
      }
    });
  } else {
    editFlag.value = true;
  }
};

const taskForm = ref({
  name: '',
  enable: true,
  days_of_week: [2, 3, 4, 5, 6],
  timeSlot: ['00:00', '00:00'],
  intervalTime: '00:15:00',
});

const rules = {
  days_of_week: [
    { required: true, message: '请选择执行日', trigger: 'change' },
  ],
};

const nameRule = [
  {
    validator: (rule, value, callback) => {
      const otherNames = scheduleTaskList.value
        .filter((task) => task.id !== taskForm.value.id)
        .map((task) => task.name);

      if (otherNames.includes(value)) {
        callback(new Error('任务名重复'));
      } else {
        callback();
      }
    },
    trigger: ['change', 'blur'],
  },
];

const makeRange = (start, end) => {
  const result = [];
  for (let i = start; i <= end; i++) {
    result.push(i);
  }
  return result;
};

const disabledMinutes = (hour) => {
  if (hour === 0) {
    return makeRange(0, 14);
  }
};

const timeList = computed(() => {
  return getTimeListWithDayjs(
    taskForm.value.timeSlot,
    taskForm.value.intervalTime,
  );
});

const createScheduleTask = () => {
  const newTask = {
    type: 'periodic',
    enable: true,
    days_of_week: [2, 3, 4, 5, 6],
    interval_time: '900',
    interval_unit: 's',
    start_time: '00:00',
    end_time: '00:00',
    execution_plan_id: null,
    timeSlot: ['00:00', '00:00'],
    intervalTime: '00:15:00',
  };
  let maxNumber = 0;
  scheduleTaskList.value.forEach((task) => {
    // 匹配"定时任务_x"格式的名称
    const match = task.name?.match(/^定时任务_(\d+)$/);
    if (match) {
      const number = Number.parseInt(match[1], 10);
      // 更新最大序号
      if (number > maxNumber) {
        maxNumber = number;
      }
    }
  });

  const newNumber = maxNumber + 1;
  newTask.name = `定时任务_${newNumber}`;
  newTask.id = Date.now().toString();
  scheduleTaskList.value.push(newTask);

  // 只有一个定时任务时，默认选中第一个
  if (scheduleTaskList.value.length === 1) {
    handleActiveTask(newTask);
  }
};

const copyScheduleTask = (item) => {
  const { uuid, id, ...itemWithoutId } = item;
  const deepCopiedItem = JSON.parse(JSON.stringify(itemWithoutId));
  let maxNumber = 0;
  scheduleTaskList.value.forEach((task) => {
    // 匹配"定时任务_x"格式的名称
    const match = task.name?.match(/^定时任务_(\d+)$/);
    if (match) {
      const number = Number.parseInt(match[1], 10);
      // 更新最大序号
      if (number > maxNumber) {
        maxNumber = number;
      }
    }
  });

  const newNumber = maxNumber + 1;
  deepCopiedItem.name = `定时任务_${newNumber}`;
  deepCopiedItem.id = Date.now().toString();
  scheduleTaskList.value.push(deepCopiedItem);
};

const deleteScheduleTask = (item) => {
  if (!item || !item.id) {
    return;
  }

  scheduleTaskList.value = scheduleTaskList.value.filter(
    (task) => task.id !== item.id,
  );
  taskForm.value = scheduleTaskList.value[0] || {};
  activeName.value = scheduleTaskList.value[0]?.id || '';
};
const syncScheduleTaskSettings = (arr) => {
  const sourceList = arr || [];
  if (sourceList.length === 0) {
    return;
  }
  scheduleTaskList.value = sourceList.map((item) => {
    return {
      id: item.id || item.uuid,
      timeSlot: [item.start_time, item.end_time],
      intervalTime: secondsToTime(item.interval_time),
      ...item,
    };
  });
  activeName.value = scheduleTaskList.value[0].id || '';
  taskForm.value = scheduleTaskList.value[0] || {};
};
const syncConcurrencyControlSettings = (obj) => {
  const sourceObj = obj || {};
  const filtered = Object.fromEntries(
    Object.entries(sourceObj).filter(([key]) => key in concurrencyControl),
  );
  Object.assign(concurrencyControl, filtered);
};
watch(
  pipelineDetailData,
  (val) => {
    const { schedules, concurrency_control } = val ?? {};
    syncScheduleTaskSettings(schedules);
    syncConcurrencyControlSettings(concurrency_control);
  },
  { immediate: true },
);

onMounted(() => {});
defineExpose({
  scheduleTaskList,
  concurrencyControl,
});
</script>

<template>
  <div class="trigger-settings-container">
    <el-card shadow="never">
      <div class="wrapper">
        <div class="left-content">
          <div
            class="schedule-list-header-wrapper"
            @click="handleActiveSetting('scheduleTask')"
          >
            <div class="plan-item-title">定时任务</div>
            <el-icon
              class="m-icon-right"
              :class="{ down: scheduleTaskCollapsed === false }"
            >
              <ArrowRight />
            </el-icon>
          </div>
          <div
            class="schedule-tasks-wrapper"
            v-show="scheduleTaskCollapsed === false"
          >
            <div
              v-if="scheduleTaskList.length === 0"
              class="nodata-container mb-10"
            >
              <div><img class="no-data-pic" :src="emptyPic" /></div>
              <span>暂无任务</span>
              <span class="no-task-tip-create" @click="createScheduleTask"
                >创建定时任务</span
              >
            </div>
            <template v-else>
              <div
                v-for="scheduleItem in scheduleTaskList"
                :key="scheduleItem.id"
                class="task-wrapper"
                :class="{ active: activeName === scheduleItem.id }"
                @click="handleActiveTask(scheduleItem)"
              >
                <div class="name-isActive-wrapper">
                  <span class="task-name" :title="scheduleItem.name">{{
                    scheduleItem.name
                  }}</span>
                </div>
                <div class="right-icon-area">
                  <div class="status-tag">
                    <el-tag v-if="scheduleItem.enable" type="success">
                      已开启
                    </el-tag>
                    <el-tag v-else type="info">未开启</el-tag>
                  </div>
                  <span class="operate-container">
                    <el-tooltip
                      :show-after="500"
                      effect="dark"
                      content="更多操作"
                      placement="top"
                    >
                      <el-dropdown
                        placement="bottom"
                        trigger="click"
                        popper-class="custom-dropdown"
                      >
                        <el-icon size="18"><MoreFilled /></el-icon>
                        <template #dropdown>
                          <el-dropdown-menu>
                            <el-dropdown-item>
                              <el-button
                                text
                                v-uem-record="{
                                  operationModule: '复制定时任务',
                                }"
                                @click="copyScheduleTask(scheduleItem)"
                              >
                                复制
                              </el-button>
                            </el-dropdown-item>
                            <el-dropdown-item>
                              <el-button
                                text
                                v-uem-record="{
                                  operationModule: '删除定时任务',
                                }"
                                @click="deleteScheduleTask(scheduleItem)"
                              >
                                删除
                              </el-button>
                            </el-dropdown-item>
                          </el-dropdown-menu>
                        </template>
                      </el-dropdown>
                    </el-tooltip>
                  </span>
                </div>
              </div>
              <div class="add-schedule-btn-wrapper">
                <span class="operate-container" @click="createScheduleTask">
                  <el-icon><Plus /></el-icon>
                  <span style="margin-left: 8px">添加定时任务</span>
                </span>
              </div>
            </template>
          </div>
          <div
            class="schedule-list-header-wrapper"
            :class="{ active: activeSetting === 'concurrencyControl' }"
            @click="handleActiveSetting('concurrencyControl')"
          >
            <div class="plan-item-title">并发策略</div>
          </div>
        </div>
        <div v-if="activeName" class="right-content">
          <div class="right-top-content">
            <div class="task-info-content-right">
              <div class="task-info-name-wrapper">
                <div class="task-info-name">
                  <div
                    v-if="!editFlag"
                    class="task-name"
                    :title="taskForm.name"
                  >
                    {{ taskForm.name }}
                  </div>
                  <div v-else>
                    <el-form
                      :model="taskForm"
                      @submit.prevent
                      ref="taskNameForm"
                    >
                      <el-form-item required prop="name" :rules="nameRule">
                        <el-input
                          v-focus
                          v-model="taskForm.name"
                          @blur="handleEditTaskName"
                        />
                      </el-form-item>
                    </el-form>
                  </div>
                </div>
                <div class="task-info-name-edit">
                  <el-tooltip
                    :show-after="500"
                    effect="dark"
                    content="编辑"
                    placement="top"
                  >
                    <el-button
                      text
                      :icon="EditPen"
                      @click="handleEditTaskName"
                    />
                  </el-tooltip>
                </div>
              </div>
              <div class="content-tip">按照配置定时触发流水线运行</div>
            </div>
            <div class="content-icon">
              <span>
                <el-tooltip
                  :show-after="500"
                  effect="dark"
                  content="删除"
                  placement="top"
                >
                  <el-button
                    text
                    :icon="Delete"
                    @click="deleteScheduleTask(taskForm)"
                  />
                </el-tooltip>
              </span>
              <span>
                <el-tooltip
                  :show-after="500"
                  effect="dark"
                  content="复制"
                  placement="top"
                >
                  <el-button
                    text
                    :icon="CopyDocument"
                    @click="copyScheduleTask(taskForm)"
                  />
                </el-tooltip>
              </span>
            </div>
          </div>
          <div class="line"></div>
          <div class="right-main-content">
            <div class="form-wrapper">
              <el-form
                :model="taskForm"
                label-width="auto"
                label-position="top"
                :rules="rules"
              >
                <el-form-item label="启用定时执行" required>
                  <el-switch v-model="taskForm.enable" />
                </el-form-item>
                <el-form-item label="执行日" required prop="days_of_week">
                  <el-checkbox-group v-model="taskForm.days_of_week">
                    <el-checkbox :value="1" name="days_of_week">
                      周日
                    </el-checkbox>
                    <el-checkbox :value="2" name="days_of_week">
                      周一
                    </el-checkbox>
                    <el-checkbox :value="3" name="days_of_week">
                      周二
                    </el-checkbox>
                    <el-checkbox :value="4" name="days_of_week">
                      周三
                    </el-checkbox>
                    <el-checkbox :value="5" name="days_of_week">
                      周四
                    </el-checkbox>
                    <el-checkbox :value="6" name="days_of_week">
                      周五
                    </el-checkbox>
                    <el-checkbox :value="7" name="days_of_week">
                      周六
                    </el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
                <el-form-item label="时间段" required style="width: 300px">
                  <el-time-picker
                    v-model="taskForm.timeSlot"
                    is-range
                    range-separator="至"
                    format="HH:mm"
                    value-format="HH:mm"
                    :clearable="false"
                  />
                </el-form-item>
                <el-form-item label="间隔时间" style="width: 150px">
                  <el-time-picker
                    v-model="taskForm.intervalTime"
                    format="HH:mm:ss"
                    value-format="HH:mm:ss"
                    :clearable="false"
                    :disabled-minutes="disabledMinutes"
                  />
                </el-form-item>
                <div
                  v-if="taskForm.days_of_week.length > 0"
                  class="overview-show"
                >
                  <div class="show-title">流水线触发时间总览</div>
                  <div class="day-list">
                    {{ numberToWeekday(taskForm.days_of_week) }}
                  </div>
                  <div class="time-list">
                    <span class="time-show" v-for="time in timeList">{{
                      time
                    }}</span>
                  </div>
                </div>
              </el-form>
            </div>
          </div>
        </div>
        <div
          v-else-if="activeSetting === 'concurrencyControl'"
          class="right-content"
        >
          <div class="right-top-content">
            <div class="task-info-content-right">
              <div class="task-info-name-wrapper">
                <div class="task-info-name">
                  <div class="task-name">并发策略</div>
                </div>
              </div>
              <div class="content-tip">
                本条流水线允许同时处于运行中和暂停时的流水线最大实例个数
              </div>
            </div>
          </div>
          <div class="line"></div>
          <div class="right-main-content">
            <div class="form-wrapper">
              <el-form
                @submit.prevent
                :model="concurrencyControl"
                label-width="auto"
                label-position="top"
              >
                <el-form-item label="并发个数" required>
                  <el-input-number
                    v-model="concurrencyControl.concurrency_number"
                    :min="0"
                    :max="100"
                    controls-position="right"
                    style="width: 120px"
                  />
                </el-form-item>
                <el-form-item label="超过并发后执行策略" required>
                  <el-radio-group v-model="concurrencyControl.exceed_action">
                    <el-radio value="QUEUE" size="large">排队等待</el-radio>
                    <el-radio value="ABORT" size="large">忽略不执行</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-form>
            </div>
          </div>
        </div>
        <div v-else class="no-task-no-event">
          <div><img style="width: 300px" :src="emptyPic" /></div>
          <div>暂无数据</div>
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

        &.active {
          background-color: #e9edfa;
        }

        .plan-item-title {
          height: 22px;
          font-size: 14px;
          font-weight: 700;
          color: #252b3a;
          line-height: 22px;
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

          .overview-show {
            width: 95%;
            background: #f6f6f8;
            border: 8px;
            padding: 12px 16px;
            margin-bottom: 12px;
            border-radius: 8px;

            .show-title {
              font-size: 14px;
              color: #252b3a;
            }

            .day-list {
              margin-top: 12px;
              font-size: 12px;
              color: #252b3a;
            }

            .time-list {
              margin-top: 12px;
              display: flex;
              flex-wrap: wrap;

              .time-show {
                display: inline-block;
                padding: 2px;
                width: 50px;
                text-align: center;
                margin-bottom: 8px;
                margin-right: 8px;
                color: #526ecc;
                border-radius: 4px;
                background: #e9edfa;
              }
            }
          }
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
.custom-dropdown.el-popper {
  padding: 5px 8px;
  .el-dropdown-menu__item {
    border-radius: 6px;
    padding: 2px 16px;
    .el-button {
      color: #333333;
      padding: 0;
      &.is-disabled {
        color: #b9b9b9;
      }
      &:hover {
        background-color: transparent;
      }
    }
  }
}
</style>
