<template>
    <div class="issue">
        <div class="issue-form">
            <div class="subTitle">
                审核服务单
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
                <el-form-item label="责任人">
                    <el-select placeholder="请选择责任人" clearable v-model="issueInForm.handlerId" @change="getIssueList"
                        style="width: 200px">
                        <el-option v-for="item in supportList" :key="item.userId" :label="item.userName"
                            :value="item.userId">
                        </el-option>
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
                <el-table-column label="评审人" min-width="100" prop="manager">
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
                <el-table-column label="责任人" min-width="100" prop="handler">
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
                        <el-button :disabled="scope.row.status !== 0"
                            @click="scope.row.status === 0 && closeServiceList(scope.row)" type="text"
                            size="small">关闭服务单</el-button>
                        <!-- <el-button :disabled="scope.row.status !== 0"
                            @click="scope.row.status === 0 && handleDeleted(scope.row.id)" type="text"
                            size="small">删除</el-button> -->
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
            <el-drawer :before-close="handleClose" v-model="isOpenDrawer" :with-header="false" :size="800"
                direction="rtl" ref="drawer">
                <div class="container">
                    <div class="column">服务单详情</div>
                    <div class="service-detail">
                        <div class="service-tl-cn">
                            <span>{{ serviceListDetails.title || "无标题" }}</span>
                        </div>
                        <div class="service-des">
                            <div class="des-item">
                                <div class="des-label">
                                    <img src="@/majun/src/assets/images/management/createrName.png" alt="">
                                    <span class="font-color">提单人</span>
                                </div>
                                <div class="service-ds-cn">{{ serviceListDetails.creator || '--' }}</div>
                            </div>
                            <div class="des-item">
                                <div class="des-label">
                                    <img src="@/majun/src/assets/images/management/createDate.png" alt="">
                                    <span class="font-color">提单时间</span>
                                </div>
                                <div class="service-ds-cn">{{ serviceListDetails.createTime || '--' }}</div>
                            </div>
                            <div class="des-item">
                                <div class="des-label">
                                    <img src="@/majun/src/assets/images/management/contactWay.png" alt="">
                                    <span class="font-color">联系方式</span>
                                </div>
                                <div class="service-ds-cn">{{ serviceListDetails.contact || '--' }}</div>
                            </div>
                            <div class="des-item">
                                <div class="des-label">
                                    <img src="@/majun/src/assets/images/management/status.png" alt="">
                                    <span class="font-color">状态</span>
                                </div>
                                <el-tag :type="statusFormat(serviceListDetails.status).color" size="small">
                                    {{ statusFormat(serviceListDetails.status).value }}
                                </el-tag>
                            </div>
                            <div class="des-item">
                                <div class="des-label">
                                    <img src="@/majun/src/assets/images/management/header.png" alt="">
                                    <span class="font-color">问题类型</span>
                                </div>
                                <div class="service-ds-cn">{{ serviceListDetails.problemType || '--' }}</div>
                            </div>
                            <div class="des-item">
                                <div class="des-label">
                                    <img src="@/majun/src/assets/images/management/content.png" alt="">
                                    <span class="font-color">描述</span>
                                </div>
                                <div class="service-ds-cn">
                                    <span v-html="handleBillDes(serviceListDetails.content)"
                                        @click.stop="enlargeImages($event)"></span>
                                </div>
                            </div>
                            <div class="des-item">
                                <div class="des-label">
                                    <img src="@/majun/src/assets/images/management/result.png" alt="">
                                    <span class="font-color">处理结果</span>
                                </div>
                                <div class="service-ds-cn result">
                                    <p>
                                        <span>【问题原因】:</span>
                                        <span>{{ serviceListDetails.cause }}</span>
                                    </p>
                                    <p style="margin-top: 10px">
                                        <span>【解决方案】:</span>
                                        <span>{{ serviceListDetails.solution }}</span>
                                    </p>
                                    <p style="margin-top: 10px">
                                        <span>【处理结果】:</span>
                                        <span>{{ serviceListDetails.resolved }}</span>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="seivice-duty">
                        <div class="des-item" v-if="serviceListDetails.serviceLevel !== null">
                            <div class="des-label">
                                <img src="@/majun/src/assets/images/management/header.png" alt="">
                                <span class="font-color">服务评价</span>
                            </div>
                            <div class="service-ds-cn serviceLevel">
                                <span>{{ $t('feedBack.ServiceEvaluationTip') }}</span>
                                <el-rate v-model="serviceListDetails.serviceLevel" disabled></el-rate>
                            </div>
                        </div>
                        <template v-if="serviceListDetails.status == 0 || serviceListDetails.status == 1">
                            <div class="des-item elForm">
                                <div class="des-label">
                                    <img src="@/majun/src/assets/images/management/expectDate.png" alt="">
                                    <span class="font-color">服务单分配</span>
                                </div>
                                <el-form label-width="124px" :model="dutyInForm" :rules="dutyInRule">
                                    <el-form-item label="开发责任人" prop="handlerId">
                                        <el-select v-model="dutyInForm.handlerId" placeholder="请选择开发责任人" filterable>
                                            <el-option v-for="item in supportList" :key="item.userId"
                                                :label="item.userName" :value="item.userId"></el-option>
                                        </el-select>
                                    </el-form-item>
                                    <el-form-item label="期望结束时间" prop="expectDate">
                                        <el-date-picker type="date" placeholder="请选择期望结束时间" style="width: 100%"
                                            value-format="YYYY-MM-DD" format="YYYY-MM-DD"
                                            v-model="dutyInForm.expectDate">
                                        </el-date-picker>
                                    </el-form-item>
                                    <el-button type="primary"
                                        @click="assignResponsibility(serviceListDetails.id)">保存</el-button>
                                </el-form>
                            </div>
                        </template>
                        <template v-else>
                            <div class="des-item">
                                <div class="des-label">
                                    <img src="@/majun/src/assets/images/management/header.png" alt="">
                                    <span class="font-color">开发责任人</span>
                                </div>
                                <div class="service-ds-cn">{{ serviceListDetails.handler || '--' }}</div>
                            </div>
                            <div class="des-item">
                                <div class="des-label">
                                    <img src="@/majun/src/assets/images/management/expectDate.png" alt="">
                                    <span class="font-color">期望结束时间</span>
                                </div>
                                <div class="service-ds-cn">{{ serviceListDetails.expectDate || '--' }}</div>
                            </div>
                            <div class="des-item">
                                <div class="des-label">
                                    <img src="@/majun/src/assets/images/management/expectDate.png" alt="">
                                    <span class="font-color">实际完成时间</span>
                                </div>
                                <div class="service-ds-cn">{{ serviceListDetails.endDate || '--' }}</div>
                            </div>
                        </template>
                    </div>
                </div>
            </el-drawer>
        </div>
    </div>
</template>
<script setup>
import { ref, reactive, onMounted } from 'vue'
import Empty from '@/components/Empty.vue';
import { getFeedBackMaintainer, getFeedBackForManager, getFeedBackById, assignFeedBack, closeFeedBack } from '@/api/api';
import { handleContent } from '@/utils/until'
import { ElMessage } from 'element-plus'
const supportList = ref([])
const serviceList = ref([{ name: "项目管理" }, { name: "版本级检查" }, { name: "门禁检查" }, { name: "规则集" }, { name: "检测中心" }, { name: "代码仓管理" }, { name: "流水线" }, { name: "合法合规" }])
const feedbackTypeList = ref([{ name: "新需求", value: "新需求" }, { name: "问题修复", value: "问题修复" }, { name: "优化建议", value: "优化建议" }])
const issueInForm = reactive({
    serviceModule: '',
    problemType: '',
    status: '',
    handlerId: '',
    pageNum: 1,
    pageSize: 10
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

onMounted(() => {
    getFeedBackMaintainer().then(res => {
        if (res.code == 200) {
            supportList.value = res.data
        }
    })
    getIssueList()
})
// 表格数据
const issueList = ref([])

// 数据总数
const total = ref(0)

// 抽屉是否打开
const isOpenDrawer = ref(false)

// 服务单详情
const serviceListDetails = ref({})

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
// 分配责任人表单数据
const dutyInForm = reactive({
    handlerId: '',
    expectDate: ''
})

// 分配责任人表单规则
const dutyInRule = reactive({
    handlerId: [
        { required: true, message: '请选择开发责任人', trigger: 'change' }
    ],
    expectDate: [
        { required: true, message: '请选择期望结束时间', trigger: 'change' }
    ]
})

// 获取问题列表
const getIssueList = () => {
    let postData = {
        serviceModule: issueInForm.serviceModule,
        problemType: issueInForm.problemType,
        status: issueInForm.status,
        handlerId: issueInForm.handlerId,

    }
    getFeedBackForManager({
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

const handleBillDes = (des) => {
    const filterHtml = handleContent(des)
    return filterHtml
}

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

// 关闭抽屉
const handleClose = () => {
    isOpenDrawer.value = false
}

// 点击查看详情
const handleClick = (id) => {
    getFeedBackById({ params: { id: id } }).then(res => {
        if (res.code == 200) {
            serviceListDetails.value = res.data
            isOpenDrawer.value = true
        }
    })
}

// 关闭服务单
const closeServiceList = (row) => {
    closeFeedBack({ data: { id: row.id } }).then(res => {
        if (res.code == 200) {
            ElMessage.success('关闭成功')
        }
    })
    // 发起请求关闭服务单
    // 请求成功后重新获取问题列表
    getIssueList()
}

// 删除服务单
const handleDeleted = (id) => {
    // 发起请求删除服务单
    // 请求成功后重新获取问题列表
    getIssueList()
}

// 分配责任人
const assignResponsibility = (id) => {
    assignFeedBack({ data: { id: id, handlerId: dutyInForm.handlerId, expectDate: dutyInForm.expectDate } }).then(res => {
        if (res.code == 200) {
            ElMessage.success('分配成功')
        }
    })
    // 发起请求分配责任人
    // 请求成功后重新获取问题列表并关闭抽屉
    getIssueList()
    isOpenDrawer.value = false
}

// 格式化任务状态
const statusFormat = (num) => {
    let data = level.find(item => item.num === num);
    return {
        value: data ? data.value : '--',
        color: data ? data.color : 'black',
    };
}
// 处理图片放大
const enlargeImages = (event) => {
    // 实现图片放大的逻辑
}

// 获取处理结果图标
const handleCheckResultIcon = (row) => {
    // 根据 row 数据返回对应的图标路径
    return ''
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

        .container {
            width: 100%;
            box-sizing: border-box;
            overflow-y: auto;

            .el-divider {
                margin: 5px 0;
            }

            .column {
                height: 65px;
                display: flex;
                align-items: center;
                padding: 0 20px;
                font-size: 16px;
                font-weight: 600;
                color: #000000;
                border-bottom: 1px solid #DEDEDF;
            }

            .service-detail {
                padding: 20px;

                .service-tl-cn {
                    font-size: 22px;
                    background-color: #F2F4FC;
                    border: 1px dashed #4971FF;
                    line-height: 36px;
                    min-height: 68px;
                    padding: 10px 20px;
                    color: #000000;
                    font-weight: bold;
                }

                .service {
                    margin: 15px 0;
                    padding: 0px 10px;
                    box-sizing: border-box;
                }

                .service-submit {
                    margin-top: 10px;
                    padding: 10px;
                }

                .service-des {
                    padding-top: 20px;
                    border-bottom: 2px dashed #CFD5E3;
                }
            }

            .des-item {
                display: flex;
                flex-wrap: nowrap;
                margin-bottom: 24px;

                .des-label {
                    display: flex;

                    img {
                        height: 16px;
                        width: 16px;
                        margin-right: 12px;
                    }

                    span.font-color {
                        color: #999999;
                        font-size: 14px;
                        width: 129px;
                    }
                }

                .service-ds-cn {
                    font-size: 14px;
                    color: #000000;
                    line-height: 24px;
                    font-weight: 600;
                    width: calc(100% - 150px);

                    :deep(p) {
                        margin-bottom: 10px;
                    }

                    &.serviceLevel {
                        display: flex;
                        align-items: center;
                    }

                    &.result {
                        padding: 12px 10px;
                        border: 1px solid #CFD5E3;
                        border-radius: 4px;
                    }
                }

                &.comments {
                    display: block;

                    .service-ds-cn {
                        width: 100%;
                        margin-top: 20px;
                    }
                }
            }

            .seivice-duty {
                padding: 0 20px;
                box-sizing: border-box;

                .des-item.elForm {
                    display: block;
                }

                .el-form {
                    display: flex;
                    justify-content: flex-start;
                    align-items: center;
                    margin-top: 10px;

                    .el-form-item {
                        margin: 0 20px 0 0;

                        :deep(.el-form-item__label) {
                            color: #666666;
                            line-height: 36px;
                        }

                        :deep(.el-form-item__content) {
                            line-height: 36px;
                            width: 180px;

                            .el-input__inner {
                                background-color: #ffffff;
                                border-radius: 4px;
                                border: 1px solid #CFD5E3;
                                color: #000000;

                                &::placeholder {
                                    color: #CFD5E3;
                                    font-size: 14px;
                                }

                                .el-range-input {
                                    background-color: #ffffff;
                                    color: #000000;

                                    &::placeholder {
                                        color: #CFD5E3;
                                        font-size: 14px;
                                    }
                                }
                            }

                            .el-input__prefix {
                                .el-input__icon {
                                    height: 36px;
                                    line-height: 36px;
                                }
                            }

                            .el-input__inner {
                                height: 36px;
                                line-height: 36px;
                            }
                        }
                    }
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