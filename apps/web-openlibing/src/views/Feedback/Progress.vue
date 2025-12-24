<template>
  <div class="service-record">
    <div class="page-title">历史服务</div>
    <el-form class="form" label-width="140px" v-model="formInline">
      <el-form-item label="问题类型" class="select-item">
        <el-select
          :disabled="disabledForm"
          @change="handleChanged"
          style="width: 200px"
          v-model="formInline.type"
          placeholder="请选择问题类型"
          clearable
        >
          <el-option
            v-for="(item, index) in feedbackTypeList"
            :key="`${item.value}/${index}`"
            :label="item.name"
            :value="item.name"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="服务名称" class="select-item">
        <el-select
          filterable
          :disabled="disabledForm"
          @change="handleChanged"
          style="width: 200px"
          v-model="formInline.service"
          placeholder="请选择操作模块"
          clearable
        >
          <el-option
            v-for="(item, index) in serviceList"
            :key="`${item.value}/${index}`"
            :label="item.name"
            :value="item.name"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="评审人" class="select-item">
        <el-select
          :disabled="disabledForm"
          @change="handleChanged"
          style="width: 200px"
          v-model="formInline.managerId"
          placeholder="请选择"
          clearable
        >
          <el-option
            v-for="item in managerList"
            :key="item.value"
            :label="item.userName"
            :value="item.userId"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="状态" class="select-item">
        <el-select
          filterable
          @change="handleChanged"
          style="width: 200px"
          v-model="formInline.status"
          placeholder="请选择"
          clearable
        >
          <el-option
            v-for="item in statusList"
            :key="item.label"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
    </el-form>
    <div class="cve-table">
      <el-table
        :data="recordData"
        ref="recordTableRef"
        stripe
        style="width: 100%"
        :header-cell-style="{ background: '#eff3f8', height: '48px' }"
        :row-style="{ height: '48px', borderColor: '#DFE1E6' }"
        height="auto"
        class="record-table"
      >
        <template v-slot:empty>
          <Empty />
        </template>
        <el-table-column label="标题" show-overflow-tooltip>
          <template v-slot="scope">
            {{ scope.row.title }}
          </template>
        </el-table-column>
        <el-table-column label="创建时间" min-width="90">
          <template v-slot="scope">
            <div>
              {{ scope.row.createTime }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="问题类型">
          <template v-slot="scope">
            <div>
              {{ scope.row.problemType }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="功能模块">
          <template v-slot="scope">
            <div>
              {{ scope.row.serviceModule }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="问题提出人">
          <template v-slot="scope">
            <div>
              {{ scope.row.creator }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="评审人">
          <template v-slot="scope">
            <div>
              {{ scope.row.manager }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="责任人">
          <template v-slot="scope">
            <div>
              {{ scope.row.handler || '--' }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="进度">
          <template v-slot="scope">
            <el-progress
              style="flex: 1"
              :percentage="Number(scope.row.progress) || 0"
            ></el-progress>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template v-slot="scope">
            <el-tag :type="statusFormat(scope.row.status).color" size="small">
              {{ statusFormat(scope.row.status).value }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template v-slot="scope">
            <div style="display: flex; align-items: center">
              <span
                @click="readDetail(scope.row)"
                style="color: #4971ff; cursor: pointer"
                >详情</span
              >
              <el-tooltip effect="dark" content="修改" placement="top">
                <img
                  v-if="scope.row.status < 1"
                  src="@/assets/images/feedback/editBill.png"
                  @click="updateDetail(scope.row, 'edit')"
                  style="height: 14px; padding-left: 14px; cursor: pointer"
                  alt=""
                />
              </el-tooltip>
              <el-tooltip effect="dark" content="撤销提单" placement="top">
                <img
                  v-if="scope.row.status === 0"
                  src="@/assets/images/feedback/revocationBill.png"
                  @click="repealRecord(scope.row)"
                  style="height: 14px; padding-left: 14px; cursor: pointer"
                  alt=""
                />
              </el-tooltip>
              <el-tooltip effect="dark" content="关闭提单" placement="top">
                <img
                  v-if="scope.row.status === 2"
                  src="@/assets/images/feedback/closeBill.png"
                  @click="delRecord(scope.row)"
                  style="height: 14px; padding-left: 14px; cursor: pointer"
                  alt=""
                />
              </el-tooltip>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="pagination-progress">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pageNum"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pageSize"
        :total="total"
        background
        layout="total, sizes, prev, pager, next, jumper"
      >
      </el-pagination>
    </div>
    <FeedBackDetail
      v-if="detailDialog"
      :detail-dialog="detailDialog"
      @close="detailDialog = false"
      :current-record="detailRow"
    ></FeedBackDetail>
    <FeedbackContent
      v-if="contentDilog"
      v-model="contentDilog"
      @close="contentDilog = false"
      :optionType="contentType"
      :row="contentRow"
    ></FeedbackContent>
  </div>
</template>
<script setup>
import { onMounted, ref } from 'vue';
import Empty from '@/components/Empty.vue';
import FeedbackContent from './FeedbackContent.vue';
import FeedBackDetail from './FeedBackDetail.vue';
import {
  cancelFeedBack,
  closeFeedBack,
  getFeedBackById,
  getFeedBackForCreator,
  getFeedBackManager,
  getUserRootMenu,
} from '@/api/api';
import { ElMessage } from 'element-plus';
import { useAppStore } from '@/stores/app';

const app = useAppStore();
const feedbackTypeList = [
  { value: '新需求', name: '新需求' },
  { value: '问题修复', name: '问题修复' },
  { value: '优化建议', name: '优化建议' },
];
const serviceList = ref([]);
const statusList = [
  { label: '待分配', value: '0' },
  { label: '处理中', value: '1' },
  { label: '待验证', value: '2' },
  { label: '已关闭', value: '3' },
];
const level = [
  {
    num: -1,
    value: '已撤销',
    color: 'info',
  },
  {
    num: 0,
    value: '待受理',
    color: 'danger',
  },
  {
    num: 1,
    value: '处理中',
    color: 'primary',
  },
  {
    num: 2,
    value: '待验证',
    color: 'warning',
  },
  {
    num: 3,
    value: '已关闭',
    color: 'success',
  },
];
const formInline = ref({
  type: '',
  time: '',
  service: '',
  listType: '',
  status: '',
  managerId: '',
});
const disabledForm = ref(false);
const pageNum = ref(1);
const pageSize = ref(10);
const total = ref(0);
const recordData = ref([]);
const managerList = ref([]);
const contentDilog = ref(false);
const contentRow = ref({});
const contentType = ref('edit');
const detailDialog = ref(false);
const detailRow = ref({});
const handleChanged = () => {
  pageNum.value = 1;
  getBill();
};
const handleSizeChange = (val) => {
  pageNum.value = 1;
  pageSize.value = val;
  getBill();
};
const handleCurrentChange = (val) => {
  pageNum.value = val;
  getBill();
};
const getBill = async () => {
  let param = {
    pageNum: pageNum.value,
    pageSize: pageSize.value,
    problemType: formInline.value.type,
    serviceModule: formInline.value.service,
    status: formInline.value.status,
    managerId: formInline.value.managerId,
  };
  getFeedBackForCreator({
    data: { ...param },
    params: { pageNum: pageNum.value, pageSize: pageSize.value },
  }).then((res) => {
    const { data, code, msg } = res;
    if (code === 200) {
      recordData.value = data?.feedBackData || [];
      total.value = data?.count || 0;
    } else {
      recordData.value = [];
      total.value = 0;
      ElMessage.error(msg || '获取历史服务单信息失败');
    }
  });
};
const statusFormat = (num) => {
  let data = level.find((item) => item.num === num);
  return {
    value: data ? data.value : '--',
    color: data ? data.color : 'info',
  };
};
const getFeedManager = () => {
  getFeedBackManager().then((res) => {
    const { data, code, msg } = res;
    if (code === 200) {
      managerList.value = data;
    } else {
      managerList.value = [];
      ElMessage.error(msg || '获取审批人信息失败');
    }
  });
};
const readDetail = async (row) => {
  detailRow.value = await querySingeBill(row);
  detailDialog.value = true;
};
const updateDetail = async (row, type) => {
  contentRow.value = await querySingeBill(row);
  contentType.value = type;
  contentDilog.value = true;
};
const querySingeBill = async (row) => {
  let result;
  const res = await getFeedBackById({ params: { id: row.id } });
  if (res.code === 200) {
    result = res.data;
  } else {
    ElMessage.error(res.msg || '获取服务单详情失败');
  }
  return result;
};
const repealRecord = (row) => {
  cancelFeedBack({
    data: {
      id: row.id,
    },
  }).then((res) => {
    const { code, msg } = res;
    if (code === 200) {
      ElMessage.success('撤销提单成功');
      getBill();
    } else {
      ElMessage.success(msg || '撤销提单失败');
    }
  });
};
const delRecord = (row) => {
  closeFeedBack({
    data: {
      id: row.id,
    },
  }).then((res) => {
    const { code, msg } = res;
    if (code === 200) {
      ElMessage.success('关闭提单成功');
      getBill();
    } else {
      ElMessage.success(msg || '关闭提单失败');
    }
  });
};
onMounted(async () => {
  if (!app.simpleAuth) {
    getUserRootMenu().then((res) => {
      if (res.code === 200) {
        const menus = res.data;
        serviceList.value = menus.map((item) => ({
          name: item.menuName,
        }));
      }
    });
  }
  getFeedManager();
  await getBill();
});
</script>
<style lang="less" scoped>
.service-record {
  height: 100%;
  overflow-y: auto;
  padding: 16px;
  background-color: #fff;

  .page-title {
    font-size: 16px;
    font-weight: bold;
    color: #000000;
    margin-bottom: 30px;
  }

  .form {
    display: flex;
    margin-left: -45px;
    margin-bottom: 16px;
  }

  .pagination-progress {
    margin-top: 20px;
    display: flex;
    flex-direction: row-reverse;
  }
  .record-table {
    min-height: 300px;
  }
}
</style>
