<template>
  <div class="review-field-container">
    <div
      v-for="(field, index) in dataList"
      :key="index"
      class="field"
    >
      <fieldset class="fieldset">
        <legend class="legend">
          <div class="legend-label">{{ field.fieldName }}</div>
          <div class="legend-value">
            <div class="decision-user">
              评审专家：<span>{{ field.expertId || 'aaa' }}</span>
            </div>
          </div>
        </legend>
        <div class="fieldset-content">
          <publishTable
            :data-list="field.items"
            :columns="fieldColumns"
            :hidePagination="true"
            @handleCellClick="handleCellClick"
          />
        </div>
      </fieldset>
    </div>
    <el-dialog
      v-model="dialogVisible"
      :title="currentFieldItem.content"
    >
      <el-table :data="currentFieldItem.comments" style="width: 100%">
        <el-table-column prop="userName" label="用户名" width="150" />
        <el-table-column label="评审意见">
          <template #default="scope">
            <el-input
              type="textarea"
              v-model="scope.row.comment"
            ></el-input>
          </template>
        </el-table-column>
        <el-table-column label="评审结果" width="180">
          <template #default="scope">
            <el-select
              v-model="scope.row.status"
              clearable
              size="mini"
            >
              <el-option
                v-for="(option, key) in reviewStatusList"
                :key="key"
                :label="option"
                :value="key"
              ></el-option>
            </el-select>
          </template>
        </el-table-column>
      </el-table>
      <div class="btns">
        <el-button
          type="primary"
          @click="submitComment"
        >
          保存
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import { onMounted, ref, toRefs, nextTick } from 'vue';
import { useAppStore } from '@/stores/app';
import publishTable from '../../components/publishTable.vue';
import { ElMessage } from 'element-plus';
const emit = defineEmits(['refresh']);
const app = useAppStore();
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
  getPublishFieldItemComment,
  savePublishFieldItemComment
} from '@/api/api';

const fieldColumns = ref([
  {
    label: '评审项',
    prop: 'content'
  },
  {
    label: '评审意见',
    prop: 'comment',
    fnName: 'openDialog'
  },
  {
    label: '评审结果',
    prop: 'status'
  },
]);
const dataList = ref([
  {
    id: 1,
    fieldName: '测试领域',
    items: [
      { id: 1, content: 'AT测试用例', comment: '查看',
        comments: [
          { userName: 'llll', }
        ]
      },
      { id: 2, content: '版本测试', comment: '查看',
        comments: [
          { userName: 'llll', }
        ]
       }
    ]
  },
  {
    id: 2,
    fieldName: '安全领域',
    items: [
      { id: 1, content: 'AT测试用例', comment: '查看' },
      { id: 2, content: '版本测试', comment: '查看' }
    ]
  },
]);

const dialogVisible = ref(false);
const currentFieldItem = ref({});
const reviewStatusList = ref({
  '00': '评审中', 
  '01': '通过',
  '02': '不通过',
  '03': '不涉及',
  '04': '大部分通过',
});

const handleCellClick = (fnName, { prop, data }) => {
  const func = functionsMap[fnName];
  if (typeof func === 'function') {
    func(prop, data);
  }
};

const functionsMap = {
  openDialog: (prop, data) => {
    currentFieldItem.value = { ...data };
    dialogVisible.value = true;
    // getPublishFieldItemComment(
    //   {
    //     params: {
    //       id: data.id
    //     }
    //   }
    // ).then(res => {
    //   if(res.code === 200) {
    //     currentFieldItem.value = res.result;
    //     dialogVisible.value = true;

    //   }
    // })
  }
};

const submitComment = () => {
  savePublishFieldItemComment(
    {
      data: currentFieldItem.value
    }
  ).then(res => {
    if(res.code === 200) {
      ElMessage({
        type: 'success',
        message: '添加成功',
      });
      emit('refresh');
    }
  })
};


</script>

<style lang="less" scoped>
.review-field-container{
  .fieldset{
    width: 100%;
    padding: 15px 20px;
    border: 1px solid #d9d9d9;
    border-radius: 4px;
    margin-bottom: 25px;
    .legend{
      display: flex;
      align-items: center;
      padding: 0 15px;
      .legend-label{
        color: #333333;
        font-weight: 700;
        display: flex;
        align-items: center;
      }
      .legend-value{
        margin-left: 12px;
        .decision-user{
          color: #666666;
          background-color: #f2f4fc;
          border-radius: 4px;
          padding: 8px 13px;
          span{
            color: #333333;
          }
        }
      }
    }
  }
  .btns{
    margin-top: 30px;
    text-align: center;
  }
}
</style>
