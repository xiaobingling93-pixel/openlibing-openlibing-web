<template>
    <div class="issue">
        <div class="issue-form">
            <div class="subTitle">
                审核服务单
            </div>
            <el-form label-width="auto" :model="issueInForm">
                <el-form-item label="服务模块">
                    <el-select placeholder="请选择服务模块" clearable v-model="issueInForm.serviceModule"
                        @change="getIssueList">
                        <el-option v-for="item in serviceList" :key="item.value" :label="item.name" :value="item.name">
                        </el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="问题类型">
                    <el-select placeholder="请选择问题类型" clearable v-model="issueInForm.problemType" @change="getIssueList">
                        <el-option v-for="item in feedbackTypeList" :key="item.value" :label="item.label"
                            :value="item.name">
                        </el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="任务状态">
                    <el-select placeholder="请选择任务状态" clearable v-model="issueInForm.status" @change="getIssueList">
                        <el-option label="待分配" :value="0"></el-option>
                        <el-option label="进行中" :value="1"></el-option>
                        <el-option label="待验证" :value="2"></el-option>
                        <el-option label="已完成" :value="3"></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="责任人">
                    <el-select placeholder="请选择责任人" clearable v-model="issueInForm.handleId" @change="getIssueList">
                        <el-option v-for="item in supportList" :key="item.id" :label="item.supportIdName"
                            :value="item.supportId">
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
                        <div :class="['statusResult', 'statusResult_' + scope.row.status]">
                            {{ scope.row.status | formatStatus({ '0': '待处理', '1': '进行中', '2': '待验证', '3': '已完成' }) }}
                        </div>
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
                        <div class="check-result" :class="scope.row.timeoutClass" v-if="scope.row.expectDate">
                            <img :src="handleCheckResultIcon(row)" />
                            <span>{{ row.isTimeOut }}</span>
                        </div>
                    </template>
                </el-table-column>
                <el-table-column label="操作" width="220" fixed="right">
                    <template #default="scope">
                        <el-button @click="handleClick(scope.row)" type="text" size="small">查看详情</el-button>
                        <el-button :disabled="scope.row.status !== 0"
                            @click="scope.row.status === 0 && closeServiceList(scope.row)" type="text"
                            size="small">关闭服务单</el-button>
                        <el-button :disabled="scope.row.status !== 0"
                            @click="scope.row.status === 0 && handleDeleted(scope.row.id)" type="text"
                            size="small">删除</el-button>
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
                                <div class="service-ds-cn">{{ serviceListDetails.createrName || '--' }}</div>
                            </div>
                            <div class="des-item">
                                <div class="des-label">
                                    <img src="@/majun/src/assets/images/management/createDate.png" alt="">
                                    <span class="font-color">提单时间</span>
                                </div>
                                <div class="service-ds-cn">{{ serviceListDetails.createDate || '--' }}</div>
                            </div>
                            <div class="des-item">
                                <div class="des-label">
                                    <img src="@/majun/src/assets/images/management/contactWay.png" alt="">
                                    <span class="font-color">联系方式</span>
                                </div>
                                <div class="service-ds-cn">{{ serviceListDetails.contactWay || '--' }}</div>
                            </div>
                            <div class="des-item">
                                <div class="des-label">
                                    <img src="@/majun/src/assets/images/management/status.png" alt="">
                                    <span class="font-color">状态</span>
                                </div>
                                <div class="statusResult" :class="'statusResult_' + serviceListDetails.status">
                                    {{
                                        serviceListDetails.status
                                        | formatStatus({
                                            '0': '待处理', '1': '进行中', '2': '待验证', '3': '已完成'
                                        })
                                    }}
                                </div>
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
                        <template>
                            <div class="des-item elForm">
                                <div class="des-label">
                                    <img src="@/majun/src/assets/images/management/expectDate.png" alt="">
                                    <span class="font-color">服务单分配</span>
                                </div>
                                <el-form label-width="124px" :model="dutyInForm" :rules="dutyInRule" ref="dutyInForm">
                                    <el-form-item label="开发责任人" prop="headerId">
                                        <el-select v-model="dutyInForm.headerId" placeholder="请选择开发责任人" size="mini"
                                            filterable>
                                            <el-option v-for="item in supports" :key="item.id"
                                                :label="item.supportIdName" :value="item.supportId"></el-option>
                                        </el-select>
                                    </el-form-item>
                                    <el-form-item label="期望结束时间" prop="expectDate">
                                        <el-date-picker size="mini" type="date" placeholder="请选择期望结束时间"
                                            style="width: 100%" value-format="yyyy-MM-dd" :picker-options="handleDate"
                                            v-model="dutyInForm.expectDate">
                                        </el-date-picker>
                                    </el-form-item>
                                    <el-button size="mini" type="primary"
                                        @click="assignResponsibility(serviceListDetails.id)">保存</el-button>
                                </el-form>
                            </div>
                        </template>
                    </div>
                </div>
            </el-drawer>
        </div>
    </div>
</template>
<script setup>
import { ref, reactive } from 'vue'
import Empty from '@/components/Empty.vue';
const supportList = ref([{ supportIdName: "chentao194", supportId: "100005" }, { supportIdName: "zhaoyanzhen6", supportId: "100012" }, { supportIdName: "李斯腾", supportId: "44e7063ade664a76b1eb107d331f79b3" }])
const serviceList = ref([{ name: "项目管理" }, { name: "版本级检查" }, { name: "门禁检查" }, { name: "规则集" }, { name: "检测中心" }, { name: "代码仓管理" }, { name: "流水线" }, { name: "合法合规" }])
const feedbackTypeList = ref([{ name: "新需求", value: "新需求" }, { name: "问题修复", value: "问题修复" }, { name: "优化建议", value: "优化建议" }])
const issueInForm = reactive({
    serviceModule: '',
    problemType: '',
    status: '',
    handleId: '',
    pageNum: 1,
    pageSize: 10
})

// 表格数据
const issueList = ref([])

// 数据总数
const total = ref(0)

// 抽屉是否打开
const isOpenDrawer = ref(false)

// 服务单详情
const serviceListDetails = ref({})

// 分配责任人表单数据
const dutyInForm = reactive({
    headerId: '',
    expectDate: ''
})

// 分配责任人表单规则
const dutyInRule = reactive({
    headerId: [
        { required: true, message: '请选择开发责任人', trigger: 'change' }
    ],
    expectDate: [
        { required: true, message: '请选择期望结束时间', trigger: 'change' }
    ]
})

// 获取问题列表
const getIssueList = () => {
    // 发起请求获取问题列表数据
    // 假设请求成功后返回的数据格式为 { list: [], total: 0 }
    const res = { list: [], total: 0 } // 模拟请求返回的数据
    issueList.value = res.list
    total.value = res.total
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
const handleClick = (row) => {
    // 获取服务单详情数据
    // 假设请求成功后返回的数据格式为 { ... }
    const res = {} // 模拟请求返回的数据
    serviceListDetails.value = res
    isOpenDrawer.value = true
}

// 关闭服务单
const closeServiceList = (row) => {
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
    // 发起请求分配责任人
    // 请求成功后重新获取问题列表并关闭抽屉
    getIssueList()
    isOpenDrawer.value = false
}

// 格式化任务状态
const formatStatus = (status, statusMap) => {
    return statusMap[status]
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

// 日期选择器的选项
const handleDate = {
    // 可以在这里定义日期选择器的相关选项，如 disabledDate 等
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
                width: 200px;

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

    .statusResult {
        padding: 2px 7px;
        font-size: 14px;
        border-radius: 11px;

        &.statusResult_0 {
            background-color: rgba(255, 201, 54, 0.1);
            color: #FFC936;
        }

        &.statusResult_1 {
            background-color: rgba(0, 156, 255, 0.1);
            color: #009CFF;
        }

        &.statusResult_2 {
            background-color: rgba(215, 166, 218, 0.1);
            color: #D7A6DA;
        }

        &.statusResult_3 {
            background-color: rgba(26, 183, 103, 0.1);
            color: #1AB767;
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