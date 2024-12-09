<script setup lang="ts" xmlns="http://www.w3.org/1999/html">
</script>

<template>
    <div class="login-permission">
        <div class="p-r">
            <h1>
                OpenLiBing蓝区研发作业平台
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
                            <span>cleancode</span><br/>
                            <span>项目管理</span><br/>
                            <span>仓库管理</span>
                        </div>
                    </div>
                </div>
                <div>
                    <div>
                        <img src="@/assets/img/permission/build_permission.png" />
                        <div class="b">构建</div>
                        <div class="m">
                            <span>持续继承</span><br/>
                            <span>黄蓝协同构建</span><br/>
                            <span>仓库管理</span>
                        </div>
                    </div>
                </div>
                <div>
                    <div>
                        <img src="@/assets/img/permission/project_permission.png" />
                        <div class="b">项目管理</div>
                        <div class="m">
                            <span>需求管理</span><br/>
                            <span>项目质量</span>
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
            height: 278px;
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
                }
            }
        }

        h1 {
            padding-bottom: 18px;
        }
    }
}
</style>