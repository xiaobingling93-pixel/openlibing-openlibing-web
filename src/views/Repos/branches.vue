<template>
    <div style="padding: 20px">
        <el-button
          v-if="canHandle('repo_branch_manage:add')"
          style="float: right"
          :icon="Plus"
          @click="openDialog('create')"
        >
          创建分支
        </el-button>
        <el-table :data="tableData" stripe>
            <el-table-column label="分支名称" prop="branchName"></el-table-column>
            <el-table-column label="创建人" prop="createBy"></el-table-column>
            <el-table-column label="创建时间" prop="createTime"></el-table-column>
            <el-table-column label="更新人" prop="modify">
                <template #default="scope">{{ scope.row.updateBy || '--' }}</template>
            </el-table-column>
            <el-table-column label="更新时间" prop="modifyTime">
                <template #default="scope">{{ scope.row.modifyTime || '--' }}</template>
            </el-table-column>
            <el-table-column label="操作">
                <template #default="scope">
                    <el-button
                      :disabled="!canHandle('repo_branch_manage:delete')"
                      @click="deleteRow(scope.row)"
                      :icon="Delete"
                      link
                    />
                </template>
            </el-table-column>
        </el-table>
        <el-pagination style="margin-top: 20px; float: right;" v-model:current-page="currentPage"
            v-model:page-size="pageSize" :page-sizes="[10, 20, 30, 50]" :size="size"
            layout="total, sizes, prev, pager, next, jumper" :total="total" @size-change="handleSizeChange"
            @current-change="handleCurrentChange" />
        <el-dialog title="创建分支" v-model="showDialog" :append-to-body="true">
            <el-form :model="form" label-width="120px">
                <el-form-item label="分支名" required props="name">
                    <el-input :disabled="operateType == 'edit'" v-model="form.branchName" />
                </el-form-item>
                <el-form-item v-if="operateType == 'edit'" label="状态" required props="status">
                    <el-switch v-model="form.status" />
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="addBranch">确定</el-button>
                    <el-button @click="cancle">取消</el-button>
                </el-form-item>
            </el-form>
        </el-dialog>
    </div>
</template>

<script setup lang="ts">
import {
    Edit,
    Delete,
    Plus
} from '@element-plus/icons-vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import { onMounted, reactive, ref } from 'vue';
import { queryRepoBranch, deleteRepoBranch, addRepoBranch } from '@/api/api';

interface Branch {
    branchName: string,
    status: boolean,
    createTime?: string,
    creator?: string,
    modifyTime?: string,
    modify?: string,
}
const props = defineProps(['repo']);
const emits = defineEmits(['freshData']);

const form = reactive({
    branchName: '',
    status: false
});

onMounted(() => {
    getBranchedData();
})
let tableData = ref<Branch[]>([]);
const getBranchedData = (() => {
    // 获取产品线数据
    queryRepoBranch({
        data: {
            // projectId: 100003,
            pageNum: currentPage.value,
            pageSize: pageSize.value,
            repoId: props.repo.repoId
        }
    }).then(res => {
        tableData.value = res.data.data;
        total.value = res.data.total;
    })
})
let title = ref('新增分支');
let showDialog = ref(false);
const operateType = ref('create');
const openDialog = (type: string, row?: Branch) => {
    operateType.value = type;
    title.value = type == 'edit' ? '编辑分支' : "新增分支";
    if (type == 'edit') {
        Object.assign(form.branchName, row);
    } else {
        form.branchName = '';
        form.status = true;
    }
    showDialog.value = true;
}

const cancle = () => {
    showDialog.value = false;
}
const currentPage = ref(1);
const pageSize = ref(10);
const size = ref(1);
const total = ref(0);

const handleSizeChange = (val: number) => {
    currentPage.value = 1;
    pageSize.value = val;
    getBranchedData();
}

const handleCurrentChange = (val: number) => {
    currentPage.value = val;
    getBranchedData();
}

const deleteRow = ((row) => {
    ElMessageBox.confirm(
        '确定删除该分支吗',
        'Warning',
        {
            confirmButtonText: 'OK',
            cancelButtonText: 'Cancel',
            type: 'warning',
        }
    )
        .then(() => {
            deleteRepoBranch({
                params: {
                    id: row.branchId
                }
            }).then(() => {
                ElMessage({
                    type: 'success',
                    message: '删除成功'
                })
                currentPage.value = 1;
                getBranchedData();
                emits('freshData');
            })
        })
})

const addBranch = (() => {
    addRepoBranch({
        data: {
            branchName: form.branchName,
            repoId: props.repo.repoId
        }
    }).then(() => {
        ElMessage({
            type: 'success',
            message: '创建分支成功'
        })
        showDialog.value = false;
        getBranchedData();
        emits('freshData');
    })
})

</script>

<style lang="css" scoped>
.top {
    display: flex;
    justify-content: space-between;
}
</style>