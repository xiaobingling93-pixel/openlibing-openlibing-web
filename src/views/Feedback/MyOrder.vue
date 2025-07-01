<template>
    <div class="issue">
        <div class="issue-form">
            <div class="subTitle">
                我的服务单
            </div>
            <el-form label-width="auto" :model="issueInForm">
                <el-form-item label="服务模块">
                    <el-select placeholder="请选择服务模块" clearable v-model="issueInForm.serviceModule" style="width: 200px"
                        @change="getIssueList">
                        <el-option v-for="item in serviceList" :key="item.value" :label="item.name" :value="item.name">
                        </el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="问题类型">
                    <el-select placeholder="请选择问题类型" clearable v-model="issueInForm.problemType" @change="getIssueList"
                        style="width: 200px">
                        <el-option v-for="item in feedbackTypeList" :key="item.value" :label="item.label"
                            :value="item.name">
                        </el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="任务状态">
                    <el-select placeholder="请选择任务状态" clearable v-model="issueInForm.status" @change="getIssueList"
                        style="width: 200px">
                        <el-option v-for="(item, index) in level" :label="item.value" :value="item.num"></el-option>
                    </el-select>
                </el-form-item>
            </el-form>
        </div>
        <div class="issue-table">
            <el-table :data="issueList" border style="width: 100%"
                :header-cell-style="{ background: '#eff3f8', height: '48px' }"
                :row-style="{ height: '48px', borderColor: '#DFE1E6' }">
                <template #empty>
                    <Empty />
                </template>
                <el-table-column label="标题" min-width="100" prop="title">
                </el-table-column>
                <el-table-column label="问题类型" min-width="100" prop="problemType">
                </el-table-column>
                <el-table-column label="提单人" min-width="100" prop="creator">
                </el-table-column>
                <el-table-column label="服务模块" min-width="100" prop="serviceModule">
                </el-table-column>
                <el-table-column label="创建时间" min-width="100" prop="createTime">
                </el-table-column>
                <el-table-column label="期望时间" min-width="100" prop="expectDate">
                </el-table-column>
                <el-table-column label="等待验证时间" min-width="100" prop="waitVerifyTime">
                </el-table-column>
                <el-table-column label="任务状态" min-width="100">
                    <template #default="scope">
                        <el-tag :type="statusFormat(scope.row.status).color" size="small">
                            {{ statusFormat(scope.row.status).value }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column label="任务进度" min-width="100">
                    <template #default="scope">
                        <el-progress :percentage="scope.row.progress" />
                    </template>
                </el-table-column>
                <el-table-column label="是否超时" min-width="100" fixed="right">
                    <template #default="scope">
                        <el-tag
                            :type="checkTimeout(scope.row.expectDate) && (scope.row.status == 1) ? 'danger' : 'success'"
                            size="small">
                            {{ checkTimeout(scope.row.expectDate) && (scope.row.status == 1) ?
                                '已超时' : '未超时' }} </el-tag>
                    </template>
                </el-table-column>
                <el-table-column label="操作" width="220" fixed="right">
                    <template #default="scope">
                        <el-button @click="handleClick(scope.row.id)" type="text" size="small">查看详情</el-button>
                        <el-button :disabled="scope.row.status !== 1"
                            @click="scope.row.status === 1 && changeprogress(scope.row)" type="text"
                            size="small">更新进度</el-button>
                    </template>
                </el-table-column>
            </el-table>
            <div class="pagination">
                <el-pagination background @size-change="handleSizeChange" @current-change="handleCurrentChange"
                    :current-page="issueInForm.pageNum" :page-sizes="[10, 20, 50, 100]"
                    :page-size="issueInForm.pageSize" layout="total, sizes, prev, pager, next, jumper"
                    :total="total"></el-pagination>
            </div>
        </div>
        <div class="el-drawer-main" v-if="isOpenDrawer">
            <el-drawer :before-close="handleCloseDrawer" v-model="isOpenDrawer" :with-header="false" :size="800"
                direction="rtl" ref="drawer">
                <div class="drawer-title">
                    <span>服务单详情</span>
                </div>
                <div class="drawer-content">
                    <div class="drawer-content-item">
                        <span class="drawer-content-item-title">服务单标题</span>
                        <span class="drawer-content-item-content">{{ serviceDetail.title }}</span>
                    </div>
                </div>
                <div class="drawer-content">
                    <div class="drawer-content-item">
                        <span class="drawer-content-item-title">提交人</span>
                        <span class="drawer-content-item-content">{{ serviceDetail.creator }}</span>
                    </div>
                    <div class="drawer-content-item">
                        <span class="drawer-content-item-title">联系方式</span>
                        <span class="drawer-content-item-content">{{ serviceDetail.contact }}</span>
                    </div>
                    <div class="drawer-content-item">
                        <span class="drawer-content-item-title">时间</span>
                        <span class="drawer-content-item-content">{{ serviceDetail.createTime }}</span>
                    </div>
                    <div class="drawer-content-item">
                        <span class="drawer-content-item-title">状态</span>
                        <span class="drawer-content-item-content">{{ serviceDetail.createTime }}</span>
                    </div>
                </div>
                <div class="drawer-content">
                    <div class="drawer-content-item">
                        <span class="drawer-content-item-title">服务单描述</span>
                        <span class="drawer-content-item-content" v-html="handleBillDes(serviceDetail.content)"></span>
                    </div>
                </div>
                <div class="drawer-content">
                    <div class="drawer-content-item">
                        <span class="drawer-content-item-title">处理结果</span>
                        <span class="drawer-content-item-content">
                            【问题原因】：{{ serviceDetail.cause }}<br />
                            【处理方案】：{{ serviceDetail.solution }}<br />
                            【处理结果】：{{ serviceDetail.resolved }}<br />
                        </span>
                    </div>
                </div>
            </el-drawer>
        </div>
        <el-dialog v-model="dialogVisible" title="修改服务单进度" width="500" :before-close="handleClose">
            <el-form ref="progressFormRef" style="max-width: 600px" :model="progressForm" :rules="progressRules"
                label-width="auto">
                <el-form-item label="进度" prop="progress">
                    <el-input v-model="progressForm.progress" />
                </el-form-item>
                <el-form-item label="问题原因" prop="cause">
                    <el-input v-model="progressForm.cause" />
                </el-form-item>
                <el-form-item label="解决方案" prop="solution">
                    <el-input v-model="progressForm.solution" />
                </el-form-item>
                <el-form-item label="处理结果" prop="resolved">
                    <el-input v-model="progressForm.resolved" />
                </el-form-item>
            </el-form>
            <template #footer>
                <div class="dialog-footer">
                    <el-button type="primary" @click="submitprogress">确定</el-button>
                    <el-button @click="dialogVisible = false">关闭</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>
<script setup>
import { ref, reactive, onMounted } from 'vue'
import Empty from '@/components/Empty.vue';
import { getFeedBackById, getFeedBackForHandler,updateFeedBackProgress } from '@/api/api';
import { handleContent } from '@/utils/until'
import { ElMessage } from 'element-plus'
const serviceList = ref([
    { name: "项目管理" },
    { name: "版本级检查" },
    { name: "门禁检查" },
    { name: "规则集" },
    { name: "防投毒规则集" },
    { name: "检测中心" },
    { name: "代码仓管理" },
    { name: "Committer管理" },
    { name: "PR管理" },
    { name: "流水线" },
    { name: "合法合规" },
    { name: "发布评审"},
    { name: "OBS制品仓"},
])
const feedbackTypeList = ref([{ name: "新需求", value: "新需求" }, { name: "问题修复", value: "问题修复" }, { name: "优化建议", value: "优化建议" }])
const dialogVisible = ref(false)
const progressFormRef = ref(null)
const issueInForm = reactive({
    serviceModule: '',
    problemType: '',
    status: '',
    pageNum: 1,
    pageSize: 10
})
const progressForm = reactive({
    id: '',
    progress: 0,
    cause: '',
    solution: '',
    resolved: ''
})
const progressRules = reactive({
    progress: [
        { required: true, message: '请输入进度', trigger: 'blur' },
    ],
    cause: [
        { required: true, message: '请输入问题原因', trigger: 'blur' },
    ],
    solution: [
        { required: true, message: '请输入处理方案', trigger: 'blur' },
    ],
    resolved: [
        { required: true, message: '请输入处理结果', trigger: 'blur' },
    ],
})
const level = [
    {
        num: -1,
        value: '已撤销',
        color: 'info',
    },
    {
        num: 0,
        value: '待受理',
        color: 'danger',
    },
    {
        num: 1,
        value: '处理中',
        color: 'primary',
    },
    {
        num: 2,
        value: '待验证',
        color: 'warning',
    },
    {
        num: 3,
        value: '已关闭',
        color: 'success',
    },
];

// 表格数据
const issueList = ref([])

// 数据总数
const total = ref(0)

// 抽屉是否打开
const isOpenDrawer = ref(false)

// 服务单详情
const serviceDetail = ref({})

onMounted(() => {
    getIssueList()
})
// 处理分页每页显示条数变化
const handleSizeChange = (newSize) => {
    issueInForm.pageSize = newSize
    getIssueList()
}

// 处理分页当前页变化
const handleCurrentChange = (newPage) => {
    issueInForm.pageNum = newPage
    getIssueList()
}
const handleCloseDrawer = () => {
    isOpenDrawer.value = false
}
const handleClose = () => {
    dialogVisible.value = false
}
const statusFormat = (num) => {
    let data = level.find(item => item.num === num);
    return {
        value: data ? data.value : '--',
        color: data ? data.color : 'black',
    };
}
const checkTimeout = (expectDate) => {
    // 将 expectDate 转换为 Date 对象
    const expectedDateObj = new Date(expectDate);

    // 获取当前日期
    const currentDateObj = new Date();

    // 清除当前日期的时间部分，只保留日期部分
    currentDateObj.setHours(0, 0, 0, 0);

    // 比较两个日期
    return expectedDateObj <= currentDateObj;
}

const handleClick = (id) => {
    getFeedBackById({ params: { id: id } }).then(res => {
        if (res.code == 200) {
            serviceDetail.value = res.data
            isOpenDrawer.value = true
        }
    })
}

const handleBillDes = (des) => {
    const filterHtml = handleContent(des)
    return filterHtml
}

// 获取问题列表
const getIssueList = () => {
    let postData = {
        serviceModule: issueInForm.serviceModule,
        problemType: issueInForm.problemType,
        status: issueInForm.status
    }
    getFeedBackForHandler({
        data: postData, params: {
            pageNum: issueInForm.pageNum,
            pageSize: issueInForm.pageSize
        }
    }).then(res => {
        if (res.code == 200) {
            issueList.value = res.data.feedBackData
            total.value = res.data.count
        }
    })
}

const changeprogress = (row) => {
    progressForm.id = row.id
    progressForm.progress = row.progress
    progressForm.cause = row.cause
    progressForm.solution = row.solution
    progressForm.resolved = row.resolved
    dialogVisible.value = true
}

const submitprogress = () => {
    let postData = {
        id: progressForm.id,
        progress: progressForm.progress,
        cause: progressForm.cause,
        solution: progressForm.solution,
        resolved: progressForm.resolved
    }
    updateFeedBackProgress({
        data: postData
    }).then(res => {
        if (res.code == 200) {
            ElMessage.success('修改成功')
            dialogVisible.value = false
            getIssueList()
        }
    })
}

</script>
<style lang="less" scoped>
.issue {
    width: 100%;
    min-height: 100%;
    background: #fff;
    padding: 0 20px 20px 20px;
    box-sizing: border-box;

    .issue-form {
        width: 100%;

        .el-form {
            display: flex;
            align-items: center;

            .el-form-item {
                margin: 0 20px 16px;

                &:first-child {
                    margin-left: 0;
                }
            }
        }

        .subTitle {
            font-size: 16px;
            font-weight: 700;
            color: #1A2029;
            padding: 20px 0 20px 0;
        }
    }

    .issue-table {
        .check-result {
            display: flex;
            align-items: center;

            img {
                width: 16px;
                height: 16px;
                margin-right: 5px;
            }

            &.unovertime {
                color: #DFDFE6;
            }

            &.overtime {
                color: #EF124B;
            }
        }
    }

    .el-drawer-main {
        width: 100%;
        height: 100%;
        padding: 20px;

        .drawer-title {
            font-size: 16px;
            font-weight: 700;
            color: #000;
            border-bottom: 1px solid #DFDFE6;
            padding-bottom: 10px;
        }

        .drawer-content {
            padding: 20px 0 20px 0;
            display: flex;
            flex-direction: row;
            border-bottom: 1px dashed #DFDFE6;

            .drawer-content-item {
                display: flex;
                flex-direction: column;
                margin-right: 20px;

                .drawer-content-item-title {
                    font-size: 14px;
                    color: #999;
                    margin-bottom: 5px;
                }

                .drawer-content-item-content {
                    font-size: 16px;
                    color: #000;
                }
            }

        }
    }

    .pagination {
        display: flex;
        margin-top: 20px;
        flex-direction: row-reverse;
    }
}
</style>
<style lang="less">
.v-modal {
    background-color: rgba(51, 71, 98, 0.5);
}
</style>