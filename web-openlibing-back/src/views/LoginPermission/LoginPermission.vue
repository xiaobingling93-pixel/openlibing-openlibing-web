<script setup lang="ts">
import { useRouter } from 'vue-router';
import { saveMenuLastMemory } from '@/utils/tools';

const router = useRouter();

function go(name) {
    router.push({ name });
    saveMenuLastMemory(name);
}
</script>

<template>
    <div class="login-permission">
        <div class="p-r">
            <h1>
                openLiBing蓝区研发作业平台
            </h1>
            <span style="font-size: 16px">
                为计算产品线蓝区研发用户提供承载项目管理、开发、构建、测试、漏洞管理、发布、运营等活动的蓝区研发作业平台
            </span>
            <div class="list">
                <div>
                    <div>
                        <img src="@/assets/img/permission/icon_permission.png" />
                        <div class="b">开发</div>
                        <div class="m">
                            <span @click="go('versionCheck')">版本级检查(待迁移)</span><br/>
                            <span @click="go('entryCheck')">门禁检查(待迁移)</span><br/>
                            <span @click="go('rule')">规则集</span><br/>
                            <span @click="go('inspection')">检测中心</span><br/>
                            <span @click="go('repos')">代码仓管理</span><br/>
                            <span @click="go('prManage')">PR管理</span><br/>
                        </div>
                    </div>
                </div>
                <div>
                    <div>
                        <img src="@/assets/img/permission/build_permission.png" />
                        <div class="b">构建</div>
                        <div class="m">
                            <span @click="go('pipeline')">流水线</span><br/>
                        </div>
                    </div>
                </div>
                <div>
                    <div>
                        <img src="@/assets/img/permission/project_permission.png" />
                        <div class="b">项目</div>
                        <div class="m">
                            <span @click="go('project')">项目管理</span><br/>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style lang="scss">
.login-permission {
    width: 100%;
    height: 100%;
    background-image: url(@/assets/img/permission/bg_permission.png);
    background-color: #E8F4FF;
    background-position: center;
    background-size: auto;
    background-repeat: no-repeat;
    display: flex;
    flex-direction: row-reverse;
    align-items: center;

    .p-r {
        padding-right: 130px;

        .list {
            width: 828px;
            height: 328px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 120px;

            & > div {
                background-color: #fff;
                border-radius: 8px;
                height: 100%;
                width: 245px;
                display: flex;
                justify-content: center;
                padding-top: 42px;
                text-align: center;

                .b {
                    font-size: 18px;
                    font-weight: bold;
                    padding: 16px 0 24px 0;
                    color: #000;
                }

                .m {
                    line-height: 26px;

                    & > span {
                        cursor: pointer;

                        &:hover {
                            color: #1B8ADB;
                        }
                    }
                }
            }
        }

        h1 {
            padding-bottom: 18px;
        }
    }
}
</style>
