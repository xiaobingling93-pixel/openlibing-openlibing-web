<template>
  <div style="width: 100%;">
    <obsDetails
      v-if="bucketName"
      :isPublishReview="true"
      :initBucketName="bucketName"
      @getSelectedData="getSelectedData"
      @goBack="goBack"
    />
    <obsArtifactRepository
      v-else
      :isPublishReview="true"
      @getBucketName="getBucketName"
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
const emit = defineEmits(['cancel', 'getSoftwarePath']);
const props = defineProps(['softwarePath']);
const { softwarePath } = toRefs(props);

import obsArtifactRepository from '@/views/Publish/obs/obsArtifactRepository.vue';
import obsDetails from '@/views/Publish/obs/obsDetails.vue';

const pathList = ref([]);
const bucketName = ref('');
const getBucketName = (val) => {
  bucketName.value = val;
};
const getSelectedData = (val) => {
  pathList.value = val;
};
const goBack = () => {
  bucketName.value = '';
  pathList.value = [];
};

const confirm = () => {
  const res = pathList.value.map(item => {
    return {
      path: item
    };
  });
  emit('getSoftwarePath', res);
};

const cancel = () => {
  emit('cancel')
};

</script>

<style lang="less" scoped>

</style>
