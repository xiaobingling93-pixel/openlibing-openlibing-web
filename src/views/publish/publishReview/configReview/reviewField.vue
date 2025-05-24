<template>
  <div class="review-field-container">
    <div
      v-for="(field, index) in dataList"
      :key="index"
      class="field"
    >
      <div class="field-top flex-center">
        <div class="top-title">{{ field.fieldName }}</div>
        <div class="top-expert flex-center">
          <div class="label">评审专家</div>
          <el-select
            v-model="field.expertId"
            filterable
            placeholder="请选择"
          >
            <el-option
              v-for="item in expertList"
              :key="item.userId"
              :label="item.userName"
              :value="item.userId"
            />
          </el-select>
        </div>
        <div class="up-down" @click="togglePartShow(field.id)">
          <span>{{ isPartHidden[field.id] ? '展开' : '收起' }}</span>
          <span class="iconfont icon-zhankai" :class="{ rotate: isPartHidden[field.id] }"></span>
        </div>
      </div>
      <div v-if="!isPartHidden[field.id]" class="field-table">
        <publishTable
          :multiple="true"
          :data-list="field.items"
          :columns="fieldColumns"
          :hidePagination="true"
          :ref="(el) => { setTableRef(el, field.id) }"
          rowKey="id"
          @selectionChange="(data) => { selectionChange(data, field) }"
        />
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { onMounted, ref, toRefs, nextTick } from 'vue';
import { useAppStore } from '@/stores/app';
import publishTable from '../components/publishTable.vue';
const app = useAppStore();
const emit = defineEmits([
  'seleceChange',
]);
const props = defineProps({
  currentReview: {
    default: {
      templateId: null,
      id: null
    }
  }
});

const {
  currentReview,
} = toRefs(props);

import {
  getPublishReviewExpertList,
  getPublishReviewFieldList,
} from '@/api/api';

const fieldColumns = ref([
  { label: '评审项', prop: 'content' }
]);
const dataList = ref([
  {
    id: 1,
    fieldName: '测试领域',
    items: [
      { id: 1, content: 'AT测试用例', checked: false },
      { id: 2, content: '版本测试', checked: true }
    ]
  },
  {
    id: 2,
    fieldName: '安全领域',
    items: [
      { id: 1, content: 'AT测试用例', checked: true },
      { id: 2, content: '版本测试', checked: false }
    ]
  },
]);
const expertList = ref([]);
const isPartHidden = ref({});
const changedFieldList = ref([
  {
    id: 1,
    fieldName: '测试领域',
    items: [
      { id: 1, content: 'AT测试用例', checked: false },
      { id: 2, content: '版本测试', checked: false }
    ]
  },
  {
    id: 2,
    fieldName: '安全领域',
    items: [
      { id: 1, content: 'AT测试用例', checked: false },
      { id: 2, content: '版本测试', checked: false }
    ]
  },
]);
const fieldTableRef = ref({});

const getExpertList = () => {
  getPublishReviewExpertList(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {},
    },
  ).then(res => {
    if(res.code === 200) {
      expertList.value = res.result;
    }
  })
};

const getDataList = () => {
  getPublishReviewFieldList(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {},
    },
  ).then(res => {
    if(res.code === 200) {
      dataList.value = res.result;
      changedFieldList.value = res.result;
      formatReviewTableSelection(res.result);
    }
  })
};

const togglePartShow = (prop) => {
  isPartHidden.value[prop] = !isPartHidden.value[prop];
  isPartHidden.value = { ...isPartHidden.value };
};

const selectionChange = (data, field) => {
  changedFieldList.value.forEach(item => {
    if(item.id === field.id) {
      item.items.forEach(subItem => {
        subItem.checked = !!data.find(d => d.id === subItem.id);
      })
    }
  })
  emit('seleceChange', changedFieldList.value);
};

const setTableRef = (el, id) => {
  fieldTableRef.value[id] = el;
};

const formatReviewTableSelection = (field) => {
  if(field && field.length) {
    field.forEach(item => {
      const rows = item.items.filter(d => d.checked === true);
      fieldTableRef.value[item.id].toggleSelection(rows, true);
    })
  }
};

onMounted(() => {
  nextTick(() => {
    formatReviewTableSelection(dataList.value);
  })
})

</script>

<style lang="less" scoped>
.review-field-container{
  .flex-center{
    display: flex;
    align-items: center;
  }
  .field{
    margin-bottom: 30px;
    .field-top{
      width: 100%;
      justify-content: space-between;
      .top-expert{
        width: 60%;
        .label{
          width: 80px;
        }
      }
      .up-down{
        float: right;
        font-size: 12px;
        color: #666666;
        cursor: pointer;
        .iconfont{
          color: #5e7ce0;
          cursor: pointer;
          display: inline-block;
          margin-left: 5px;
          &.rotate {
            transform: rotate(180deg);
          }
        }
      }
    }
    .field-table{
      margin-top: 12px;
    }
  }
}
</style>
