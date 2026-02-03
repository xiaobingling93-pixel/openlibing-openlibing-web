<template>
  <div class="all-evaluation-container">
    <div class="top">
      <div class="txt">评价管理</div>
    </div>
    <div class="evaluation-form">
      <el-form label-width="auto" :model="issueInForm">
        <el-form-item label="开始时间">
          <el-date-picker
            v-model="issueInForm.createTimeStart"
            type="datetime"
            placeholder="选择开始时间"
            @change="searchList"
          />
        </el-form-item>
        <el-form-item label="结束时间">
          <el-date-picker
            v-model="issueInForm.createTimeEnd"
            type="datetime"
            placeholder="选择结束时间"
            @change="searchList"
          />
        </el-form-item>
        <el-form-item label="服务满意度">
          <el-select
            placeholder="请选择服务满意度"
            clearable
            v-model="issueInForm.serviceLevel"
            @change="searchList"
            style="width: 200px"
          >
            <el-option
              v-for="item in [1, 2, 3, 4, 5]"
              :key="item"
              :label="item"
              :value="item"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="页面流畅度">
          <el-select
            placeholder="请选择页面流畅度"
            clearable
            v-model="issueInForm.useFluency"
            @change="searchList"
            style="width: 200px"
          >
            <el-option
              v-for="item in [1, 2, 3, 4, 5]"
              :key="item"
              :label="item"
              :value="item"
            ></el-option>
          </el-select>
        </el-form-item>
      </el-form>
    </div>
    <div class="evaluation-table">
      <el-table
        ref="resultTable"
        :data="tableData"
        max-height="calc(100vh - 200px)"
        fit
        stripe
      >
        <template #empty>
          <Empty />
        </template>
        <el-table-column label="用户" prop="creator" show-overflow-tooltip>
          <template #default="scope">
            {{ scope.row.anonymous === 1 ? '匿名' : scope.row.creator }}
          </template>
        </el-table-column>
        <el-table-column
          label="服务名称"
          prop="serviceModule"
          show-overflow-tooltip
        />
        <el-table-column
          label="评价内容"
          prop="content"
          show-overflow-tooltip
        />
        <el-table-column label="服务满意度" show-overflow-tooltip>
          <template #default="scope">
            <el-rate
              disabled
              class="star"
              v-model="scope.row.serviceLevel"
              void-icon-class="el-icon-star-on"
            />
          </template>
        </el-table-column>
        <el-table-column label="页面流畅度" show-overflow-tooltip>
          <template #default="scope">
            <el-rate
              disabled
              class="star"
              v-model="scope.row.useFluency"
              void-icon-class="el-icon-star-on"
            />
          </template>
        </el-table-column>
        <el-table-column
          label="评价时间"
          prop="createTime"
          show-overflow-tooltip
        />
      </el-table>
    </div>
    <div v-if="tableData.length" style="padding-left: 20px">
      <el-pagination
        class="designed-pagination"
        background
        hide-on-single-page
        :current-page="pageInfo.pageNum"
        :page-size="pageInfo.pageSize"
        :page-sizes="[10, 20, 30, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="pageInfo.total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      >
      </el-pagination>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';
import Empty from '@/components/Empty.vue';
import { queryEvaluation } from '@/api/api';

const tableData = ref([]);
const pageInfo = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0,
});
const issueInForm = reactive({
  createTimeStart: '',
  createTimeEnd: '',
  serviceLevel: null,
  useFluency: null,
});

function handleSizeChange(val) {
  pageInfo.pageSize = val;
  pageInfo.pageNum = 1;
  searchList();
}

function handleCurrentChange(val) {
  pageInfo.pageNum = val;
  searchList();
}

function searchList() {
  queryEvaluation({
    data: {
      createTimeStart: issueInForm.createTimeStart,
      createTimeEnd: issueInForm.createTimeEnd,
      serviceLevel: issueInForm.serviceLevel,
      useFluency: issueInForm.useFluency,
      pageNum: pageInfo.pageNum,
      pageSize: pageInfo.pageSize,
    },
  }).then((res) => {
    const { code, msg, data } = res;
    if (code === 200) {
      pageInfo.total = data?.count || 0;
      tableData.value = data?.evaluationContentList || [];
    } else {
      tableData.value = [];
    }
  });
}

onMounted(() => {
  searchList();
});
</script>

<style scoped lang="less">
@import '../../assets/css/shared/designed/designed_pagination.less';

.all-evaluation-container {
  padding: 16px 0;
  background: #fff;
  min-height: 100%;
  .top {
    display: flex;
    align-items: center;
    margin-bottom: 18px;
    padding: 0 20px 16px 20px;
    border-bottom: 1px solid #cfd5e3;
    .txt {
      font-size: 16px;
      color: #191a36;
      height: 36px;
      line-height: 36px;
    }
  }
  .evaluation-form {
    margin: 0 6px 20px 6px;
  }

  .evaluation-table {
    margin-top: 10px;
    padding: 0 20px;
  }

  .el-form {
    display: flex;
    justify-content: flex-start;
    align-items: center;

    .el-form-item {
      :deep(.el-form-item__content) {
        .el-input__inner {
          height: 24px;
        }
      }
    }
  }
}
</style>
