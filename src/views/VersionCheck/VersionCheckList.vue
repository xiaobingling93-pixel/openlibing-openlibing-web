<template>
    <div class="container-version-check-list">
        <majun-table
            v-if="tableCol && tableCol.length"
            v-loading="historyLoading"
            :tableData="versionCheckList"
            ref="versionTableRef"
        >
            <template #empty>
                <div class="nodata center">{{ $t('common.empty') }}</div>
            </template>
            <el-table-column
                v-for="item in tableCol"
                :key="item.id"
                :sortable="item.isSort"
                :sort-method="(a, b) => handleHeaderSort(a, b, item.prop)"
                :min-width="item.width"
                :prop="item.prop"
                :fixed="item.isfixed"
                :show-overflow-tooltip="true"
                :label="$t(item.label)"
            >
                <template #header>
                    <filter-dropdown
                        @change="filter"
                        v-if="item.filters"
                        :name="item.prop"
                        :prop="item.prop"
                        :type="item.filterType"
                        :label="$t(item.label)"
                        :options="item.filters"
                        style="color: #000; cursor: pointer; font-size: 13px"
                    />
                    <span v-else> {{ $t(item.label) }}</span>
                </template>
                <template #default="{ row, treeNode }">
                    <template v-if="item.list && item.list.length">
                        <el-table-column
                            v-for="child in item.list"
                            :key="child.id"
                            :min-width="child.width"
                            :prop="child.prop"
                            :label="$t(child.label)"
                            :sortable="child.isSort"
                            :sort-method="(a, b) => handleHeaderSort(a, b, child.prop)"
                            :show-overflow-tooltip="true"
                        >
                            <template #default="{ row, treeNode }">
                                <div
                                    v-if="
                                        child.prop === 'unsolvedIssueCount' ||
                                        child.prop === 'ignoredIssueCount'
                                    "
                                    :class="{ [child.prop]: true }"
                                >
                                    {{ handleData(row[child.prop]) }}
                                </div>
                                <span v-else :class="{ [child.prop]: true }">
                                    {{ row[child.prop] || '0' }}
                                </span>
                            </template>
                        </el-table-column>
                    </template>
                    <span
                        class="ellipsis link"
                        v-if="item.isLink"
                        @click="linkPr(row[item.linkUrl])"
                    >
                        {{ row[item.prop] || '--' }}
                    </span>
                    <div
                        v-else-if="item.prop === 'taskStatus'"
                        :class="{
                            result: true,
                            pass: row.taskStatus === '成功',
                            interception: row.taskStatus === '失败',
                        }"
                    >
                        <img
                            src="@/majun/src/assets/images/staticCheck/通过.png"
                            v-if="row.taskStatus === '成功'"
                        />
                        <img
                            src="@/majun/src/assets/images/staticCheck/未通过.png"
                            v-if="row.taskStatus === '失败'"
                        />
                        <span>{{ handleData(row[item.prop]) }}</span>
                    </div>
                    <div v-else-if="item.prop === 'operate'" :class="{ [item.prop]: true }">
                        <el-tooltip
                            class="box-item"
                            effect="dark"
                            content="执行"
                            placement="top-start"
                        >
                            <el-icon class="operate-btn" size="20"><VideoPlay /></el-icon>
                        </el-tooltip>
                        <el-tooltip
                            class="box-item"
                            effect="dark"
                            content="查看历史检查结果"
                            placement="top-start"
                        >
                            <el-icon class="operate-btn" size="20" @click="showHistoryResult(row)"
                                ><Clock
                            /></el-icon>
                        </el-tooltip>
                    </div>
                    <div v-else :class="[item.prop, 'ellipsis']">
                        {{ handleData(row[item.prop]) }}
                    </div>
                </template>
            </el-table-column>
        </majun-table>
        <el-pagination
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="pageNum"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="pageSize"
            :total="total"
            background
            layout="total ,sizes, prev, pager, next , jumper"
            class="pagination center"
        ></el-pagination>
        <el-dialog
            v-model="historyDialogVisible"
            destroy-on-close
            title="历史检查结果"
            width="80%"
            @close="historyDialogClose"
        >
            <majun-table
                v-loading="dialogHistoryLoading"
                :tableData="historyResultList"
                ref="historyTableRef"
            >
                <template #empty>
                    <div class="nodata center">{{ $t('common.empty') }}</div>
                </template>
                <el-table-column
                    v-for="item in historyTableCol"
                    :key="item.id"
                    :sortable="item.isSort"
                    :sort-method="(a, b) => handleHeaderSort(a, b, item.prop)"
                    :min-width="item.width"
                    :prop="item.prop"
                    :fixed="item.isfixed"
                    :show-overflow-tooltip="true"
                    :label="$t(item.label)"
                >
                    <template #default="{ row, treeNode }">
                        <template v-if="item.list && item.list.length">
                            <el-table-column
                                v-for="child in item.list"
                                :key="child.id"
                                :min-width="child.width"
                                :prop="child.prop"
                                :label="$t(child.label)"
                                :sortable="child.isSort"
                                :sort-method="(a, b) => handleHeaderSort(a, b, child.prop)"
                                :show-overflow-tooltip="true"
                            >
                                <template #default="{ row, treeNode }">
                                    <div
                                        v-if="
                                            child.prop === 'unsolvedIssueCount' ||
                                            child.prop === 'ignoredIssueCount'
                                        "
                                        :class="{ [child.prop]: true }"
                                    >
                                        {{ handleData(row[child.prop]) }}
                                    </div>
                                    <span v-else :class="{ [child.prop]: true }">
                                        {{ row[child.prop] || '0' }}
                                    </span>
                                </template>
                            </el-table-column>
                        </template>
                        <span
                            class="ellipsis link"
                            v-if="item.isLink"
                            @click="linkPr(row[item.linkUrl])"
                        >
                            {{ row[item.prop] || '--' }}
                        </span>
                        <div
                            v-else-if="item.prop === 'taskStatus'"
                            :class="{
                                result: true,
                                pass: row.taskStatus === '成功',
                                interception: row.taskStatus === '失败',
                            }"
                        >
                            <img
                                src="@/majun/src/assets/images/staticCheck/通过.png"
                                v-if="row.taskStatus === '成功'"
                            />
                            <img
                                src="@/majun/src/assets/images/staticCheck/未通过.png"
                                v-if="row.taskStatus === '失败'"
                            />
                            <span>{{ handleData(row[item.prop]) }}</span>
                        </div>
                        <div
                            v-else-if="item.prop === 'taskCheckResult'"
                            :class="{
                                result: true,
                                pass: row.taskCheckResult === '通过',
                                interception: row.taskCheckResult === '不通过',
                            }"
                        >
                            <img
                                src="@/majun/src/assets/images/staticCheck/通过.png"
                                v-if="row.taskCheckResult === '通过'"
                            />
                            <img
                                src="@/majun/src/assets/images/staticCheck/未通过.png"
                                v-if="row.taskCheckResult === '不通过'"
                            />
                            <span>{{ handleData(row[item.prop]) }}</span>
                        </div>
                        <div v-else :class="[item.prop, 'ellipsis']">
                            {{ handleData(row[item.prop]) }}
                        </div>
                    </template>
                </el-table-column>
            </majun-table>
            <el-pagination
                @size-change="handleHistorySizeChange"
                @current-change="handleHistoryCurrentChange"
                :current-page="historyPaginaton.pageNum"
                :page-sizes="[10, 20, 50, 100]"
                :page-size="historyPaginaton.pageSize"
                :total="historyPaginaton.total"
                background
                layout="total ,sizes, prev, pager, next , jumper"
                class="pagination center"
            ></el-pagination>
        </el-dialog>
    </div>
</template>

<script>
import { VideoPlay, Clock } from '@element-plus/icons-vue';
import { getFullTaskResult, getFullTaskResultHistory } from '@/api/api';
import filterDropdown from '@/majun/src/components/filterDropdown.vue';
import MajunTable from '@/majun/src/components/MajunTable.vue';
import { safeOpen } from '@/majun/src/utils/until';

export default {
    name: 'versionCheckList',
    props: ['tableCol'],
    data() {
        return {
            historyLoading: false,
            versionCheckList: [],
            pageNum: 1,
            pageSize: 10,
            total: 0,
            filterResult: '',
            historyDialogVisible: false,
            dialogHistoryLoading: false,
            historyDialogData: {},
            historyResultList: [],
            historyPaginaton: {
                pageNum: 1,
                pageSize: 10,
                total: 0,
            },
            historyTableCol: [
                {
                    id: 1,
                    label: 'common.repo',
                    width: 140,
                    prop: 'repositoryName',
                    linkUrl: 'repositoryUrl',
                    isLink: true,
                },
                {
                    id: 2,
                    label: 'common.branch',
                    prop: 'repositoryBranch',
                },
                {
                    id: 3,
                    label: 'staticCheck.list.executeTime',
                    prop: 'latestCheckTime',
                },
                {
                    id: 4,
                    label: 'common.TaskStatus',
                    prop: 'taskStatus',
                },
                {
                    id: 5,
                    label: 'common.Problem',
                    list: [
                        {
                            id: 6,
                            isSort: true,
                            label: 'staticCheck.detail.question.unhandled',
                            prop: 'unsolvedIssueCount',
                        },
                        {
                            id: 7,
                            isSort: true,
                            label: 'staticCheck.detail.question.ignored',
                            prop: 'ignoredIssueCount',
                        },
                    ],
                },
                {
                    id: 8,
                    label: 'staticCheck.list.taskResult',
                    prop: 'taskCheckResult',
                },
            ],
        };
    },
    computed: {},
    components: { filterDropdown, MajunTable, VideoPlay, Clock },
    methods: {
        handleData(value) {
            if ([null, undefined, ''].includes(value)) {
                return '--';
            }
            if ([0, '0'].includes(value)) {
                return 0;
            }
            return value;
        },
        filter(filters) {
            this.filterResult = filters.data[0] ? filters.data[0].value : '';
            this.getVersionCheckList();
        },
        linkPr(url) {
            let linkUrl = url;
            if (url.includes('.git')) {
                linkUrl = url.replace('.git', '');
            }
            safeOpen(linkUrl);
        },
        handleSizeChange(val) {
            this.pageNum = 1;
            this.pageSize = val;
            this.getVersionCheckList();
        },
        handleCurrentChange(val) {
            this.pageNum = val;
            this.getVersionCheckList();
        },
        getVersionCheckList() {
            this.historyLoading = true;
            getFullTaskResult({
                params: {
                    pageNum: this.pageNum,
                    pageSize: this.pageSize,
                },
                data: {},
            }).then(res => {
                if (res.status === 200) {
                    this.versionCheckList = res.data.list.map(item => {
                        switch (item.taskStatus) {
                            case '0':
                                item.taskStatus = '失败';
                                break;
                            case '1':
                                item.taskStatus = '成功';
                                break;
                            case '2':
                                item.taskStatus = '未执行检查';
                                break;
                            default:
                                break;
                        }
                        return item;
                    });
                    this.total = res.data.total;
                }
                this.historyLoading = false;
            });
        },
        handleHeaderSort(a, b, colum) {
            let firstNumber = a[colum];
            let secondNumber = b[colum];
            return firstNumber > secondNumber || -1;
        },
        handleHistorySizeChange(val) {
            this.historyPaginaton.pageNum = 1;
            this.historyPaginaton.pageSize = val;
            this.getVersionCheckHistoryList();
        },
        handleHistoryCurrentChange(val) {
            this.historyPaginaton.pageNum = val;
            this.getVersionCheckHistoryList();
        },
        getVersionCheckHistoryList() {
            this.dialogHistoryLoading = true;
            getFullTaskResultHistory({
                params: {
                    pageNum: this.historyPaginaton.pageNum,
                    pageSize: this.historyPaginaton.pageSize,
                },
                data: {
                    repositoryUrl: this.historyDialogData.repositoryUrl,
                },
            }).then(res => {
                if (res.status === 200) {
                    this.historyResultList = res.data.list.map(item => {
                        switch (item.taskStatus) {
                            case '0':
                                item.taskStatus = '失败';
                                break;
                            case '1':
                                item.taskStatus = '成功';
                                break;
                            case '2':
                                item.taskStatus = '未执行检查';
                                break;
                            default:
                                break;
                        }

                        switch (item.taskCheckResult) {
                            case '0':
                                item.taskCheckResult = '不通过';
                                break;
                            case '1':
                                item.taskCheckResult = '通过';
                                break;
                            default:
                                break;
                        }

                        return item;
                    });
                    this.historyPaginaton.total = res.data.total;
                }
                this.dialogHistoryLoading = false;
            });
        },
        showHistoryResult(row) {
            this.historyDialogVisible = true;
            this.historyDialogData = row;
            this.getVersionCheckHistoryList();
        },
        historyDialogClose() {
            this.historyDialogData = {};
            this.historyResultList = [];
            this.historyPaginaton = {
                pageNum: 1,
                pageSize: 10,
                total: 0,
            };
        },
    },
    mounted() {
        this.getVersionCheckList();
    },
    beforeDestroy() {},
};
</script>

<style lang="less" scoped>
.container-version-check-list {
    width: 100%;
    height: 100%;
    position: relative;
    .link {
        cursor: pointer;
        color: #4971ff;
    }
    .pipeline-name {
        padding: 0 10px;
    }
    .list {
        .ci-number {
            color: rgb(19, 135, 255);
            text-decoration: underline;
            &:hover {
                cursor: pointer;
            }
        }
    }
    .pagination {
        justify-content: flex-end;
        width: 100%;
        height: 35px;
        margin-top: 35px;
        bottom: 10px;
        background: #fff;
    }
    .failedStatus {
        cursor: unset;
        color: rgba(0, 0, 0, 0.5);
    }
    .unsolvedIssueCount {
        color: #f06077;
    }
    .solvedIssueCount {
        color: #41cf79;
    }

    .ignoredIssueCount {
        color: #999999;
    }
    .result {
        cursor: pointer;
        display: flex;
        align-items: center;
        &.pass {
            color: #41cf79;
        }
        &.interception {
            color: #f06077;
        }
        img {
            height: 14px;
            margin-right: 9px;
        }
    }
    .pr-line {
        width: 100%;
        display: flex;
        align-items: center;
        .col-line {
            height: 46px;
            border-right: 1px dashed #d9d9d9;
        }
        .last-col-line {
            height: 23px;
            margin-bottom: 23px;
            border-right: 1px dashed #d9d9d9;
        }
        .row-line {
            // height: 1px;
            flex-shrink: 0;
            width: 10px;
            margin-right: 4px;
            border-bottom: 1px dashed #d9d9d9;
        }
    }

    .operate-btn {
        margin: 0 10px;
        cursor: pointer;
        color: #333;

        &:hover {
            color: #4971ff;
        }
    }
}
</style>

<style lang="less">
.container-version-check-list {
    .el-table {
        // border: 1px solid #ccc;
        .el-table__empty-block {
            width: 100% !important;
        }
        .cell {
            display: flex;
            align-items: center;
        }
        .el-table__indent {
            padding-left: 8px !important;
        }
    }
    thead {
        tr {
            border: 1px solid #e2e3e8;
        }
    }
    .el-table__placeholder {
        width: 0;
    }
}
</style>
