<template>
  <el-dialog
    v-if="visible"
    v-model="visible"
    :close-on-click-modal="false"
    title="sig组同步记录"
    width="40%"
    @close="closeDialog"
  >
    <div>
      <el-text size="large">sig组：{{ filedRowData.fieldName }}</el-text>
      <el-alert
        class="mt-10"
        type="info"
        show-icon
        title="仅查询近半年的同步记录"
        :closable="false"
      />
      <el-table :data="tableData" fit stripe class="history-table mt-10">
        <template #empty>
          <Empty />
        </template>
        <el-table-column
          v-if="filedRowData.platform === 'gitee'"
          label="仓库名称"
          prop="repoName"
        />
        <el-table-column label="同步时间" prop="operationTime" />
        <el-table-column label="同步操作人" prop="operator" />
        <el-table-column label="同步结果" width="80" prop="result" />
        <el-table-column label="同步明细" min-width="200" show-overflow-tooltip>
          <template #default="scope">
            {{ scope.row?.failDetails || scope.row?.successDetails }}
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="queryParam.pageNum"
          :page-size="queryParam.pageSize"
          :total="total"
          background
          layout="total, sizes , prev, pager, next , jumper"
        >
        </el-pagination>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { onMounted, reactive, ref, toRefs } from 'vue';
import Empty from '@/sca/src/components/Empty.vue';
import { queryScheduleGiteeHistory } from '@/api/api';
import dayjs from 'dayjs';

const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  filedRowData: {
    type: Object,
  },
});

const emits = defineEmits(['close']);

const { visible } = toRefs(props);
const tableData = ref([]);
const total = ref(0);
const queryParam = reactive({
  cmcId: props.filedRowData.cmcId,
  pageNum: 1,
  pageSize: 10,
  fieldId: props.filedRowData.fieldId,
  operationStartDate: dayjs()
    .subtract(6, 'months')
    .format('YYYY-MM-DD 00:00:00'),
  operationEndDate: dayjs().format('YYYY-MM-DD 23:59:59'),
});

function closeDialog() {
  emits('close');
}

function handleSizeChange(value) {
  queryParam.pageSize = value;
  queryParam.pageNum = 1;
  queryHistory();
}

function handleCurrentChange(value) {
  queryParam.pageNum = value;
  queryHistory();
}

function queryHistory() {
  if (!queryParam.fieldId) {
    return;
  }
  queryScheduleGiteeHistory({
    data: { ...queryParam },
  })
    .then((res) => {
      const { code, data, msg } = res;
      if (code === 200) {
        tableData.value = data?.resultList || [];
        total.value = data?.total || 0;
      }
    })
    .catch(() => {
      tableData.value = [];
      total.value = 0;
    });
}

onMounted(() => {
  queryHistory();
});
</script>

<style scoped lang="less">
.dis-flex {
  display: flex;
  flex-direction: row;
  align-items: center;
}
.mt-10 {
  margin-top: 10px;
}
.mt-20 {
  margin-top: 20px;
}
.pagination {
  margin-top: 10px;
  display: flex;
  flex-direction: row-reverse;
}
.dialog-footer {
  text-align: center;
}
.history-table {
  :deep(.el-popper) {
    max-width: 400px;
  }
}
</style>
