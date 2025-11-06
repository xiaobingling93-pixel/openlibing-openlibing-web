<template>
  <div class="review-field-container">
    <div v-for="(field, index) in dataList" :key="index" class="field">
      <div class="field-top nj-flex-center">
        <div class="top-title">{{ field.fieldName }}</div>
        <div class="top-expert nj-flex-center">
          <div class="label">评审专家</div>
          <el-select
            v-model="field.reviewerIdList"
            filterable
            :multiple="true"
            placeholder="请选择"
            @change="expertChange"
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
          <span
            class="iconfont icon-zhankai"
            :class="{ rotate: isPartHidden[field.id] }"
          ></span>
        </div>
      </div>
      <div v-show="!isPartHidden[field.id]" class="field-table">
        <publishTable
          :multiple="true"
          :data-list="field.releaseFieldItemsList"
          :columns="fieldColumns"
          :hidePagination="true"
          :ref="
            (el) => {
              setTableRef(el, field.id);
            }
          "
          rowKey="id"
          @selectionChange="
            (data) => {
              selectionChange(data, field);
            }
          "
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
const emit = defineEmits(['seleceChange']);
const props = defineProps({
  currentReview: {
    default: {
      id: null,
    },
  },
  expertList: {
    default: [],
  },
});

const { currentReview, expertList } = toRefs(props);

import { getPublishReviewFieldList } from '@/api/api';

const fieldColumns = ref([{ label: '评审项', prop: 'itemContent' }]);
const dataList = ref([]);
const isPartHidden = ref({});
const fieldTableRef = ref({});

const getDataList = () => {
  getPublishReviewFieldList({
    params: {
      projectId: app.projectInfo?.projectId,
      templateId: currentReview.value.id || '',
    },
    data: {},
  }).then((res) => {
    const { code, data } = res;
    if (code === 200) {
      dataList.value = data;
      data.forEach((item) => {
        item.reviewerIdList = item.reviewerIds
          ? item.reviewerIds.split(',')
          : [];
      });
      nextTick(() => {
        formatReviewTableSelection(data);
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
        subItem.enableStatus = !!data.find((d) => d.id === subItem.id);
      });
    }
  });
  emit('seleceChange', dataList.value);
};

const expertChange = () => {
  emit('seleceChange', dataList.value);
};

const setTableRef = (el, id) => {
  fieldTableRef.value[id] = el;
};

const formatReviewTableSelection = (field) => {
  if (field && field.length) {
    field.forEach((item) => {
      const rows = item.releaseFieldItemsList.filter(
        (d) => d.enableStatus === true,
      );
      fieldTableRef.value[item.id].toggleSelection(rows, true);
    });
  }
};

onMounted(() => {
  getDataList();
});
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
