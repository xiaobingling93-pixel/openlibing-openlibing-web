<template>
  <div class="bulletinBoard-container">
    <div class="bulletinBoard-header">
      <div class="txt">信息公告栏管理</div>
      <div class="queryList">
        <div class="btns">
          <el-button @click="handleDelete('')">批量删除</el-button>
          <el-button type="primary" @click="openDialog(false)">新增</el-button>
        </div>
      </div>
    </div>
    <div class="cl-table">
      <el-table border :data="tableData" @selection-change="selectionChange" style="width: 100%" max-height="calc(100vh - 280px)">
        <template #empty>
          <Empty />
        </template>
        <el-table-column type="selection"></el-table-column>
        <el-table-column prop="title" label="标题"></el-table-column>
        <el-table-column prop="isEnabled" label="是否启用">
          <template #default="{ row }">
            {{ row.isEnabled === '1' ? '已启用' : '未启用' }}
          </template>
        </el-table-column>
        <el-table-column prop="startTime" label="生效时间"></el-table-column>
        <el-table-column prop="expirationTime" label="失效时间"></el-table-column>
        <el-table-column prop="operated" label="操作" width="200">
          <template #default="{ row }">
            <el-tooltip content="编辑">
              <el-button @click="handleEdit(row)" type="text" class="buttonIcon">
                <i class="iconfont icon-bianji1-copy"></i>
              </el-button>
            </el-tooltip>
            <el-tooltip content="删除">
              <el-button @click="handleDelete(row)" type="text" class="buttonIcon">
                <i class="iconfont icon-shanchu"></i>
              </el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="cl-pagenation">
      <el-pagination
        background
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="currentPage"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
      >
      </el-pagination>
    </div>
    <el-dialog
      v-if="dialogVisible"
      :title="isEdit ? '编辑' : '新增'"
      v-model="dialogVisible"
      :close-on-click-modal="false"
      custom-class="backendDialog"
      width="900px"
    >
      <detailForm
        :currentBulletin="checkedRow"
        :isEdit="isEdit"
        @refresh="search"
        @cancel="dialogVisible = false"
      />
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import Empty from '@/components/Empty.vue';
import detailForm from './detailForm.vue';
import {
  getBulletinBoard,
  deleteBulletinBoard
} from '@/api/api';

const tableData = ref([]);
const selectedRows = ref([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);
const dialogVisible = ref(false);
const isEdit = ref(false);
const checkedRow = ref({});

const search = () => {
  currentPage.value = 1;
  getTableData();
};

const getTableData = () => {
  //
};

const handleSizeChange = (val) => {
  pageSize.value = val;
  search();
};

const handleCurrentChange = (val) => {
  currentPage.value = val;
  getTableData();
};

const selectionChange = (val) => {
  selectedRows.value = val;
};

const handleEdit = (val) => {
  checkedRow.value = { ...val };
  openDialog(true);
};

const handleDelete = (val) => {
  //
};

const openDialog = (val) => {
  dialogVisible.value = true;
  isEdit.value = val;
};

</script>

<style lang="less" scoped>
.bulletinBoard-container {
  background-color: #ffffff;
  border-radius: 4px;
  padding: 16px 0;
  height: 100%;
  .bulletinBoard-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;
    padding: 0 20px 16px 20px;
    border-bottom: 1px solid #cfd5e3;
    .queryList {
      display: flex;
      align-items: center;
    }
    .txt {
      font-size: 16px;
      color: #191a36;
    }
    .btns {
      margin-left: 25px;
      .el-button {
        padding: 10px 12px;
        font-size: 14px;
      }
    }
  }
  .cl-pagenation {
    display: flex;
    justify-content: flex-end;
  }
}
</style>

