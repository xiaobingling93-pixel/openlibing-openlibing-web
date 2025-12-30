<template>
  <div class="add-review-container">
    <el-form
      ref="addReviewFormRef"
      :model="formInfo"
      :rules="formRules"
      label-width="auto"
      status-icon
      label-position="top"
      class="form-common"
    >
      <el-form-item label="产品名称" prop="productName">
        <el-input v-model="formInfo.productName" placeholder="请输入" />
      </el-form-item>
      <el-form-item label="版本号" prop="productVersion">
        <el-input v-model="formInfo.productVersion" placeholder="请输入" />
      </el-form-item>
    </el-form>

    <div class="dialog-btns">
      <el-button
        type="primary"
        v-uem-record="{ operationModule: '添加发布评审' }"
        @click="saveInfo"
      >
        确定
      </el-button>
      <el-button
        v-uem-record="{ operationModule: '取消添加/修改发布评审' }"
        @click="cancel"
      >
        取消
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus';

import { onMounted, reactive, ref, toRefs, watch } from 'vue';

import {
  addPublishReview,
  getPublishReviewTemplateData,
  updatePublishReview,
} from '@/api/api';
import { useAppStore } from '@/stores/app';
import { ElMessage } from 'element-plus';

const props = defineProps(['currentReview', 'dialogType']);
const emit = defineEmits(['refresh', 'cancel']);
const { currentReview, dialogType } = toRefs(props);
const app = useAppStore();

const formInfo = ref({
  id: null,
  productName: '',
  productVersion: '',
});
const addReviewFormRef = ref<FormInstance>();
const formRules = reactive<FormRules<any>>({
  productName: [{ required: true, message: '请输入', trigger: 'blur' }],
  productVersion: [{ required: true, message: '请输入', trigger: 'blur' }],
});
const templateList = ref([]);

const cancel = () => {
  emit('cancel');
};

const getTemplateData = () => {
  getPublishReviewTemplateData(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {
        pageNum: 1,
        pageSize: 100,
        groupId: '',
        templateName: '',
      },
    },
  )
    .then((res) => {
      const { code, data } = res;
      if (code === 200) {
        const { list, total } = data;
        templateList.value = list;
      }
    })
};

const saveInfo = () => {
  if (!addReviewFormRef.value) {
    return;
  }
  addReviewFormRef.value.validate((valid) => {
    if (valid) {
      if(dialogType.value === 'reviewAdd') {
        handleAdd();
      } else {
        handleUpdate();
      }
    }
  });
};

const handleAdd = () => {
  const {
    productName,
    productVersion,
  } = formInfo.value;
  addPublishReview({
    params: {
      projectId: app.projectInfo?.projectId,
    },
    data: {
      productName,
      productVersion,
    },
  }).then((res) => {
    if (res.code === 200) {
      ElMessage({
        type: 'success',
        message: '添加成功',
      });
      emit('refresh', res.data);
    }
  });
};

const handleUpdate = () => {
  const {
    productName,
    productVersion,
    id,
  } = formInfo.value;
  updatePublishReview({
    params: {
      projectId: app.projectInfo?.projectId,
    },
    data: {
      id,
      productName,
      productVersion,
    },
  }).then((res) => {
    if (res.code === 200) {
      ElMessage({
        type: 'success',
        message: '添加成功',
      });
      emit('refresh', res.result);
    }
  });
};

watch(
  () => currentReview.value,
  () => {
    formInfo.value = {
      ...currentReview.value
    };
  },
  {
    immediate: true,
  },
);
onMounted(() => {
  getTemplateData();
})
</script>

