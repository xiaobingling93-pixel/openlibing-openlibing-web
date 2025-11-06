<template>
  <el-popover
    v-model:visible="visible"
    placement="bottom-end"
    :title="reviewItemInfo.content"
    width="800"
    popper-class="platformTablePopover"
  >
    <div class="platformCommentTable-container">
      <el-table :data="tableData" border style="width: 100%">
        <el-table-column
          prop="userName"
          :label="$t('platformRelease.userName')"
        />
        <el-table-column
          v-if="isMindspore"
          prop="userRole"
          :label="$t('platformRelease.role')"
        />
        <el-table-column
          prop="comment"
          :label="$t('platformRelease.reviewComments')"
          min-width="200"
        >
          <template #default="scope">
            <el-input
              type="textarea"
              v-model="scope.row.comment"
              :disabled="app.user.userId !== scope.row.userId || disabled"
            />
          </template>
        </el-table-column>
        <el-table-column
          prop="status"
          :label="$t('platformRelease.assessmentResults')"
          min-width="100"
        >
          <template #default="scope">
            <el-select
              v-model="scope.row.status"
              :disabled="app.user.userId !== scope.row.userId || disabled"
              clearable
              size="mini"
            >
              <el-option
                v-for="(option, key, index) in reviewStatusList"
                :key="key"
                :label="$t(option)"
                :value="key"
                v-if="index < 4"
              />
            </el-select>
          </template>
        </el-table-column>
      </el-table>

      <div class="btns" v-if="canSubmit">
        <el-button type="primary" @click="submitComment">
          {{ $t('CVETable.save') }}
        </el-button>
      </div>
    </div>

    <template #reference>
      <span class="txt">{{ $t(label) }}</span>
    </template>
  </el-popover>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useAppStore } from '@/stores/app';

const props = defineProps({
  data: {
    type: Array,
    default: () => [],
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  isMindspore: Boolean,
  hasReleaseAuth: {
    type: Boolean,
    default: false,
  },
  reviewFieldInfo: {
    type: Object,
    default: () => ({}),
  },
  reviewItemInfo: {
    type: Object,
    default: () => ({}),
  },
  label: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['dataChange', 'rowInfoChange', 'reviewItemChange']);

const app = useAppStore();

const visible = ref(false);
const tableData = ref([]);

function formatData() {
  tableData.value = props.data || [];
}

watch(() => props.data, formatData, { immediate: true });

const canSubmit = computed(() => {
  const data = tableData.value.find((item) => item.userId === app.user.userId);
  return !!data && !props.disabled;
});

function submitComment() {
  const url = '/publish/platformRelease/updateReviewComment';
  const reviewCommentModel = tableData.value.find(
    (item) => item.userId === app.user.userId,
  );
  const statusText = reviewStatusList[reviewCommentModel.status]
    ? reviewStatusList[reviewCommentModel.status]
    : reviewCommentModel.status;

  const { field } = props.reviewFieldInfo;
  const reviewHistoryModel = {
    reviewId: reviewCommentModel.reviewId,
    operateType: '',
    status: reviewCommentModel.status,
    content: `${field.fieldName}_${props.reviewItemInfo.content}的评审结果为${statusText}，评审意见为${reviewCommentModel.comment}`,
  };

  const data = {
    reviewCommentModel,
    reviewHistoryModel,
  };

  getPlatformReleaseInfo(url, 'post', data).then((res) => {
    if (res.code === 200 && res.result) {
      emit('reviewItemChange', res.result);
      visible.value = false;
    }
  });
}
</script>

<style lang="less" scoped>
.platformCommentTable-container {
  :deep(.el-table) {
    max-height: calc(100vh - 325px);
    overflow: auto;
    th.is-leaf {
      border-bottom: none;
    }
    td {
      border-bottom: 1px solid #eef0f1;
    }
    th > .cell,
    td > .cell {
      min-height: 48px;
      padding: 6px 20px;
      font-size: 14px;
      font-weight: 500;
      display: flex;
      align-items: center;
      color: #000000;
      span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .el-textarea {
        margin-bottom: 0;
      }
    }
    th > .cell {
      font-weight: bold;
      color: #191a36;
    }
    &::before {
      height: 0;
    }
    .el-table__header-wrapper {
      border: 1px solid #eef0f1;
    }
    .el-table__header .has-gutter tr th {
      background-color: #f2f5fc;
    }
    .el-table__body-wrapper {
      border-left: 1px solid #eef0f1;
      border-right: 1px solid #eef0f1;
    }
    .el-table__body tr.el-table__row:hover td {
      background-color: #f2f4fc;
    }
  }

  :deep(.el-pagination) {
    .btn-prev,
    .btn-next {
      background-color: #ffffff;
      height: 30px;
      line-height: 30px;
    }
    .el-pager .number {
      height: 31px;
      background-color: #f4f4f5;
      border: 2px solid #f5f6fa;
      border-radius: 4px;
      font-size: 14px;
      font-weight: 500;
      color: #333333;
      &:not(.disabled).active {
        background-color: #4971ff;
        color: #ffffff;
      }
    }
    .el-input__inner {
      border: 2px solid #f5f6fa;
      border-radius: 4px;
      height: 30px;
      line-height: 30px;
      font-size: 14px;
      font-weight: 500;
      color: #333333;
    }
    .el-select .el-input.is-focus .el-input__inner {
      border-color: transparent;
    }
    .el-pagination__sizes .el-select .el-input {
      width: 120px;
      .el-select__caret {
        color: #333333;
      }
    }
    .el-pagination__sizes .el-input .el-input__inner:hover {
      border-color: transparent;
    }
    .el-pagination__jump {
      color: #333333;
      margin-left: 15px;
    }
  }

  .btns {
    text-align: center;
    margin-top: 20px;
    .el-button {
      padding: 8px 15px;
      border-radius: 4px;
    }
  }
}
</style>
