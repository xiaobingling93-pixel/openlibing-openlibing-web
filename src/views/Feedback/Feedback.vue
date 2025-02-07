<template>
    <div v-if="!app.user.haveUniportal">
        <div class="feedback">
            <div @click="openFeedBack" class="feedback-feedback" :class="{ active: applyShow }">
                <img src="@/majun/src/assets/images/menu/反馈图标.png" />
                <p>反馈</p>
            </div>
            <template v-if="extend">
                <div v-if="isManager" @click="go('approve')" class="feedback-progress" :class="{ active: active === 'approve' }">
                    <el-icon :size="25">
                        <Stamp />
                    </el-icon>
                    <p v-if="alarmManager > 0" class="alarm">{{ alarmManager }}</p>
                    <p>审核</p>
                </div>
                <div  v-if="isMaintainer" @click="go('myorder')" class="feedback-progress" :class="{ active: active === 'myorder' }">
                    <el-icon :size="25">
                        <Dish />
                    </el-icon>
                    <p v-if="alarmMaintainer > 0" class="alarm">{{ alarmMaintainer }}</p>
                    <p>处理</p>
                </div>
                <div @click="go('progress')" class="feedback-progress" :class="{ active: active === 'progress' }">
                    <img src="@/majun/src/assets/images/menu/进度.png" />
                    <p>进展</p>
                </div>
                <el-popover placement="left" title="" trigger="manual" :visible="visible" popper-class="commentPopover"
                    ref="elPopver">
                    <div class="commentMain">
                        <div class="title">{{ $t('feedBack.OnlineEvaluation') }}</div>
                        <div class="tips">
                            <i class="el-icon-s-opportunity"></i>
                            {{ $t('feedBack.orderTipInfo') }}
                        </div>
                        <div class="evaluate-pop-content">
                            <div class="star-content">
                                <div class="line">
                                    <div class="labelTxt input">{{ $t('feedBack.module') }}</div>
                                    <el-select v-model="evaluateForm.serviceModule"
                                        :placeholder="$t('common.pleaseSlect')" clearable>
                                        <el-option v-for="(item, index) in serviceList" :key="index" :label="item.name"
                                            :value="item.name">
                                        </el-option>
                                    </el-select>
                                </div>
                                <div class="line">
                                    <div class="labelTxt">{{ $t('feedBack.satisfaction') }}</div>
                                    <el-rate class="star" v-model="evaluateForm.serviceLevel" show-text
                                        void-icon-class="el-icon-star-on" void-color="#E4E4E4">
                                    </el-rate>
                                </div>
                                <div class="line">
                                    <div class="labelTxt">{{ $t('feedBack.fluency') }}</div>
                                    <el-rate class="star" v-model="evaluateForm.useFluency" show-text
                                        void-icon-class="el-icon-star-on" void-color="#E4E4E4">
                                    </el-rate>
                                </div>
                            </div>
                            <div class="line">
                                <div class="labelTxt">{{ $t('feedBack.yourOpinion') }}</div>
                                <el-input type="textarea" v-model="evaluateForm.content"
                                    :placeholder="$t('feedBack.feedbackPh')" :autosize="{ minRows: 6 }" maxlength="200"
                                    show-word-limit>
                                </el-input>
                            </div>
                            <div class="anonymous">
                                <el-checkbox v-model="evaluateForm.anonymous" :true-value="1" :false-value="0">{{
                                    $t('feedBack.anonymous') }}</el-checkbox>
                                <p class="txt">
                                    <i class="el-icon-warning-outline"></i>
                                    {{ $t('feedBack.anonymousPh') }}
                                </p>
                            </div>
                            <div class="foot">
                                <div class="btns">
                                    <el-button class="submit" type="primary" @click="submit" :disabled="canSubmit">{{
                                        $t('feedBack.submit') }}</el-button>
                                    <el-button class="cancel" @click="cancel">{{ $t('feedBack.cancel') }}</el-button>
                                </div>
                                <!-- <p class="txt" @click="linkEvaluation">{{ $t('feedBack.allComments') }}</p> -->
                            </div>
                        </div>
                    </div>
                    <template #reference>
                        <div @click="linkConmment" class="feedback-progress" :class="{ active: visible }">
                            <img src="@/majun/src/assets/images/menu/评价图标.png" />
                            <p style="color: #fff">评价</p>
                        </div>
                    </template>
                </el-popover>
            </template>
            <div v-if="extend" @click="switchButton" class="switch-button">
                <el-icon style="color: #666">
                    <ArrowUpBold />
                </el-icon>
            </div>
            <div v-else @click="switchButton" class="switch-button">
                <el-icon style="color: #666">
                    <ArrowDownBold />
                </el-icon>
            </div>
        </div>
        <feedback-content v-if="applyShow" @close="applyShow = false" v-model="applyShow" />
    </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { ArrowDownBold, ArrowUpBold } from '@element-plus/icons-vue';
import { useAppStore } from '@/stores/app.ts';
import { useRouter } from 'vue-router';
import FeedbackContent from './FeedbackContent.vue';
import { addEvaluation, getFeedBackCountForManager, getFeedBackCountForHandler,checkManager,checkMaintainer } from '@/api/api';
import { ElMessage } from 'element-plus'

const app = useAppStore();
const router = useRouter();
const extend = ref(false);
const visible = ref(false);
const applyShow = ref(false);
const serviceList = ref([{ name: "项目管理" }, { name: "版本级检查" }, { name: "门禁检查" }, { name: "规则集" }, { name: "检测中心" }, { name: "代码仓管理" }, { name: "流水线" }, { name: "合法合规" }])
const evaluateForm = ref({
    serviceModule: '',
    content: '',
    serviceLevel: 0,
    useFluency: 0,
    anonymous: 0
});
const active = ref('');

const isManager = ref(false);
const isMaintainer = ref(false);
const timer = ref(null);
const alarmManager = ref(0);
const alarmMaintainer = ref(0);

const canSubmit = computed(() => {
    return evaluateForm.value.serviceModule === '' ||
        evaluateForm.value.serviceLevel === 0
});

const openFeedBack = () => {
    applyShow.value = true;
};

const go = (name) => {
    if (!isDrag.value) {
        router.replace({ name: name });
    }
};

const getActive = () => {
    const path = router.currentRoute.value.path;
    if (path.includes('suport-service')) {
        active.value = 'support';
    } else if (path.includes('servicerecord')) {
        active.value = 'progress';
    } else {
        active.value = '';
    }
};

const switchButton = () => {
    extend.value = !extend.value;
};

const submit = () => {
    const data = {
        serviceModule: evaluateForm.value.serviceModule,
        serviceLevel: evaluateForm.value.serviceLevel,
        content: evaluateForm.value.content,
        useFluency: evaluateForm.value.useFluency,
        anonymous: evaluateForm.value.anonymous
    };
    addEvaluation({ data }).then(res => {
        if (res.code === 200) {
            ElMessage({
                message: '评论成功',
                type: 'success'
            });
        }
        cancel();
    });
};

const cancel = () => {
    visible.value = false;
    clearForm();
};

const clearForm = () => {
    evaluateForm.value.serviceModule = '';
    evaluateForm.value.content = '';
    evaluateForm.value.anonymous = 0;
    evaluateForm.value.useFluency = 0;
    evaluateForm.value.serviceLevel = 0;
};

const linkEvaluation = () => {
    router.push('/evaluation');
    visible.value = false;
    applyShow.value = false;
};

const linkConmment = () => {
    if (isDrag.value) return;
    visible.value = !visible.value;
    applyShow.value = false;
    active.value = '';
};

const linkApply = () => {
    if (isDrag.value) return;
    applyShow.value = true;
    visible.value = false;
    active.value = '';
    nextTick(() => {
        apply.value.openDialog();
    });
};

const linkServicerecord = () => {
    if (isDrag.value) return;
    applyShow.value = false;
    visible.value = false;
    active.value = 'progress';
    router.push('/servicerecord');
};

const linkServiceSupport = () => {
    if (isDrag.value) return;
    applyShow.value = false;
    visible.value = false;
    active.value = 'support';
    router.push('/suport-service');
};

const handleClose = () => {
    applyShow.value = false;
    getActive();
};

const isDrag = ref(false);
const elPopver = ref(null);
const apply = ref(null);

const drag = (el) => {
    let dragBox = el;
    dragBox.onmousedown = e => {
        isDrag.value = false;
        const initLeft = dragBox.offsetLeft;
        const initTop = dragBox.offsetTop;
        let disX = e.clientX - dragBox.offsetLeft;
        let disY = e.clientY - dragBox.offsetTop;
        document.onmousemove = e => {
            let left = e.clientX - disX;
            let top = e.clientY - disY;
            if (left <= 0) {
                left = 0;
            }
            if (left >= document.body.clientWidth - dragBox.clientWidth) {
                left = document.body.clientWidth - dragBox.clientWidth;
            }
            if (top <= 0) {
                top = 0;
            }
            if (top >= document.body.clientHeight - dragBox.clientHeight) {
                top = document.body.clientHeight - dragBox.clientHeight;
            }
            dragBox.style.left = left + 'px';
            dragBox.style.top = top + 'px';
        };
        document.onmouseup = e => {
            if (initLeft !== dragBox.offsetLeft && initTop !== dragBox.offsetTop) {
                isDrag.value = true;
            }
            document.onmousemove = null;
            document.onmouseup = null;
        };
        window.onresize = () => {
            dragBox.style.left = document.body.clientWidth - 66 + 'px';
            dragBox.style.top = (document.body.clientHeight - 300) / 2 + 'px';
        };
    };
};

const undrag = (el) => {
    el.ondragstart = () => {
        return false;
    };
};

onMounted(() => {
    checkUser();
    getCount();
    startTimer();
    getActive();
});
onBeforeUnmount(() => {
    clearInterval(timer.value);
})

const checkUser = ()=>{
    checkManager().then(res => {
        if (res.code == 200) {
            isManager.value = res.data;
        }
    })
    checkMaintainer().then(res => {
        if (res.code == 200) {
            isMaintainer.value = res.data;
        }
    })
}
const getCount = () => {
    if (isManager.value) {
        getFeedBackCountForManager().then(res => {
            if (res.code == 200) {
                alarmManager.value = res.data;
            }
        })
    }
    if (isMaintainer.value) {
        getFeedBackCountForHandler().then(res => {
            if (res.code == 200) {
                alarmMaintainer.value = res.data;
            }
        })
    }
}
const startTimer = () => {
    timer.value = setInterval(() => {
        checkUser();
        getCount();
    }, 60000)
}
</script>
<style lang="less" scoped>
.feedback {
    transform: scale(0.9);
    user-select: none;

    * {
        user-select: none;
    }

    width: 50px;
    text-align: center;
    position: fixed;
    right: 10px;
    top: calc(50% - 80px);
    z-index: 3000;
    border: 1px solid transparent;
    border-radius: 4px;
    background: transparent;
    padding: 10px 0 0;
    font-size: 12px;
    cursor: pointer;

    .feedback-progress {
        width: 56px;
        height: 56px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        background-color: #333662;
        border-radius: 12px;
        margin-top: 11px;
        color: #fff;
        position: relative;

        .alarm {
            min-width: 16px;
            line-height: 12px;
            font-size: 12px;
            position: absolute;
            top: -7px;
            right: -6px;
            padding: 2px 3px;
            background: #fd1c00;
            color: white;
            border-radius: 8px;
        }

        p {
            margin-top: 5px;
            font-size: 12px;
        }

        &:hover,
        &.active {
            background-color: #4971ff;
        }
    }

    .feedback-feedback {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        background-color: #333662;
        width: 56px;
        height: 73px;
        border-radius: 53px;

        p {
            margin-top: 5px;
            font-size: 12px;
            color: #fff;
        }

        &:hover,
        &.active {
            background-color: #4971ff;
        }
    }

    i {
        font-size: 18px;
    }

    .switch-button {
        width: 56px;
        margin-top: 5px;
        color: #ccc;
    }
}

.el-select-dropdown {
    z-index: 20000 !important;
}
</style>

<style lang="less">
.el-select-dropdown {
    z-index: 20000 !important;
}

.el-popover.commentPopover {
    top: 0;
    left: 0;
    bottom: -10px;
    right: 0;
    width: 100% !important;
    height: 100%;
    background-color: rgba(51, 71, 98, 0.5) !important;

    .popper__arrow {
        right: 67px !important;
    }

    .commentMain {
        min-width: 400px;
        height: auto;
        box-shadow: 0px 5px 16px 0px rgba(140, 140, 140, 0.18);
        border-radius: 16px;
        padding: 20px;
        position: absolute;
        bottom: 50px;
        right: 73px;
        background-color: #fff;

        .title {
            font-size: 18px;
            color: #000000;
            font-weight: 500;
            margin-bottom: 20px;
        }

        .tips {
            height: 40px;
            line-height: 40px;
            background-color: rgba(250, 182, 35, 0.1);
            color: #fab623;
            font-size: 14px;
            text-align: center;
        }

        .evaluate-pop-content {
            height: auto;

            .star-content {
                margin-top: 20px;

                .line {
                    display: flex;
                    flex-wrap: nowrap;
                    margin-bottom: 30px;

                    .labelTxt {
                        width: 105px;
                        text-align: left;
                        font-size: 14px;
                        font-weight: 400;
                        color: #666666;
                        line-height: 20px;

                        &.input {
                            line-height: 40px;
                        }
                    }

                    .el-select {
                        width: 230px;

                        .el-input__inner {
                            border: 1px solid #eeeeee;
                            background-color: #f5f6f8;

                            &::placeholder {
                                color: #000;
                                font-weight: 500;
                                font-size: 14px;
                            }
                        }
                    }

                    .el-rate {
                        width: 230px;

                        .el-rate__item {
                            .el-rate__icon {
                                font-size: 22px;
                                margin-right: 14px;
                            }
                        }

                        .el-rate__text {
                            margin-left: 18px;
                        }
                    }
                }
            }

            .line .el-textarea {
                margin-top: 15px;

                .el-textarea__inner {
                    background-color: #f5f6f8;

                    &::placeholder {
                        font-size: 14px;
                        font-weight: 500;
                        color: #979fa7;
                    }
                }
            }

            .anonymous {
                display: flex;
                flex-wrap: nowrap;
                margin-top: 20px;
                height: 20px;
                line-height: 20px;
                color: #666666;

                .el-checkbox__label {
                    font-size: 12px;
                }

                .txt {
                    color: #999999;
                    font-size: 12px;
                    margin-left: 60px;
                }
            }

            .foot {
                margin-top: 40px;
                display: flex;
                justify-content: space-between;
                height: 40px;
                line-height: 40px;

                .btns {
                    .el-button {
                        padding: 12px 41px;
                        font-size: 14px;
                        border-radius: 8px;

                        &.submit {
                            border: 1px solid #f0f4f5;
                        }
                    }
                }

                .txt {
                    font-size: 14px;
                    font-weight: 400;
                    color: #4971ff;
                    cursor: pointer;
                }
            }
        }
    }
}
</style>