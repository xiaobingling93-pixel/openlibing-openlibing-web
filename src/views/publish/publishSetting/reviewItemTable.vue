<template>
  <div class="review-item-container">
    <div class="query-list">
      <div class="query-item">
        <el-input
          v-model="keyword"
          placeholder="请输入关键字搜索"
          prefix-icon="el-icon-search"
          clearable
          @change="search"
        >
        </el-input>
      </div>
      
      <div class="btns">
        <el-button
          type="primary"
          @click="openDialog('add')"
        >
          新建
        </el-button>
        <el-button
          @click="confirmDelete(null)"
        >
          批量删除
        </el-button>
      </div>
    </div>
    <div class="table">
      <publishTable 
        :data-list="tableData"
        :columns="columns"
        :pagination="pagination"
        :multiple="true"
        @currentPageChange="currentPageChange"
        @sizeChange="sizeChange"
        @handleCellClick="handleCellClick"
        @selectionChange="selectionChange"
      />
    </div>
  <el-dialog
    :title="dialogType === 'add' ? '新建评审项' : '修改评审项'"
    v-model="showDialog"
    destroy-on-close
    :append-to-body="false"
    width="600px"
    :close-on-click-modal="false"
  >
    <el-form
      :model="dialogFormInfor"
      label-width="auto"
      :rules="formRules"
      label-position="left"
      ref="reviewItemForm"
    >
      <el-form-item label="版本类型" prop="versionType">
        <el-select
          v-model="dialogFormInfor.versionType"
          multiple
          placeholder="版本类型"
          :disabled="dialogType === 'update'"
        >
          <el-option
            v-for="option in versionList"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item
        label="评审内容"
        prop="content"
      >
        <el-input
          v-model="dialogFormInfor.content"
          placeholder="请输入评审内容"
          type="textarea"
          :rows="6"
          maxlength="500"
          show-word-limit
        >
        </el-input>
      </el-form-item>
    </el-form>
    <div class="dialogBtns">
      <el-button type="primary" @click="saveInfo">
        确定
      </el-button>
      <el-button type="" class="cancel" @click="cancel">
        取消
      </el-button>
    </div>
  </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAppStore } from '@/stores/app';
const router = useRouter();
const route = useRoute();
const app = useAppStore();
import publishTable from '../publishReview/components/publishTable.vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import {
  getPublishReviewItem,
  addPublishReviewItem,
  updatePublishReviewItem,
  deletePublishReviewItem,
} from '@/api/api';

const columns = ref([
  { label: '评审内容', prop: 'content' },
  { label: '版本类型', prop: 'type' },
  {
    label: '操作',
    prop: 'operation',
    width: '200',
    icons: [
      {
        label: '修改',
        icon: 'iconfont icon-bianji1-copy',
        fnName: 'handleEdit',
        type: 'icon',
        operationModule: '添加发布评审单'
      },
      {
        label: '删除',
        icon: 'iconfont icon-shanchu',
        fnName: 'handleDelete',
        type: 'icon',
        operationModule: '删除发布模版'
      }
    ]
  }
])
const versionList = [
  { label: '补丁', value: '补丁' },
  { label: '完整', value: '完整' }
];
const keyword = ref('');
const tableData = ref([
  {}
]);
const selectedTableData = ref([]);
const dialogFormInfor = ref({});
const dialogType = ref('');
const showDialog = ref(false);
const reviewItemForm = ref<FormInstance>();
const formRules = reactive<FormRules<any>>({
  content: [
    { required: true, message: '请输入', trigger: 'blur' }
  ],
  versionType: [
    { required: true, message: '请选择', trigger: 'change' }
  ],
});

const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  total: 0,
});

const search = () => {
  pagination.value.pageNum = 1;
  getTableData();
};

const currentPageChange = (val) => {
  pagination.value.pageNum = val;
  getTableData();
};

const sizeChange = (val) => {
  pagination.value.pageSize = val;
  search();
};

const getTableData = () => {
  const { pageNum, pageSize } = pagination.value;
  getPublishReviewItem(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {
        pageNum,
        pageSize,
        keyword: keyword.value,
      }
    },
    {},
  ).then(res => {
    const { code, data } = res;
    if(code === 200) {
      const { list, total } = data;
      tableData.value = list || [];
      pagination.value.total = total || 0;
    } else {
      tableData.value = [];
      pagination.value.total = 0;
    }
  }).catch(() => {
    tableData.value = [];
    pagination.value.total = 0;
  });
};

const selectionChange = (val) => {
  selectedTableData.value = val;
};

const openDialog = (type, value) => {
  dialogType.value = type;
  showDialog.value = true;
  dialogFormInfor.value = value || {};

};

const confirmDelete = (data) => {
  if(!data && !selectedTableData.value.length) {
    ElMessage({
      type: 'warning',
      message: '请选择数据',
    });
    return;
  }
  ElMessageBox.confirm(
    '是否确定删除？',
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(() => {
      const ids = data ? [data.id] : selectedTableData.value.map(item => item.id);
      deletePublishReviewItem(
        {
          params: {
            projectId: app.projectInfo?.projectId,
          },
          data: ids
        }
      ).then(res => {
        if(res.code === 200) {
          ElMessage({
            type: 'success',
            message: '删除成功',
          });
          search();
        }
      })
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '已取消',
      })
    })
};

const handleCellClick = (fnName, { prop, data }) => {
  const func = functionsMap[fnName];
  if (typeof func === 'function') {
    func(prop, data);
  }
};

const functionsMap = {
  handleEdit: (prop, data) => {
    openDialog('update', data);
  },
  handleDelete: (prop, data) => {
    confirmDelete(data);
  }
};


const saveInfo = () => {
  if (!reviewItemForm.value) {
    return;
  }
  reviewItemForm.value.validate((valid) => {
    if (valid) {
      if(dialogType.value === 'add') {
        addField();
      } else {
        updateField();
      }
    }
  })
};

const addField = () => {
  addPublishReviewItem(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: dialogFormInfor.value
    },
  ).then(res => {
    if(res.code === 200) {
      ElMessage({
        type: 'success',
        message: '添加成功',
      });
      showDialog.value = false;
    }
  })
};

const updateField = () => {
  updatePublishReviewItem(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: dialogFormInfor.value
    },
  ).then(res => {
    if(res.code === 200) {
      ElMessage({
        type: 'success',
        message: '修改成功',
      });
      showDialog.value = false;
    }
  })
};

const cancel = () => {
  showDialog.value = false;
  dialogFormInfor.value =  {};
};

watch(
  () => app.projectInfo,
  () => {
    if (app.projectInfo?.projectId) {
      search();
    }
  },
  {
    immediate: true,
  },
);

</script>

<style lang="less" scoped>
.review-item-container{
  .query-list{
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    .query-item{
      display: flex;
      align-items: center;
      width: 400px;
      text-align: right;
    }
    .btns {
      .el-button {
        padding: 9px 13px;
        border-radius: 4px;
        margin-left:12px;
      }
    }
  }
  .dialogBtns{
    text-align: center;
    margin-top: 20px;
  }
}
</style>