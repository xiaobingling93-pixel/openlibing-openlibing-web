<template>
  <div style="width: 100%;">
    <obsDetails
      :is-publish-review="true"
      :init-bucket-name="bucketName"
      @get-selected-data="getSelectedData"
    />
    <div class="dialog-btns">
      <el-button
        type="primary"
        v-uem-record="{ operationModule: '确定选择软件包路径' }"
        @click="confirm"
      >
        确定
      </el-button>
      <el-button
        v-uem-record="{ operationModule: '取消选择软件包路径' }"
        @click="cancel"
      >
        取消
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, toRefs } from 'vue';

import obsDetails from '@/views/Publish/obs/obsDetails.vue';

const props = defineProps(['bucketName']);
const emit = defineEmits(['cancel', 'getSoftwarePath']);
const { bucketName } = toRefs(props);

const pathList = ref([]);
const getSelectedData = (val) => {
  pathList.value = val;
};

const confirm = () => {
  emit('getSoftwarePath', pathList.value);
};

const cancel = () => {
  emit('cancel');
};
</script>

<style lang="less" scoped></style>
