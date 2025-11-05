<template>
  <div class="muti-repo-container">
    <div class="ow-container">
      <div class="top back-icon pointer" @click="backToList">
        <el-icon size="20" style="margin-right: 5px"> <Back /> </el-icon>返回
      </div>
      <div class="top-content">
        <el-button
          type="primary"
          @click="addMultRepoDebugging"
          v-uem-record="{ operationModule: '新增多仓联调' }"
        >
          新增多仓联调</el-button
        >
        <el-form :inline="true" :model="formInline" class="ml-10">
          <el-form-item>
            <el-date-picker
              style="width: 380px"
              v-model="formInline.time"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              value-format="YYYY-MM-DD HH:mm:ss"
              @change="handleSearch"
            >
            </el-date-picker>
          </el-form-item>
        </el-form>
      </div>
      <el-table
        ref="multRepoTableRef"
        :data="multRepoTableData"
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
        max-height="calc(100vh - 270px)"
        show-overflow-tooltip
      >
        <template #empty>
          <Empty />
        </template>

        <el-table-column
          v-for="columnItem in multRepoTableColumn"
          :column-key="columnItem.prop"
          :label="columnItem.label"
          :prop="columnItem.prop"
          :min-width="columnItem.width"
        >
          <template #default="{ row }">
            <div v-if="columnItem.prop === 'status'">
              <el-tag
                :style="{ width: '60px' }"
                :type="statusMap[row.status].type"
                effect="light"
              >
                {{ statusMap[row.status].label }}
              </el-tag>
            </div>
            <div v-if="columnItem.prop === 'prDetail'">
              <el-button type="text" @click="showDetail(row)"
                >展示详情</el-button
              >
            </div>
            <div v-if="columnItem.prop === 'yellowUrl'">
              <el-button type="text" @click="jumpYellowLink">跳转</el-button>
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
    </div>
    <multRepoDrawer
      v-if="showMultRepoDrawer"
      v-model="showMultRepoDrawer"
      ref="multRepoDrawerRef"
      :owner-list="ownerList"
      @close="closeMultRepoDrawer"
    />
    <el-dialog v-model="dialogVisible" title="PR详情" width="900">
      <div>
        <el-table
          ref="detailTableRef"
          :data="detailTableData"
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
          show-overflow-tooltip
        >
          <template #empty>
            <Empty />
          </template>

          <el-table-column
            v-for="columnItem in detailTableColumn"
            :column-key="columnItem.prop"
            :label="columnItem.label"
            :prop="columnItem.prop"
            :min-width="columnItem.width"
          >
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import {
  ref,
  onMounted,
  onUnmounted,
  watch,
  reactive,
  onBeforeMount,
  computed,
} from 'vue';
import Empty from '@/components/Empty.vue';
import {
  queryPlatformOwner,
  multiRepoInfoAxios,
  multiRepoParamAxios,
} from '@/api/api';
import { useRouter } from 'vue-router';
import { useAppStore } from '@/stores/app';
import useRouterActive from '@/hooks/routerActive.js';
import multRepoDrawer from './multRepoDrawer.vue';
import { goToNotice } from '@/utils/until.js';
import { MINDIE_ALL_MR_SMOKE } from '@/assets/js/config.json';

const router = useRouter();
const app = useAppStore();
const active = useRouterActive();

const multRepoTableRef = ref(null);
const multRepoTableData = ref([]);
const multRepoTableColumn = ref([
  {
    label: 'ID',
    prop: 'id',
  },
  {
    label: '状态',
    prop: 'status',
  },
  {
    label: '起始时间',
    prop: 'startTime',
  },
  {
    label: '结束时间',
    prop: 'endTime',
  },
  {
    label: '执行人',
    prop: 'execUser',
  },
  {
    label: 'PR详情',
    prop: 'prDetail',
  },
  {
    label: '黄区链接',
    prop: 'yellowUrl',
  },
]);

const statusMap = ref({
  running: {
    label: '执行中',
    type: 'info',
  },
  success: {
    label: '成功',
    type: 'success',
  },
  failed: {
    label: '失败',
    type: 'danger',
  },
});

const formInline = ref({
  time: '',
});

const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  total: 0,
});

const handleSizeChange = (val) => {
  pagination.value.pageNum = 1;
  pagination.value.pageSize = val;
  getMultRepoTableData();
};

const handleCurrentChange = (val) => {
  pagination.value.pageNum = val;
  getMultRepoTableData();
};

const handleSearch = () => {
  pagination.value.pageNum = 1;
  getMultRepoTableData();
};

const getMultRepoTableData = () => {
  multRepoTableData.value = [];

  multiRepoInfoAxios(
    {
      data: {
        pageNum: pagination.value.pageNum,
        pageSize: pagination.value.pageSize,
        operationStartDate: formInline.value?.time
          ? formInline.value?.time[0]
          : '',
        operationEndDate: formInline.value?.time
          ? formInline.value?.time[1]
          : '',
      },
    },
    {
      restfulParams: {
        projectId: app.projectInfo?.projectId,
      },
      enabledAuth: active.value,
    },
  ).then((res) => {
    multRepoTableData.value = res?.data?.list || [];
    pagination.value.total = res?.data?.totalCount || 0;
  });
};

const backToList = () => {
  router.push({
    name: 'prManage',
  });
};

const showMultRepoDrawer = ref(false);
const ownerList = ref([]);

const addMultRepoDebugging = () => {
  showMultRepoDrawer.value = true;
};

const closeMultRepoDrawer = (status) => {
  showMultRepoDrawer.value = false;
  if (status) {
    handleSearch();
  }
};

const queryOwners = () => {
  queryPlatformOwner(
    {
      params: {
        projectId: app.projectInfo?.projectId,
        platform: 'gitee',
        assumePr: '1',
      },
    },
    {
      enabledAuth: active.value,
    },
  ).then((res) => {
    const { code, data, msg } = res;
    if (code === 200) {
      ownerList.value = data.map((item) => {
        return {
          value: item,
          label: item,
        };
      });
    }
  });
};

const currentRowData = ref({});
const dialogVisible = ref(false);
const detailTableData = ref([]);
const detailTableColumn = ref([
  {
    label: '仓库所属空间',
    prop: 'owner',
  },
  {
    label: '代码仓',
    prop: 'repo',
  },
  {
    label: 'PR序号',
    prop: 'prNumber',
  },
]);

const getMultRepoParamData = () => {
  detailTableData.value = [];

  multiRepoParamAxios({
    params: {
      pipelineId: currentRowData.value.id,
    },
  }).then((res) => {
    detailTableData.value = res?.data || [];
  });
};

const showDetail = (rowData) => {
  currentRowData.value = rowData;
  getMultRepoParamData();
  dialogVisible.value = true;
};

const jumpYellowLink = () => {
  goToNotice(MINDIE_ALL_MR_SMOKE);
};

watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      queryOwners();
      getMultRepoTableData();
    }
  },
  {
    immediate: true,
  },
);
</script>

<style lang="less" scoped>
.ml-10 {
  margin-left: 10px;
}
.muti-repo-container {
  padding: 20px;
  height: 100%;
  .ow-container {
    background-color: #ffffff;
    height: 100%;
    padding: 20px;
    overflow: auto;
  }
  .top {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    margin-bottom: 15px;
  }

  .back-icon {
    margin-bottom: 15px;
    font-size: 18px;
    font-weight: 700;
    width: 70px;
  }

  .top-content {
    display: flex;
  }

  .cl-pagination {
    display: flex;
    margin-top: 20px;
  }
}

.pointer {
  cursor: pointer;
}
</style>
