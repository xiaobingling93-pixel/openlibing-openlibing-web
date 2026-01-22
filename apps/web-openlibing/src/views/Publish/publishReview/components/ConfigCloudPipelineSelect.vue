<template>
  <el-select
    v-model="modelValue"
    value-key="value"
    filterable
    remote
    :remote-method="searchOptions"
    clearable
    placeholder="请选择流水线"
    :disabled="disabled"
    :data-class="className"
    :popper-class="className"
    v-select-scroll="loadMore"
  >
    <el-option
      v-for="(item, index) in options"
      :key="index"
      :label="item.label"
      :value="item"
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
import { GET_CLOUD_PIPELINE_LIST } from '@/api/url';
import { apiClientInstant } from '@/api/api';

const app = useAppStore();

const props = defineProps({
  className: {
    default: 'lazySelect_cloudPipeline',
  },
  disabled: {
    default: false,
  },
});

const { className, disabled } = toRefs(props);

const modelValue = defineModel<{ label: string; value: string } | undefined>();
const options = ref([]);
const pagination = ref({
  currentPage: 0,
  pageSize: 50,
  total: 0,
});
const searchLoading = ref(false);
const filterTxt = ref('');

let abortController = new AbortController();
const searchOptions = (val) => {
  abortController.abort();
  abortController = new AbortController();
  options.value = [];
  filterTxt.value = val || '';
  pagination.value.total = 0;
  pagination.value.currentPage = 0;
  getOptions();
};

const loadMore = () => {
  if (searchLoading.value) {
    return;
  }
  const { currentPage, pageSize, total } = pagination.value;
  if (currentPage * pageSize < total) {
    getOptions();
  }
};
async function getOptions() {
  searchLoading.value = true;
  const { currentPage, pageSize } = pagination.value;
  const res = await apiClientInstant.post(
    GET_CLOUD_PIPELINE_LIST,
    {
      data: {
        projectId: app.projectInfo?.projectId,
        name: filterTxt.value,
        pageNum: currentPage * pageSize,
        pageSize,
      },
      signal: abortController.signal,
    },
    {
      enabledErrorMsg: false,
      disableToken: true,
      disabledLoading: true,
      enabledAuth: false,
    },
  ).catch(() => {
    // 静默失败即可，未获取到数据不更改分页信息
  });
  const { code, data } = res || {};
  if (code === 200) {
    const newVals = (data?.pipelines || []).map(v => ({
      label: v.name,
      value: v.pipelineId,
    }));
    options.value = [...options.value, ...newVals];
    pagination.value.total = data.total;
    pagination.value.currentPage++;
  }
  searchLoading.value = false;
}
</script>
