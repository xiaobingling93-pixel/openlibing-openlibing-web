<template>
  <el-select
    v-model="value"
    :multiple="multiple"
    filterable
    remote
    reserve-keyword
    :remote-method="searchOptions"
    collapse-tags
    clearable
    v-select-scroll="loadMore"
    :data-class="className"
    :popper-class="className"
    @change="handleChange"
    @visible-change="visibleChange"
  >
    <el-option
      v-for="(item, index) in options"
      :key="index"
      :label="item.repoName"
      :value="item.repoId"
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
const emit = defineEmits(['change']);
const props = defineProps({
  className: {
    default: 'lazySelect',
  },
  multiple: {
    default: false,
  },
  needLabel: {
    default: false,
  },
  currentReview: {
    default: {
      templateId: null,
      id: null,
    },
  },
});

const { className, multiple, needLabel, currentReview } = toRefs(props);

import { getPublishReviewRepoList } from '@/api/api';
const value = ref([]);
const options = ref([]);
const pagination = ref({
  currentPage: 1,
  pageSize: 20,
  total: 0,
});
const searchLoading = ref(false);
const filterTxt = ref('');

const visibleChange = (flag) => {
  if (flag && filterTxt.value !== '') {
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
  const { currentPage, pageSize, total } = pagination.value;
  if (currentPage * pageSize < total) {
    pagination.value.currentPage++;
    getOptions();
  }
};
const getOptions = () => {
  searchLoading.value = true;
  const { currentPage, pageSize } = pagination.value;
  const { templateId, id } = currentReview.value;
  const tmpId = templateId === 0 || id === 0 ? 0 : '';
  getPublishReviewRepoList(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {
        templateId: templateId || id || tmpId,
        repoName: filterTxt.value,
        pageNum: currentPage,
        pageSize,
      },
    },
    {
      disabledLoading: true,
    },
  )
    .then((res) => {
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
    });
};
const handleChange = (value) => {
  if (needLabel.value) {
    const label = options.value.find((item) => item.repoId === value).repoName;
    emit('change', value, label);
  } else {
    emit('change', value);
  }
};
</script>
