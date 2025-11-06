<template>
  <div class="bulletin-detail-container">
    <el-form
      ref="bulletinDetailFormRef"
      :model="formInfo"
      :rules="formRules"
      label-width="auto"
      class="demo-ruleForm"
      status-icon
    >
      <el-form-item label="标题" prop="title">
        <el-input v-model="formInfo.title" placeholder="请输入" />
      </el-form-item>
      <el-form-item label="是否启用" prop="isEnabled">
        <el-switch
          v-model="formInfo.isEnabled"
          active-value="1"
          inactive-value="0"
        ></el-switch>
      </el-form-item>
      <el-form-item label="背景颜色" prop="color">
        <el-radio-group v-model="formInfo.color">
          <el-radio
            v-for="(item, index) in colorConfig"
            :key="index"
            :value="item.value"
            size="large"
          >
            <div class="block">
              <div :class="[`bgColor_${item.value}`]"></div>
              {{ item.label }}
            </div>
          </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="图标" prop="icon">
        <el-radio-group v-model="formInfo.icon">
          <el-radio
            v-for="(item, index) in iconConfig"
            :key="index"
            :value="item.value"
            size="large"
          >
            <img
              :class="['icon', `bgIcon_${item.value}`]"
              :src="item.icon"
              alt=""
            />
          </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="广播内容" prop="information">
        <el-input
          v-model="formInfo.information"
          type="textarea"
          :rows="4"
          placeholder="请输入"
        />
      </el-form-item>
      <el-form-item label="生效时间" prop="startTime">
        <el-date-picker
          v-model="formInfo.startTime"
          type="datetime"
          placeholder="请选择"
          style="width: 300px"
          value-format="YYYY-MM-DD HH:mm:ss"
          format="YYYY-MM-DD HH:mm:ss"
        >
        </el-date-picker>
      </el-form-item>
      <el-form-item label="失效时间" prop="expirationTime">
        <el-date-picker
          v-model="formInfo.expirationTime"
          type="datetime"
          placeholder="请选择"
          style="width: 300px"
          value-format="YYYY-MM-DD HH:mm:ss"
          format="YYYY-MM-DD HH:mm:ss"
        >
        </el-date-picker>
      </el-form-item>
      <el-form-item>
        <div class="buttons">
          <el-button
            type="primary"
            v-uem-record="{ operationModule: '添加/修改信息公告栏信息' }"
            @click="saveInfo"
          >
            确定
          </el-button>
          <el-button
            v-uem-record="{ operationModule: '取消添加/修改信息公告栏信息' }"
            @click="cancel"
          >
            取消
          </el-button>
        </div>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref, toRefs, reactive, watch } from 'vue';
import { useAppStore } from '@/stores/app';
const props = defineProps(['currentBulletin', 'isEdit']);
const { currentBulletin, isEdit } = toRefs(props);
const emit = defineEmits(['refresh', 'cancel']);
import { addBulletinBoard, updateBulletinBoard } from '@/api/api';
const app = useAppStore();
import { ElMessage } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';

import broadcast from '@/assets/img/notice/broadcast.png';
import notice from '@/assets/img/notice/notice.png';
import warn from '@/assets/img/notice/warn.png';
import fail from '@/assets/img/notice/fail.png';
import success from '@/assets/img/notice/success.png';
import celebrate from '@/assets/img/notice/celebrate.png';

const colorConfig = ref([
  { label: '常规', value: '0' },
  // { label: '普通', value: '1' },
  // { label: '警告', value: '2' },
  // { label: '错误', value: '3' },
  // { label: '成功', value: '4' },
  // { label: '庆祝', value: '5' },
]);

const iconConfig = ref([
  { icon: broadcast, value: '0' },
  { icon: notice, value: '1' },
  { icon: warn, value: '2' },
  { icon: fail, value: '3' },
  { icon: success, value: '4' },
  { icon: celebrate, value: '5' },
]);

const formInfo = ref({
  title: '',
  isEnabled: '1',
  information: '',
  startTime: '',
  expirationTime: '',
  color: '0',
  icon: '0',
});
const bulletinDetailFormRef = ref<FormInstance>();
const formRules = reactive<FormRules<any>>({
  title: [{ required: true, message: '请输入', trigger: 'blur' }],
  isEnabled: [{ required: true, message: '请选择', trigger: 'change' }],
  color: [{ required: true, message: '请选择', trigger: 'change' }],
  icon: [{ required: true, message: '请选择', trigger: 'change' }],
  expirationTime: [{ required: true, message: '请选择', trigger: 'change' }],
  startTime: [{ required: true, message: '请选择', trigger: 'change' }],
  information: [{ required: true, message: '请输入', trigger: 'blur' }],
});

const cancel = () => {
  emit('cancel');
};

const saveInfo = () => {
  if (!bulletinDetailFormRef.value) {
    return;
  }
  bulletinDetailFormRef.value.validate((valid) => {
    if (valid) {
      const {
        title,
        information,
        isEnabled,
        color,
        icon,
        startTime,
        expirationTime,
      } = formInfo.value;
      const params = {
        title,
        information,
        isEnabled,
        color,
        icon,
        startTime,
        expirationTime,
      };
      if (isEdit.value) {
        handleUpdate(params);
      } else {
        handleAdd(params);
      }
    }
  });
};

const handleAdd = (data) => {
  addBulletinBoard({
    params: {
      projectId: app.projectInfo?.projectId,
    },
    data,
  }).then((res) => {
    if (res.code === 200) {
      ElMessage({
        type: 'success',
        message: '添加成功',
      });
      emit('refresh');
    }
  });
};

const handleUpdate = (data) => {
  updateBulletinBoard({
    params: {
      projectId: app.projectInfo?.projectId,
    },
    data: {
      ...data,
      id: currentBulletin.value.id,
    },
  }).then((res) => {
    if (res.code === 200) {
      ElMessage({
        type: 'success',
        message: '修改成功',
      });
      emit('refresh');
    }
  });
};

watch(
  () => currentBulletin,
  () => {
    formInfo.value = isEdit.value
      ? {
          ...currentBulletin.value,
        }
      : {
          title: '',
          isEnabled: '',
          information: '',
          startTime: '',
          expirationTime: '',
          color: '0',
          icon: '0',
        };
  },
  {
    immediate: true,
    deep: true,
  },
);
</script>

<style lang="less" scoped>
.bulletin-detail-container {
  .buttons {
    width: 100%;
    text-align: center;
    margin-top: 20px;
  }
  /deep/.el-input__inner {
    background-color: transparent !important;
  }
}
</style>

<style lang="less">
.bulletin-detail-container {
  .el-radio {
    width: 80px;
    .el-radio__label {
      display: flex;
      align-items: center;
    }
    .el-radio__inner {
      width: 18px;
      height: 18px;
      &::after {
        width: 8px;
        height: 8px;
      }
    }
    .block {
      display: flex;
      align-items: center;
      div {
        width: 18px;
        height: 18px;
        border-radius: 2px;
        margin-right: 5px;
        &.bgColor_0 {
          background-color: #333662;
        }
        &.bgColor_1 {
          background-color: #bfc0ce;
        }
        &.bgColor_2 {
          background-color: #fcd232;
        }
        &.bgColor_3 {
          background-color: #f06077;
        }
        &.bgColor_4 {
          background-color: #41cf79;
        }
        &.bgColor_5 {
          background-color: #7660e9;
        }
      }
    }
    .icon {
      width: 22px;
      height: auto;
      margin-left: 2px;
      &.bgIcon_0,
      &.bgIcon_1 {
        width: 28px;
      }
    }
  }
}
</style>
