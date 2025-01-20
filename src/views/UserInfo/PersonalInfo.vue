<script setup lang="ts">
import { ref } from 'vue';
import { getUserRole } from '@/api/api';

const tableData = ref([]);
const page = ref(initData());

async function getAccountList() {
    const res = await getUserRole({ params: { pageNum: page.value.page, pageSize: page.value.pageSize } });

    tableData.value = res?.data?.list || [];
    page.value.total = res?.data?.total;
}

function initData() {
    return {
        page: 1,
        total: 0,
        pageSize: 10
    };
}

function nextPage() {
    page.value.page = page.value.page + 1;
    getAccountList();
}

getAccountList();
</script>

<template>
    <div class="personal-info">
        <el-table stripe border :data="tableData" style="width: 100%">
            <el-table-column type="index" label="序号" width="80" />
            <el-table-column prop="roleName" label="角色" />
            <el-table-column prop="productlineName" label="产线" />
            <el-table-column prop="productName" label="产品" />
            <el-table-column prop="projectName" label="项目" />
            <el-table-column prop="repoName" label="仓库" />
            <el-table-column prop="createTime" label="创建时间" />
        </el-table>
        <div class="p-p">
            <el-pagination
                v-model:current-page="page.page"
                v-model:page-size="page.pageSize"
                :page-sizes="[10, 20, 30, 40]"
                size="small"
                background
                layout="total, sizes, prev, pager, next, jumper"
                :total="page.total"
                @size-change="getAccountList"
                @current-change="nextPage"
            />
        </div>
    </div>
</template>

<style lang="scss" scoped>
.personal-info {
    padding: 32px;

    .p-p {
        padding: 8px 0;
        display: flex;
        flex-direction: row-reverse;
    }

    h4 {
        margin: 20px 0;
    }

    .account-list {
        display: flex;

        & > div {
            text-align: center;
            padding: 0 20px;
            cursor: pointer;

            &:hover {
                span {
                    color: #5e7ce0;
                }
            }

            img {
                width: 30px;
            }
        }
    }
}
</style>