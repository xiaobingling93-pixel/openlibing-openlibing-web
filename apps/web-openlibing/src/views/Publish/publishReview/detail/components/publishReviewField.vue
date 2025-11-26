<template>
  <div class="review-field-container">
    <div v-for="(field, index) in fieldList" :key="index" class="field">
      <fieldset class="fieldset">
        <legend class="legend">
          <div class="legend-label">{{ field.fieldName }}</div>
        </legend>
        <div class="fieldset-content">
          <publishTable
            :data-list="field.releaseFieldItemsList"
            :columns="fieldColumns"
            :hidePagination="true"
            @handleCellClick="handleCellClick"
          />
        </div>
      </fieldset>
    </div>
    <el-dialog
      v-model="showDialog"
      :destroy-on-close="true"
      :title="currentFieldItem.itemContent"
      :close-on-click-modal="false"
      width="600px"
      class="dialog-common"
    >
      <el-form
        :model="currentFieldItem"
        :rules="formRules"
        label-width="auto"
        label-position="top"
        class="form-common"
        ref="reviewFieldItemCommnetForm"
      >
        <el-form-item label="评审意见" prop="itemComment" class="row">
          <el-input
            v-model="currentFieldItem.itemComment"
            type="textarea"
            placeholder="请输入评审意见"
            :row="4"
          ></el-input>
        </el-form-item>
        <el-form-item label="评审结果" prop="itemStatus" class="row">
          <el-select
            v-model="currentFieldItem.itemStatus"
            clearable
            placeholder="请选择评审结果"
          >
            <template v-for="(option, key) in reviewStatusList">
              <el-option
                v-if="parseInt(key) > 0"
                :key="key"
                :label="option"
                :value="parseInt(key)"
              ></el-option>
            </template>
          </el-select>
        </el-form-item>
      </el-form>
      <div class="btns">
        <el-button
          type="primary"
          v-uem-record="{ operationModule: '保存评审结果' }"
          @click="submitComment"
        >
          保存
        </el-button>
        <el-button
          v-uem-record="{ operationModule: '取消修改评审结果' }"
          @click="showDialog = false"
        >
          取消
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import { onMounted, ref, toRefs, watch, reactive } from 'vue';
import { useAppStore } from '@/stores/app';
import publishTable from '../../components/publishTable.vue';
import { ElMessage } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
const emit = defineEmits(['refresh']);
const app = useAppStore();
const props = defineProps({
  dataList: {
    default: [],
  },
});

const { dataList } = toRefs(props);
import { savePublishFieldItemComment } from '@/api/api';

const fieldColumns = ref([
  {
    label: '序号',
    prop: 'num',
    width: 100,
  },
  {
    label: '评审项',
    prop: 'itemContent',
  },
  {
    label: '评审专家',
    prop: 'reviewerName',
  },
  {
    label: '评审结果',
    prop: 'status',
    type: 'txtColored',
    className: 'statusColor',
  },
  {
    label: '评审意见',
    prop: 'itemComment',
  },
  {
    label: '操作',
    prop: 'operation',
    fnName: 'openDialog',
    operationModule: '评审评审项',
  },
]);
const fieldList = ref([]);
const showDialog = ref(false);
const currentFieldItem = ref({
  id: null,
  itemComment: '',
  itemStatus: null,
});
const reviewFieldItemCommnetForm = ref<FormInstance>();
const formRules = reactive<FormRules<any>>({
  itemComment: [{ required: true, message: '请输入', trigger: 'blur' }],
  itemStatus: [{ required: true, message: '请选择', trigger: 'change' }],
});
const reviewStatusList = ref({
  0: '评审中',
  1: '通过',
  2: '驳回',
});
const statusColors = ref({
  评审中: 'lightBlue',
  驳回: 'red',
  通过: 'lightGreen',
});

const handleCellClick = (fnName, { prop, data }) => {
  const func = functionsMap[fnName];
  if (typeof func === 'function') {
    func(prop, data);
  }
};

const functionsMap = {
  openDialog: (prop, data) => {
    currentFieldItem.value = { ...data };
    currentFieldItem.value.itemStatus =
      currentFieldItem.value.itemStatus || null;
    showDialog.value = true;
  },
};

const submitComment = () => {
  if (!reviewFieldItemCommnetForm.value) {
    return;
  }
  reviewFieldItemCommnetForm.value.validate((valid) => {
    if (valid) {
      const { id, itemComment, itemStatus } = currentFieldItem.value;
      savePublishFieldItemComment({
        params: {
          projectId: app.projectInfo?.projectId,
        },
        data: {
          id,
          itemComment,
          itemStatus,
        },
      }).then((res) => {
        if (res.code === 200) {
          ElMessage({
            type: 'success',
            message: '已评审！',
          });
          showDialog.value = false;
          emit('refresh');
        }
      });
    }
  });
};

const formatDataList = () => {
  const data = dataList.value || [];
  data.forEach((field) => {
    if (field.releaseFieldItemsList) {
      field.releaseFieldItemsList.forEach((item, index) => {
        item.num = index + 1;
        item.operation =
          (item.itemStatus === 0 || item.itemStatus === 2) &&
          app.user.userName === item.reviewerName
            ? '评审'
            : null;
        item.status =
          reviewStatusList.value[item.itemStatus] || item.itemStatus;
        item.statusColor = statusColors.value[item.status] || 'lightBlue';
      });
    }
  });
  fieldList.value = data;
};

watch(
  () => dataList,
  () => {
    formatDataList();
  },
  {
    immediate: true,
    deep: true,
  },
);

onMounted(() => {});
</script>

<style lang="less" scoped>
.review-field-container {
  .fieldset {
    width: 100%;
    padding: 15px 20px;
    border: 1px solid #d9d9d9;
    border-radius: 4px;
    margin-bottom: 25px;
    .legend {
      display: flex;
      align-items: center;
      padding: 0 15px;
      .legend-label {
        color: #333333;
        font-weight: 700;
        display: flex;
        align-items: center;
      }
    }
  }
  .btns {
    margin-top: 30px;
    text-align: center;
  }
}
</style>
