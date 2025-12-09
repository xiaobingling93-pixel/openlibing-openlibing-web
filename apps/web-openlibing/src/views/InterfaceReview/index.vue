<template>
  <div class="gitCode-md">
    <div class="gitCode-container">
      <div class="gitCode-area">
        <div class="gitCode-area-left">
          <el-input
            v-model="searchQuery"
            placeholder="搜索接口名称、路径、入参、返回类型、文件名称、代码仓"
            clearable
            @change="getTableData"
            style="width: 400px"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <el-button class="ml5" type="primary" @click="getTableData">
            查询
          </el-button>
        </div>
        <div class="gitCode-area-right">
          <span class="width-10"></span>
          <el-button type="primary" @click="openDialog('batch-agree')">
            批量同意
          </el-button>
          <el-button type="danger" @click="openDialog('batch-reject')">
            批量拒绝
          </el-button>
        </div>
      </div>
      <div class="gitCode-table">
        <el-table
          :data="filterTableData"
          height="calc(100vh - 260px)"
          border
          @selection-change="handleSelectionChange"
        >
          <template #empty>
            <Empty />
          </template>
          <el-table-column type="selection" width="40" align="center" />
          <el-table-column
            v-for="column in columns"
            :key="column.prop"
            :prop="column.prop"
            :label="column.label"
            :filters="column.filters"
            :filter-method="column.filters ? filterHandler : undefined"
          >
            <template #default="scope">
              <template v-if="column.prop === 'changeType'">
                <el-tag
                  v-if="scope.row[column.prop]"
                  :type="changeTypeMap[scope.row[column.prop]]"
                  effect="plain"
                >
                  {{ scope.row[column.prop] }}
                </el-tag>
                <span v-else>-</span>
              </template>
              <span v-else>{{ scope.row[column.prop] || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作列" align="center" width="180">
            <template #default="scope">
              <el-button
                type="primary"
                size="small"
                @click="openDialog('agree', scope.row)"
              >
                同意
              </el-button>
              <el-button
                type="danger"
                size="small"
                @click="openDialog('reject', scope.row)"
              >
                拒绝
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      custom-class="gitCode-dialog"
      center
    >
      <el-form :model="formData" label-width="80px">
        <el-form-item label="评审意见">
          <el-input
            type="textarea"
            v-model="formData.comments"
            placeholder="请输入评审意见"
            rows="4"
          ></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleClose">取 消</el-button>
          <el-button type="primary" @click="submitDialog">确 定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { Search } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { postInterfaceScanList, postInterfaceOpinion } from '@/api/api';
import { useRoute } from 'vue-router';
import { useAppStore } from '@/stores/app';

const route = useRoute();

const app = useAppStore();
const createBy = app.user?.gitcodeName?.[0];

const changeOptions = ref([
  { value: '增加', text: '增加' },
  { value: '删除', text: '删除' },
  { value: '修改', text: '修改' },
]);
const changeTypeMap: Record<string, string> = {
  增加: 'success',
  删除: 'danger',
  修改: 'warning',
};
const typeOptions = ref([
  { value: 'GET', text: 'GET' },
  { value: 'POST', text: 'POST' },
  { value: 'PUT', text: 'PUT' },
  { value: 'DELETE', text: 'DELETE' },
]);
const columns = ref([
  { prop: 'name', label: '接口名称' },
  { prop: 'filePath', label: '接口路径' },
  { prop: 'type', label: '接口类型', filters: typeOptions.value },
  { prop: 'parameters', label: '接口入参' },
  { prop: 'returnType', label: '接口返回类型' },
  { prop: 'fileName', label: '文件名称' },
  { prop: 'repo', label: '代码仓' },
  { prop: 'changeType', label: '变更类型', filters: changeOptions.value },
]);
const tableData = ref([]);
const filterTableData = computed(() => {
  if (!searchQuery.value) {
    return tableData.value;
  }
  return tableData.value.filter((item: any) => {
    const query = searchQuery.value.toLowerCase();
    return (
      item.name?.toLowerCase().includes(query) ||
      item.filePath?.toLowerCase().includes(query) ||
      item.parameters?.toLowerCase().includes(query) ||
      item.returnType?.toLowerCase().includes(query) ||
      item.fileName?.toLowerCase().includes(query) ||
      item.repo?.toLowerCase().includes(query) ||
      !query
    );
  });
});

onMounted(() => {
  getTableData();
});

const filterHandler = (value: string, row: any, column: any) => {
  const property = column.property;
  return row[property] === value;
};
const handleSelectionChange = (selection: any[]) => {
  multipleSelection.value = selection;
};

const getTableData = async () => {
  // 这里可以添加实际的数据获取逻辑
  const { taskName, taskNumber } = route.query;
  try {
    const res = await postInterfaceScanList({
      data: { taskName, taskNumber },
    });
    if (res) {
      tableData.value = res.data || [];
    } else {
    }
  } catch (error) {}
};

const searchQuery = ref('');
const multipleSelection = ref([]);

const dialogVisible = ref(false);
const dialogTitle = ref('');
const formData = ref({ comments: '' });

const actionType = ref('');
const currentRow = ref(null);

const openDialog = (action: string, row?: any) => {
  actionType.value = action;
  currentRow.value = row || null;

  if (action === 'agree') {
    dialogTitle.value = '同意接口';
  } else if (action === 'reject') {
    dialogTitle.value = '拒绝接口';
  } else if (action === 'batch-agree') {
    if (!multipleSelection.value.length) {
      ElMessage.warning('请选择至少一条数据进行操作');
      return;
    }
    dialogTitle.value = '批量同意接口';
  } else if (action === 'batch-reject') {
    if (!multipleSelection.value.length) {
      ElMessage.warning('请选择至少一条数据进行操作');
      return;
    }
    dialogTitle.value = '批量拒绝接口';
  }
  formData.value.comments = '';
  dialogVisible.value = true;
};

const handleClose = () => {
  dialogVisible.value = false;
};

const submitDialog = () => {
  const data = initParams();

  postInterfaceOpinion({
    params: { status: actionType.value.includes('agree') ? true : false },
    data,
  })
    .then((res) => {
      if (res && res.code === 200) {
        ElMessage.success('操作成功');
        getTableData();
      } else {
        ElMessage.error(res.message || '操作失败');
      }
    })
    .catch(() => {
      ElMessage.error('操作异常');
    });
  dialogVisible.value = false;
};

const initParams = () => {
  const row: any = actionType.value.includes('batch')
    ? multipleSelection.value
    : [currentRow.value];

  const data = row.map((item: any) => ({
    signatureId: item.signatureId,
    opinion: formData.value.comments,
    interfaces: JSON.stringify(item),
    createBy,
  }));

  return data;
};
</script>
<style lang="scss" scoped>
.gitCode-md {
  height: 100%;
  padding: 20px;
  .gitCode-container {
    padding: 20px;
    background-color: #ffffff;
    height: 100%;
    border-radius: 6px;
  }
  :deep(.el-form-item) {
    margin-bottom: 0;
  }
}

.gitCode-area {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
}

.gitCode-table {
  margin-top: 20px;
}

.width-10 {
  width: 10px;
  display: inline-block;
}

.ml5 {
  margin-left: 5px;
}
</style>
<style lang="scss">
.el-dialog[custom-class='gitCode-dialog'] .el-dialog__header {
  text-align: left;
}
</style>
