<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue';

import { batchUpdateRepo } from '@/api/api';
import { Delete, QuestionFilled } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

const props = defineProps({
  modelValue: Boolean,
  title: {
    type: String,
    default: '批量编辑属性',
  },
  selectedList: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(['update:modelValue', 'success']);

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
});
const loading = ref(false);
const selectedKeys = ref([]);
const formValues = reactive({});
const formRef = ref();
const schema = ref([
  {
    key: 'accessToken',
    label: '公共账号令牌',
    type: 'input',
    desc: '该令牌为代码仓机器人账号，用来打印评论、标签等信息，未配置时自动使用项目配置的公共账号',
    isEditKey: 'isEditAccessToken',
    componentProps: {
      type: 'password',
      clearable: true,
      autocomplete: 'new-password',
      showPassword: true,
      name: 'new-password',
      inputmode: 'text',
      placeholder: '请输入令牌，输入为空将清除令牌',
    },
  },
]);
const schemaMap = computed(() => {
  const map = {};
  schema.value.forEach((item) => {
    map[item.key] = item;
  });
  return map;
});

const isAllSelected = computed(
  () => selectedKeys.value.length === schema.value.length,
);

onMounted(() => {});

watch(selectedKeys, (newVal, oldVal) => {
  const added = newVal.filter((k) => !oldVal.includes(k));
  const removed = oldVal.filter((k) => !newVal.includes(k));

  added.forEach((key) => {
    if (!(key in formValues)) {
      formValues[key] = getDefaultValue(schemaMap.value[key]);
    }
  });

  removed.forEach((key) => {
    if (key in formValues) {
      formValues[key] = getDefaultValue(schemaMap.value[key]);
    }
  });
});

function getComponent(field) {
  switch (field.type) {
    case 'date': {
      return 'el-date-picker';
    }
    case 'input': {
      return 'el-input';
    }
    case 'number': {
      return 'el-input-number';
    }
    case 'select': {
      return 'el-select';
    }
    case 'switch': {
      return 'el-switch';
    }
    default: {
      return 'el-input';
    }
  }
}

function getDefaultValue(field) {
  switch (field?.type) {
    case 'date':
    case 'input': {
      return '';
    }
    case 'number': {
      return null;
    }
    case 'switch': {
      return false;
    }
    default: {
      return undefined;
    }
  }
}

function handleClose() {
  visible.value = false;
}

function toggleSelectAll() {
  selectedKeys.value = isAllSelected.value
    ? []
    : schema.value.map((s) => s.key);
}

function removeField(key) {
  selectedKeys.value = selectedKeys.value.filter((k) => k !== key);
}

async function confirm() {
  const repoDTO = {};
  const isEditField = {};
  selectedKeys.value.forEach((key) => {
    repoDTO[key] = formValues[key];
    isEditField[schemaMap.value[key].isEditKey] = true;
  });

  if (Object.keys(repoDTO).length === 0) {
    ElMessage.warning('请先选择需要编辑的字段');
    return;
  }
  const repoIds = props.selectedList.map((select) => select.repoId);
  loading.value = true;
  batchUpdateRepo({
    data: {
      repoIds,
      repoDTO,
      ...isEditField,
    },
  })
    .then((res) => {
      const { code } = res;
      if (code === 200) {
        ElMessage.success('批量修改成功');
        emit('success');
        visible.value = false;
      } else {
        ElMessage.error('批量修改失败');
      }
    })
    .catch(() => {
      ElMessage.error('批量修改失败');
    })
    .finally(() => {
      loading.value = false;
    });
}
</script>

<template>
  <el-dialog
    :model-value="visible"
    :title="title"
    width="50%"
    @close="handleClose"
    class="dialog-common"
  >
    <div class="dialog-body" v-loading="loading">
      <!-- 左侧属性选择 -->
      <div class="left">
        <div class="header">
          <span>可选字段</span>
          <div>
            <el-button text size="small" @click="toggleSelectAll">
              {{ isAllSelected ? '取消全选' : '全选' }}
            </el-button>
          </div>
        </div>
        <div class="col-scroll">
          <el-checkbox-group v-model="selectedKeys" class="field-list">
            <el-checkbox
              v-for="item in schema"
              :key="item.key"
              :label="item.key"
              :value="item.key"
              class="field-item"
            >
              {{ item.label }}
            </el-checkbox>
          </el-checkbox-group>
        </div>
      </div>

      <!-- 右侧编辑区 -->
      <div class="right">
        <div class="header">
          <span>已选字段</span>
        </div>
        <div class="col-scroll">
          <el-form
            ref="formRef"
            :model="formValues"
            label-width="auto"
            autocomplete="off"
            label-position="left"
          >
            <template v-if="selectedKeys.length > 0">
              <div
                v-for="key in selectedKeys"
                :key="key"
                class="form-item-wrap"
              >
                <el-form-item :label="schemaMap[key].label">
                  <template #label v-if="schemaMap[key].desc">
                    <div>
                      <span>{{ schemaMap[key].label }}</span>
                      <el-tooltip trigger="hover" placement="right">
                        <template #content>
                          {{ schemaMap[key].desc }}
                        </template>
                        <el-icon
                          style="position: relative; top: 2px; left: 5px"
                          color="#73767a"
                        >
                          <QuestionFilled />
                        </el-icon>
                      </el-tooltip>
                    </div>
                  </template>
                  <div class="input-with-icon">
                    <component
                      :is="getComponent(schemaMap[key])"
                      v-model="formValues[key]"
                      v-bind="schemaMap[key].componentProps || {}"
                      class="flex-input"
                    >
                      <template v-if="schemaMap[key].type === 'select'">
                        <el-option
                          v-for="opt in schemaMap[key].options || []"
                          :key="opt.value"
                          :label="opt.label"
                          :value="opt.value"
                        />
                      </template>
                    </component>
                    <el-icon class="remove-icon" @click="removeField(key)">
                      <Delete />
                    </el-icon>
                  </div>
                </el-form-item>
              </div>
            </template>
            <div v-else class="empty">请选择左侧字段进行编辑</div>
          </el-form>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button
          type="primary"
          @click="confirm"
          :disabled="selectedKeys.length === 0"
        >
          保存
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style lang="less" scoped>
.dialog-body {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 16px;
  overflow: hidden;

  .left,
  .right {
    border: 1px solid var(--el-border-color);
    border-radius: 8px;
    padding: 12px;
    display: flex;
    flex-direction: column;
    min-height: calc(40vh - 40px);
    max-height: calc(100vh - 40px);

    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-weight: 600;
      margin-bottom: 8px;
      height: 24px;
      white-space: nowrap;
    }

    .col-scroll {
      flex: 1 1 auto;
      min-height: 0;
      overflow: auto;
      padding: 4px 8px;
    }
  }

  .field-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .field-item {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    :deep(.el-checkbox__label) {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .form-item-wrap {
    margin-bottom: 8px;

    .input-with-icon {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;

      .flex-input {
        flex: 1;
      }

      .remove-icon {
        cursor: pointer;
        color: var(--el-text-color-secondary);
        font-size: 16px;
        transition: color 0.2s;

        &:hover {
          color: var(--el-color-danger);
        }
      }
    }

    .el-form-item {
      margin-bottom: 0;
    }
  }

  .empty {
    color: var(--el-text-color-secondary);
    text-align: center;
    padding: 60px 0;
  }

  .footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }
}
</style>
