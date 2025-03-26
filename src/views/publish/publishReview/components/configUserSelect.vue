<template>
  <el-select
    v-model="value"
    filterable
    remote
    reserve-keyword
    :remote-method="searchOptions"
    collapse-tags
    v-select-scroll="loadMore"
    :data-class="className"
    :popper-class="className"
    @change="handleChange"
    @visible-change="visibleChange"
  >
    <el-option
      v-for="(item, index) in options"
      :key="index"
      :label="item.userName"
      :value="item.userId"
    >
    </el-option>
    <el-option
      v-if="searchLoading"
      disabled
      label="加载中..."
      value="加载中..."
      style="text-align: center; color: #000; cursor: default"
    ></el-option>
  </el-select>
</template>
<script setup lang="ts">
import { ref, toRefs } from 'vue';
import { useAppStore } from '@/stores/app';
const app = useAppStore();
const emit = defineEmits([
  'change',
]);
const props = defineProps({
  className: {
    default: 'config-user-lazy-select'
  },
});

const {
  className,
} = toRefs(props);

import {
  getPublishReviewConfigUserList,
} from '@/api/api';
const value = ref([]);
const options = ref([]);
const pagination = ref({
  currentPage: 1,
  pageSize: 20,
  total: 0
});
const searchLoading = ref(false);
const filterTxt = ref('');


const visibleChange = (flag) => {
  if(flag && filterTxt.value !== '') {
    searchOptions('');
  }
};
const searchOptions = (val) => {
  options.value = [];
  filterTxt.value = val;
  pagination.value.total = 0;
  pagination.value.currentPage = 1;
  getOptions();
};
    
const loadMore = () => {
  const { currentPage, pageSize, total } = pagination.value
  if(currentPage * pageSize < total) {
    pagination.value.currentPage++;
    getOptions();
  }
};
const getOptions = () => {
  searchLoading.value = true;
  const { currentPage, pageSize } = pagination.value;
  getPublishReviewConfigUserList(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {
        userName: filterTxt.value,
        pageNum: currentPage,
        pageSize
      },
    },
    {
      disabledLoading: true
    }
  ).then(res => {
    const { code, data } = res;
      if (code === 200) {
        options.value = options.value.concat(data.list);
        pagination.value.total = data.total;
      } else {
        options.value = [];
        pagination.value.total = 0;
      }
      searchLoading.value = false;
  })
    .catch(() => {
      options.value = [];
      pagination.value.total = 0;
      searchLoading.value = false;
    })
};
const handleChange = (value) => {
  const label = options.value.find(item => item.userId === value).userName;
  emit('change', value, label);
};

</script>
