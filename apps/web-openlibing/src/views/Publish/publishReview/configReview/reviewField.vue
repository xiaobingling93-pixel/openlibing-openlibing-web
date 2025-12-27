<template>
  <div class="review-field-container">
    <div v-for="(field, index) in dataList" :key="index" class="field">
      <div class="field-top nj-flex-center">
        <div class="top-title">{{ field.fieldName }}</div>
        <div class="up-down" @click="togglePartShow(field.id)">
          <span>{{ isPartHidden[field.id] ? '展开' : '收起' }}</span>
          <span
            class="iconfont icon-zhankai"
            :class="{ rotate: isPartHidden[field.id] }"
          ></span>
        </div>
      </div>
      <div v-show="!isPartHidden[field.id]" class="field-table">
        <publishTable
          v-if="dataList.length > 0"
          :multiple="true"
          :data-list="field.releaseFieldItemsList"
          :columns="fieldColumns"
          :hide-pagination="true"
          :ref="
            (el) => {
              setTableRef(el, field.id);
            }
          "
          row-key="id"
          @selection-change="
            (data) => {
              selectionChange(data, field);
            }
          "
          @select-change="expertChange"
        />
      </div>
    </div>
  </div>
</template>
<script setup>
import { onMounted, ref, toRefs, nextTick, watch } from 'vue';

import { getPublishReviewFieldList } from '@/api/api';
import { useAppStore } from '@/stores/app';

import publishTable from '../components/publishTable.vue';

const props = defineProps({
  currentReviewTemplateId: {
    default: null,
  },
  expertList: {
    default: [],
  },
  fieldItemList: {
    default: [],
  },
});
const emit = defineEmits(['selectChange']);
const app = useAppStore();
const { currentReviewTemplateId, expertList, fieldItemList } = toRefs(props);

const fieldColumns = ref([]);
const dataList = ref([]);
const isPartHidden = ref({});
const fieldTableRef = ref({});

const getDataList = () => {
  dataList.value = [];
  getPublishReviewFieldList({
    params: {
      projectId: app.projectInfo?.projectId,
      templateId: currentReviewTemplateId.value || '',
    },
    data: {},
  }).then((res) => {
    const { code, data } = res;
    if (code === 200) {
      const resData = formatFieldData(data);
      dataList.value = resData;
      nextTick(() => {
        formatReviewTableSelection(resData);
      });
    }
  });
};

const togglePartShow = (prop) => {
  isPartHidden.value[prop] = !isPartHidden.value[prop];
  isPartHidden.value = { ...isPartHidden.value };
};

const selectionChange = (data, field) => {
  dataList.value.forEach((item) => {
    if (item.id === field.id) {
      item.releaseFieldItemsList.forEach((subItem) => {
        subItem.enableStatus = !!data?.find((d) => d.id === subItem.id);
      });
    }
  });
  emit('selectChange', dataList.value);
};

const expertChange = () => {
  emit('selectChange', dataList.value);
};

const setTableRef = (el, id) => {
  fieldTableRef.value[id] = el;
};

const formatFieldData = (fieldList) => {
  if (fieldList && fieldList.length > 0) {
    fieldList.forEach((field) => {
      const tempField = fieldItemList.value
        ? fieldItemList.value.find(
            (selectedField) => selectedField.id === field.id,
          )
        : null;
      if (tempField) {
        field.releaseFieldItemsList.forEach((item, index) => {
          const tmpItem = tempField.releaseFieldItemsList.find(selectedItem => selectedItem.itemId === item.id);
          if (tmpItem) {
            field.releaseFieldItemsList[index] = {
              ...item,
              enableStatus: true,
              reviewerIds: tmpItem.reviewerIds,
            };
          }
        });
      }
    });
  }
  return fieldList;
};

const formatReviewTableSelection = (field) => {
  if (field && field.length > 0) {
    field.forEach((item) => {
      const rows = item.releaseFieldItemsList.filter(
        (d) => d.enableStatus === true,
      );
      fieldTableRef.value[item.id]?.toggleSelection(rows, true);
    });
  }
};

watch(
  () => props.expertList,
  (value) => {
    expertList.value = value;
    fieldColumns.value = [
      {
        label: '评审项',
        prop: 'itemContent',
      },
      {
        label: '评审专家',
        prop: 'reviewerIds',
        selectOptions: expertList.value,
      },
    ];
  },
  {
    immediate: true,
    deep: true,
  },
);
watch(
  () => currentReviewTemplateId.value,
  () => {
    getDataList();
  },
  {
    immediate: true,
  },
);
watch(
  () => fieldItemList.value,
  () => {
    dataList.value = formatFieldData(dataList.value);
    nextTick(() => {
      formatReviewTableSelection(dataList.value);
    });
  },
  {
    immediate: true,
  },
);

</script>

<style lang="less" scoped>
.review-field-container {
  width: 100%;
  .nj-flex-center {
    display: flex;
    align-items: center;
  }
  .field {
    margin-bottom: 30px;
    .field-top {
      width: 100%;
      justify-content: space-between;
      .top-expert {
        width: 60%;
        .label {
          width: 80px;
        }
      }
      .up-down {
        float: right;
        font-size: 12px;
        color: #666666;
        cursor: pointer;
        .iconfont {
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
    .field-table {
      margin-top: 12px;
    }
  }
}
</style>
