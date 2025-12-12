<template>
  <el-dialog
    v-model="showScanResultDialog"
    :title="title"
    width="1000"
    destroy-on-close
    align-center
  >
    <el-table
      :data="tableData"
      :header-cell-style="{
        background: '#f4f6fa',
        height: '40px',
        borderBottom: '1px solid #f0f0f0',
        fontSize: '12px',
        lineHeight: '20px',
      }"
      row-key="signatureId"
      :row-style="{ height: '40px' }"
      :height="!tableData?.length || tableData?.length <= 5 ? '260px' : '450px'"
      :show-overflow-tooltip="true"
      @selection-change="handleSelectionChange"
    >
      <template #empty>
        <Empty />
      </template>
      <el-table-column type="selection" width="40" :selectable="selectable">
      </el-table-column>
      <el-table-column
        v-for="column in columns"
        :key="column.prop"
        :label="column.label"
        :prop="column.prop"
        :width="column.width"
      >
        <template #default="scope">
          <span v-if="column.prop === 'baselineState'">
            <el-tag
              :type="scope.row[column.prop] === true ? 'success' : 'info'"
            >
              {{ scope.row[column.prop] === true ? '已基线' : '未基线' }}
            </el-tag>
          </span>
          <span v-else-if="column.prop === 'scanTime'">
            {{ formatTime(scope.row[column.prop]) }}
          </span>
          <span v-else>{{ scope.row[column.prop] }}</span>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      class="repo-manage-pager"
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :page-sizes="[10, 20, 40, 50]"
      layout="sizes,total,prev,pager,next"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
    <template #footer>
      <div class="btn-wrap">
        <el-button type="primary" @click="confirmBaseline">基线</el-button>
        <el-button @click="closeDialog">取消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, onMounted, defineProps } from 'vue';
import { getInterfaceScanResult, postInterfaceBaseline } from '@/api/api';
import { ElMessage } from 'element-plus';
import Empty from '@/components/Empty.vue';
import dayjs from 'dayjs';

const props = defineProps({
  title: {
    type: String,
    default: '',
  },
  gitUrl: {
    type: String,
    default: '',
  },
  branch: {
    type: String,
    default: '',
  },
});

const showScanResultDialog = defineModel(false);

const columns = ref([
  {
    prop: 'name',
    label: '接口名称',
  },
  {
    prop: 'filePath',
    label: '接口路径',
  },
  {
    prop: 'type',
    label: '接口类型',
    width: '100',
  },
  {
    prop: 'parameters',
    label: '接口参数',
  },
  {
    prop: 'returnType',
    label: '返回类型',
  },
  {
    prop: 'baselineState',
    label: '基线状态',
    width: '90',
  },
  {
    prop: 'lineNumber',
    label: '行号',
    width: '50',
  },
  {
    prop: 'scanTime',
    label: '扫描时间',
    width: '160',
  },
]);
const tableData = ref([]);
const currentPage = ref(1);
const pageSize = ref(10);

const multipleSelection = ref([]);
const handleSelectionChange = (val) => {
  multipleSelection.value = val.map((item) => item.signatureId);
};

onMounted(() => {
  getList();
});

const getList = async () => {
  try {
    const res = await getInterfaceScanResult({
      params: {
        gitUrl: props.gitUrl,
        branch: props.branch,
      },
    });
    if (res && res.code === 200) {
      // 处理扫描结果
      tableData.value = res.data || [];
    } else {
      ElMessage.error(res.message || '获取扫描结果失败');
    }
  } catch (error) {
    ElMessage.error('获取扫描结果异常');
  }
};

const selectable = (row, index) => {
  // 只允许未基线的接口被选中
  return row.baselineState === false;
};

const handleSizeChange = (val: number) => {
  currentPage.value = 1;
  pageSize.value = val;
  getList();
};

const handleCurrentChange = (val: number) => {
  currentPage.value = val;
  getList();
};

const confirmBaseline = async () => {
  if (multipleSelection.value.length === 0) {
    return ElMessage.warning('请至少选择一个接口进行基线设置');
  }
  try {
    const res = await postInterfaceBaseline({
      params: {
        status: true,
      },
      data: multipleSelection.value,
    });
    if (res) {
      ElMessage.success('基线设置成功');
      getList();
    } else {
      ElMessage.error(res.message || '基线设置失败');
    }
  } catch (error) {
    ElMessage.error('基线设置异常');
  }
};

const closeDialog = () => {
  showScanResultDialog.value = false;
};

const formatTime = (time) => {
  return time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '';
};
</script>

<style lang="less" scoped>
.role-mapping-top-row {
  display: flex;
  align-items: center;
  width: calc(100% - 44px);

  .gitcode-role-top-column {
    flex: 1;
  }

  .open-libing-role-top-column {
    flex: 1;
  }
}

.role-mapping-content-row {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 0 0 15px 0;

  .gitcode-role-content-column {
    margin: 0 20px 0px 0;
    flex: 1;
  }
  .open-libing-role-content-column {
    margin: 0 20px 0px 0;
    flex: 1;
  }
}

.btn-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
