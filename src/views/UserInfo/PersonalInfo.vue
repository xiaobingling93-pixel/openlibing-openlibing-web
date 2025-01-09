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
}

getAccountList();
</script>

<template>
    <div class="account-bind">
        <el-table stripe border :data="tableData" style="width: 100%">
            <el-table-column type="index" label="序号" width="80" />
            <el-table-column prop="accountName" label="角色" />
            <el-table-column prop="accountPlatform" label="产线" />
            <el-table-column prop="createTime" label="产品" />
            <el-table-column prop="createTime" label="项目" />
            <el-table-column prop="createTime" label="仓库" />
            <el-table-column prop="createTime" label="创建时间" />
        </el-table>
        <el-pagination
            v-model:current-page="page.page"
            v-model:page-size="page.pageSize"
            :page-sizes="[10, 20, 30, 40]"
            :size="page.pageSize"
            background
            layout="total, sizes, prev, pager, next, jumper"
            :total="page.total"
            @size-change="getAccountList"
            @current-change="nextPage"
        />
    </div>
</template>

<style lang="scss" scoped>
.account-bind {
    padding: 32px;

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