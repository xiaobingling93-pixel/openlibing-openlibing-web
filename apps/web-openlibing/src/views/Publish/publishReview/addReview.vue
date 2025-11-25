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
      <el-form-item label="发布模板" prop="templateId" class="row">
        <el-select
          v-model="formInfo.templateId"
          filterable
          placeholder="请选择"
        >
          <el-option
            v-for="item in templateList"
            :key="item.id"
            :label="item.templateName"
            :value="item.id"
          />
        </el-select>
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
import { ref, toRefs, reactive, watch, onMounted } from 'vue';
import { useAppStore } from '@/stores/app';
const props = defineProps(['currentReview', 'dialogType']);
const { currentReview, dialogType } = toRefs(props);
const emit = defineEmits(['refresh', 'cancel']);
import {
  addPublishReview,
  updatePublishReview,
  getPublishReviewTemplateData,
} from '@/api/api';
const app = useAppStore();
import { ElMessage } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';

const formInfo = ref({
  id: null,
  productName: '',
  productVersion: '',
  templateId: '',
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
    templateId,
  } = formInfo.value;
  addPublishReview({
    params: {
      projectId: app.projectInfo?.projectId,
    },
    data: {
      productName,
      productVersion,
      templateId,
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

const handleUpdate = () => {
  const {
    productName,
    productVersion,
    templateId,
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
      templateId,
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

