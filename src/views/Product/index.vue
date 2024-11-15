<template>
    <div class="product-container">
        <div class="top">
            <h3>产品</h3>
            <div>
                <el-select @change="changeProdctLine" v-model="productLine" placeholder="请选择产品线" style="width: 240px">
                    <el-option v-for="item in options" :key="item.productlineId" :label="item.productlineName"
                        :value="item.productlineId" />
                </el-select>
                <el-button
                  v-if="canHandle('product_manage:add')"
                  style="margin-left: 20px;"
                  type="primary"
                  @click="openDialog('create', {})"
                >
                  新增产品
                </el-button>
            </div>
        </div>
        <el-table :data="tableData" fit stripe>
            <template #empty>
              <Empty />
            </template>
            <el-table-column label="产品" prop="productName"></el-table-column>
            <el-table-column label="状态" prop="status">
                <template #default="scope">{{ scope.row.productStatus === '1' ? '在用' : '废弃' }}</template>
            </el-table-column>
            <el-table-column label="创建人" prop="createBy"></el-table-column>
            <el-table-column label="创建时间" prop="createTime"></el-table-column>
            <el-table-column label="更新人" prop="updateBy">
                <template #default="scope">{{ scope.row.updateBy || '--' }}</template>
            </el-table-column>
            <el-table-column label="更新时间" prop="updateTime">
                <template #default="scope">{{ scope.row.updateTime || '--' }}</template>
            </el-table-column>
            <el-table-column label="操作">
                <template #default="scope">
                    <el-button :disabled="scope.row.productStatus === '0'" @click="openDialog('edit', scope.row)"
                        :icon="Edit" link />
                </template>
            </el-table-column>
        </el-table>
        <el-pagination background style="margin-top: 20px; float: right;" v-model:current-page="currentPage"
            v-model:page-size="pageSize" :page-sizes="[10, 20, 30, 50]" :size="size"
            layout="total, sizes, prev, pager, next, jumper" :total="total" @size-change="handleSizeChange"
            @current-change="handleCurrentChange" />
        <el-dialog :title="title" v-model="showDialog">
            <el-form :rules="formRules" ref="ruleFormRef" :model="form" label-width="120px">
                <el-form-item label="产品名称" required prop="name">
                    <el-input :disabled="operateType == 'edit'" v-model="form.name" />
                </el-form-item>
                <el-form-item v-if="operateType == 'edit'" label="状态" required prop="status">
                    <el-switch active-value="1" inactive-value="0" v-model="form.status" />
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="submit" :loading="submitLoading">确定</el-button>
                    <el-button @click="cancle">取消</el-button>
                </el-form-item>
            </el-form>
        </el-dialog>
    </div>
</template>

<script setup lang="ts">
import {
    Edit
} from '@element-plus/icons-vue';
import { onMounted, reactive, ref } from 'vue';
import { getProductLine, getProduct, addProduct, invalidProduct } from '@/api/api';
import { ElMessage, ElMessageBox } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import Empty from '@/majun/src/components/Empty.vue';

interface ProductLineType {
    productlineName: string,
    productlineId: string
}

interface Product {
    productName: string,
    productId: string,
    productStatus: boolean,
    createTime?: string,
    createBy?: string,
    modifyTime?: string,
    modify?: string,
}

const ruleFormRef = ref<FormInstance>();
const formRules = reactive<FormRules<any>>({
    name: [
        { required: true, message: '请输入产品名称', trigger: 'blur' }
    ]
})
const submitLoading = ref(false);
onMounted(() => {
    getProductLineData();
})
const productLine = ref('');
const options = ref<ProductLineType[]>([]);
const getProductLineData = (() => {
    // 获取产品线数据
    getProductLine({
        params: {
            pageNum: currentPage.value,
            pageSize: pageSize.value
        }
    }).then(res => {
        options.value = res.data.data;
        productLine.value = res.data.data[0]?.productlineId;
        getProductData();
    }).catch(() => {
        options.value = [];
        productLine.value = '';
    })
})

const changeProdctLine = (value => {
    productLine.value = value;
    currentPage.value = 1;
    getProductData();
})

let tableData = ref<Product[]>([]);
const getProductData = (() => {
    // 获取产品线数据
    getProduct({
        data: {
            productlineId: productLine.value,
            productId: '',
            pageNum: currentPage.value,
            pageSize: pageSize.value
        }
    }).then(res => {
        tableData.value = res.data.data;
        total.value = res.data.total;
    }).catch(() => {
        tableData.value = [];
        total.value = 0;
    })
})
let title = ref('新增产品');
const form = reactive({
    name: '',
    id: '',
    status: false
});

let showDialog = ref(false);
const operateType = ref('create');
const openDialog = (type: string, row: any) => {
    operateType.value = type;
    title.value = type == 'edit' ? '编辑产品' : "新增产品";
    showDialog.value = true;
    if (type == 'edit') {
        form.name = row.productName;
        form.id = row.productId;
        form.status = row.productStatus;
    } else {
        form.name = '';
        form.status = true;
    }
}

const submit = () => {
    console.log(form);
    if (operateType.value == 'edit') {
        ElMessageBox.confirm(
            '确定废弃该产品吗，废弃操作不可逆，无法重新激活',
            'Warning',
            {
                confirmButtonText: 'OK',
                cancelButtonText: 'Cancel',
                type: 'warning',
            }
        )
            .then(() => {
                submitLoading.value = true;
                invalidProduct({
                    params: {
                        id: form.id
                    }
                }).then(() => {
                    ElMessage({
                        type: 'success',
                        message: '修改成功'
                    })
                    getProductData();
                }).finally(() => {
                    showDialog.value = false;
                })
            })

    } else {
        if (!ruleFormRef.value) {
            return;
        }
        ruleFormRef.value.validate((valid) => {
            if (valid) {
                submitLoading.value = true;
                addProduct({
                    params: {
                        productlineId: productLine.value,
                        productName: form.name
                    }
                }).then(() => {
                    ElMessage({
                        type: 'success',
                        message: '添加成功'
                    })
                    getProductData();
                }).finally(() => {
                    showDialog.value = false;
                    submitLoading.value = false;
                })
            }
        })
    }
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
    getProductData();
}

const handleCurrentChange = (val: number) => {
    currentPage.value = val;
    getProductData();
}

</script>

<style lang="less" scoped>
.product-container{
  padding: 20px;
  background-color: #ffffff;
  height: 100%;
  .top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }
}

</style>