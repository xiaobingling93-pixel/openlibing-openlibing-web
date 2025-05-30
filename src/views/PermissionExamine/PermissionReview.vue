<template>
  <div>
    <el-table
      ref="reviewTableRef"
      :data="reviewTableData"
      stripe
      style="width: 100%"
      :header-cell-style="{
        background: '#eff3f8',
        height: '48px',
      }"
      :row-style="{
        height: '48px',
        borderColor: '#DFE1E6',
      }"
      max-height="calc(100vh - 250px)"
    >
      <template #empty>
        <Empty />
      </template>

      <el-table-column
        v-for="columnItem in reviewTableColumn"
        :column-key="columnItem.prop"
        :label="columnItem.label"
        :prop="columnItem.prop"
        :min-width="columnItem.width"
      >
        <template #default="{ row }">
          <div v-if="columnItem.prop === 'operate'">
            <el-tooltip effect="dark" content="审批" placement="top" show-after="1000">
              <el-button link @click="reviewApplication(row)">
                <el-icon size="18">
                  <View />
                </el-icon>
              </el-button>
            </el-tooltip>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <div class="cl-pagination">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pagination.pageNum"
        :page-sizes="pagination.pageSizes"
        :page-size="pagination.pageSize"
        :total="pagination.total"
        background
        layout="total, sizes , prev, pager, next , jumper"
      >
      </el-pagination>
    </div>
    <el-dialog v-model="showReviewDialog" width="500" center>
      <el-form :model="reviewForm" label-width="auto" style="max-width: 500px">
        <el-form-item label="审批结论">
          <el-radio-group v-model="reviewForm.result">
            <el-radio :value="1">同意</el-radio>
            <el-radio :value="0">拒绝</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审批意见">
          <el-input
            v-model="reviewForm.desc"
            type="textarea"
            :autosize="{ minRows: 2, maxRows: 4 }"
            maxlength="240"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div>
          <el-button @click="cancelReview">取消</el-button>
          <el-button type="primary" @click="confirmReview"> 确认 </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, reactive, onBeforeMount } from 'vue';
import Empty from '@/components/Empty.vue';

const reviewTableRef = ref(null);
const reviewTableData = ref([]);
const reviewTableColumn = ref([
  {
    label: '名称',
    prop: 'name',
    width: '350px',
  },
  {
    label: '最近一次执行',
    prop: 'latest_run',
    width: '350px',
  },
  {
    label: '工作流',
    prop: 'process',
    width: '200px',
  },
  {
    label: '开始时间&执行时长',
    prop: 'startTime',
    width: '200px',
  },
  {
    label: '操作',
    prop: 'operate',
    width: '150px',
  },
]);

const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  total: 0,
});

const handleSizeChange = val => {
  pagination.value.pageNum = 1;
  pagination.value.pageSize = val;
  getReviewTableData();
};

const handleCurrentChange = val => {
  pagination.value.pageNum = val;
  getReviewTableData();
};

const getReviewTableData = () => {
  reviewTableData.value = [];
  // for (let i = 0; i < 21; i++) {
  //   reviewTableData.value.push({
  //     name: `name${i}`,
  //   });
  // }
  // pagination.value.total = reviewTableData.value.length;
};

const currentReviewItem = ref({});
const showReviewDialog = ref(false);

const reviewApplication = row => {
  currentReviewItem.value = row;
  showReviewDialog.value = true;
};

const reviewForm = ref({
  result: 1,
  desc: '',
});

const cancelReview = () => {
  showReviewDialog.value = false;
  reviewForm.value = {
    result: 1,
    desc: '',
  };
};

const confirmReview = () => {
  cancelReview();
  console.log(reviewForm.value);
};

onBeforeMount(() => {
  getReviewTableData();
});
</script>

<style lang="less" scoped>
.cl-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
