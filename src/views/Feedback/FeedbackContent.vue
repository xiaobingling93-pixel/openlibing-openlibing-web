<template>
    <div class="apply">
        <el-dialog class="dialog-custom" v-model="dialogVisible" width="1489px" top="3vh" @close="closeForm">
            <div class="content">
                <div class="img">
                    <img src="@/assets/images/feedback.png" alt="" />
                </div>
                <div class="main">
                    <div class="title">{{ $t('feedBack.onlineFeedback') }}</div>
                    <div class="right-content">
                        <el-form ref="formRef" :model="form" label-position="top" :rules="rules" label-width="50px">
                            <el-form-item :label="$t('feedBack.serviceName') + '：'" class="service"
                                prop="serviceModule">
                                <el-select v-model="form.serviceModule" :placeholder="$t('common.pleaseSlect')"
                                    style="width: 230px" :popper-append-to-body="false">
                                    <el-option :label="item.name" :value="item.name" v-for="item in serviceList"
                                        :key="item.name">
                                    </el-option>
                                </el-select>
                            </el-form-item>
                            <el-form-item :label="$t('issueTrack.manager') + '：'" class="service review"
                                prop="managerId">
                                <el-select v-model="form.managerId" :placeholder="$t('common.pleaseSlect')"
                                    @change="managerChange" style="width: 230px">
                                    <el-option :label="item.supportIdName" :value="item.supportId"
                                        v-for="item in supportList" :key="item.id">
                                    </el-option>
                                </el-select>
                            </el-form-item>
                            <el-form-item :label="$t('workbench.questionType') + '：'" prop="problemType"
                                class="service">
                                <el-radio-group v-model="form.problemType" :disabled="optionType === 'read'">
                                    <el-radio v-for="item in feedbackTypeList" :key="item.value" :label="item.name"
                                        border>{{ item.name }}</el-radio>
                                </el-radio-group>
                            </el-form-item>
                            <el-form-item :label="$t('feedBack.contact') + '：'" class="service contact" prop="contact">
                                <el-input placeholder="请输入联系方式" style="width: 230px;" v-model="form.contact" />
                            </el-form-item>
                            <el-form-item :label="$t('workbench.title') + '：'" prop="title">
                                <el-input v-model="form.title" :placeholder="$t('feedBack.enter')"
                                    :disabled="optionType === 'edit'"></el-input>
                            </el-form-item>
                            <el-form-item :label="$t('feedBack.mainContent') + '：'" prop="content">
                                <WangEditor ref="edter" v-model="form.content" :height="200" style="width: 100%;">
                                </WangEditor>
                            </el-form-item>
                        </el-form>
                        <div class="button">
                            <el-button type="primary" @click="submit">
                                {{ $t('feedBack.submit') }}
                            </el-button>
                            <el-button @click="closeForm">{{ $t('feedBack.cancel') }}</el-button>
                        </div>
                    </div>
                </div>
            </div>
        </el-dialog>
    </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, defineModel, defineProps } from 'vue'
import WangEditor from '@/components/WangEditor.vue'
import { addFeedBack, updateFeedBack } from '@/api/api';
import { ElMessage } from 'element-plus'
import { useRoute, useRouter } from 'vue-router';
const props = defineProps({
    row: {
        type: Object
    },
    optionType: {
        type: String,
        default: 'add' // 默认值为 'add'
    }
});
const router = useRouter();
const route = useRoute();
const formatString = '<p>【背景】</p><p>&nbsp; &nbsp;&nbsp;<br/></p><p>【详情】<br/></p><p>&nbsp;&nbsp;</p>'
const supportList = ref([{ supportIdName: "chentao194", supportId: "100005" }, { supportIdName: "zhaoyanzhen6", supportId: "100012" }, { supportIdName: "李斯腾", supportId: "44e7063ade664a76b1eb107d331f79b3" }])
const serviceList = ref([{ name: "项目管理" }, { name: "版本级检查" }, { name: "门禁检查" }, { name: "规则集" }, { name: "检测中心" }, { name: "代码仓管理" }, { name: "流水线" }, { name: "合法合规" }])
const feedbackTypeList = ref([{ name: "新需求", value: "新需求" }, { name: "问题修复", value: "问题修复" }, { name: "优化建议", value: "优化建议" }])
const contactReg = ref(/^([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|1[3-9]\d{9})$/)

const formRef = ref(null)
const edter = ref(null)
const dialogVisible = defineModel()
const form = reactive({
    problemType: '新需求',
    title: '',
    serviceModule: '',
    content: formatString,
    contact: '',
    manager: '',
    managerId: '',
    creatorName: ''
})

const rules = reactive({
    problemType: [{ required: true, message: '请选择', trigger: 'blur' }],
    title: [{ required: true, message: '请输入', trigger: 'blur' }],
    serviceModule: [{ required: true, message: '请选择', trigger: 'blur' }],
    content: [{ required: true, message: '请输入' }],
    managerId: [{ required: true, message: '请选择', trigger: 'blur' }],
    flag: [{ required: true, message: '请选择', trigger: 'blur' }],
    createrName: [{ required: true, message: '请输入', trigger: 'blur' }],
    contact: [{ required: true, message: '联系方式必填' }, { pattern: contactReg, message: '请输入正确的手机号码或邮箱' }]
})

onMounted(() => {
    init()
})

const init = () => {
    if (props.optionType === 'edit' || props.optionType === 'read') {
        form.title = props.row.title
        form.content = props.row.content
        form.problemType = props.row.problemType
        form.serviceModule = props.row.serviceModule
        form.contact = props.row.contact
        form.manager = props.row.manager
        form.managerId = props.row.managerId
        form.creatorName = props.row.creatorName
    }
    else {
        Object.assign(form, {
            problemType: '新需求',
            title: '',
            serviceModule: '',
            content: formatString,
            contact: '',
            manager: '',
            managerId: '',
            creatorName: ''
        })
    }
}
const managerChange = (val) => {
    let obj = supportList.value.find(item => item.supportId === val)
    form.manager = obj.supportIdName
}
const closeForm = () => {
    dialogVisible.value = false
}

const submit = () => {
    form.content = edter.value.getEditorHtml()
    formRef.value.validate((valid) => {
        if (valid) {
            let data = {
                problemType: form.problemType,
                serviceModule: form.serviceModule,
                title: form.title,
                content: form.content,
                contact: form.contact,
                managerId: form.managerId,
                manager: form.manager
            }
            if (props.optionType === 'edit') {
                updateBill(data)
            } else if (props.optionType === 'add') {
                applyBill(data)
            }
            dialogVisible.value = false
        } else {
            return false
        }
    })
}

const applyBill = (data) => {
    addFeedBack({ data })
        .then((res) => {
            if (res.code === 200) {
                ElMessage({
                    message: '提单成功',
                    type: 'success'
                })
            } else {
                ElMessage.error(res.message)
            }
        })
        .catch((error) => {
            throw new Error(error.message)
        })
}

const updateBill = (data) => {
    updateFeedBack(
        { data }
    ).then((res) => {
        if (res.code === 200) {
            ElMessage({
                message: '修改成功',
                type: 'success'
            })
        } else {
            ElMessage.error(res.message)
        }
    })
}
</script>


<style lang="less" scoped>
.apply {
    text-align: left;

    .dialog-custom {
        .el-dialog__header {
            display: none;
        }
    }

    .content {
        display: flex;

        .img {
            margin-right: 26px;

            >img {
                min-width: 300px;
                height: 86vh;
            }
        }

        .main {
            height: 86vh;

            .title {
                font-size: 18px;
                font-weight: 500;
                height: 20px;
            }

            flex: 1;

            .right-content {
                margin-top: 20px;
                height: calc(86vh - 50px);
                overflow-y: auto;
                padding-right: 10px;
            }

            .tip {
                font-size: 10px;
                color: #aaaaaa;
            }

            .button {
                text-align: center;
                margin-top: 40px;
            }

            .contact {
                padding-bottom: 10px;
            }

            .file-list {
                width: 100%;
                display: flex;
                flex-wrap: wrap;
                margin-top: 10px;

                .file {
                    height: 50px;
                    width: 23%;
                    margin-right: 2%;
                    margin-bottom: 10px;
                    display: flex;
                    align-items: center;
                    background: #f5f6f8;
                    border-radius: 8px;

                    .file-info {
                        flex: 1;
                        width: 0;
                        flex-shrink: 0;
                    }
                }
            }

            .upload-file {
                .upload-title {
                    font-size: 14px;
                    font-weight: 550px;
                    margin-top: 26px;
                }

                .upload {
                    width: 100%;
                }
            }

            .el-upload__text {
                width: 100%;
                text-align: center;
                line-height: 50px;
                display: flex;
                align-items: center;
                justify-content: center;
            }
        }
    }
}
</style>