<template>
    <div class="apps">
        <div class="l">
            <div class="l-menu">
                <el-menu :default-active="defaultName" @select="menuSelect">
                    <el-sub-menu index="1">
                        <template #title>
                            <el-icon>
                                <Setting color="#333" />
                            </el-icon>
                            <span>项目管理</span>
                        </template>
                        <el-menu-item index="productLine">产品线管理</el-menu-item>
                        <el-menu-item index="product">产品管理</el-menu-item>
                    </el-sub-menu>
                    <el-sub-menu index="2">
                        <template #title>
                            <el-icon><Lock color="#333"/></el-icon>
                            <span>权限管理</span>
                        </template>
                        <el-menu-item index="userManagement">用户管理</el-menu-item>
                        <el-menu-item index="roleManagement">角色管理</el-menu-item>
                        <el-menu-item index="menuManagement">菜单管理</el-menu-item>
                    </el-sub-menu>
                    <el-sub-menu index="3">
                        <template #title>
                            <el-icon><img src="@/assets/images/management/system.png" /></el-icon>
                            <span>机机管理</span>
                        </template>
                        <el-menu-item index="machineInterface">机机接口管理</el-menu-item>
                        <el-menu-item index="machineAccount">机机账号管理</el-menu-item>
                        <el-menu-item index="machineLog">调用日志</el-menu-item>
                    </el-sub-menu>
                    <el-sub-menu index="4">
                        <template #title>
                            <el-icon><img src="@/assets/images/management/log.png" /></el-icon>
                            <span>日志管理</span>
                        </template>
                        <el-menu-item index="businessLog">业务日志</el-menu-item>
                        <el-menu-item index="securityLog">安全日志</el-menu-item>
                    </el-sub-menu>
                    <el-sub-menu index="5">
                        <template #title>
                            <el-icon><img src="@/assets/images/management/log.png" /></el-icon>
                            <span>运营运维</span>
                        </template>
                        <el-menu-item index="pv">运维看板</el-menu-item>
                    </el-sub-menu>
                </el-menu>
            </div>
        </div>
        <div class="r backend-main">
            <RouterView :key="route.path" />
            <!--            <img src="@/assets/img/build.png"/>-->
        </div>
    </div>
    <el-dialog v-model="showProject" width="800px">
        <Project></Project>
    </el-dialog>
</template>

<script setup lang="ts">
import {
    Setting,
    Clock,
    Position,
    Odometer,
    ChatDotRound,
    Lock,
    Location,
} from '@element-plus/icons-vue';
import { ref } from 'vue';
import { useRoute, useRouter, RouterView } from 'vue-router';
import Project from "@/views/Project/versionSpace.vue";

const menuData = ref('');
const router = useRouter();
const route = useRoute();
const defaultName: any = ref(route.name || 'productLine');

// 路由访问为apps跳转到默认路由或者根据业务场景跳转
if (route.name === 'manageCenter') {
    console.log('为apps路由，需看业务场景跳转，同步无性能问题，异步需要等待');

    router.replace({ name: defaultName.value });
}

function menuSelect(e) {
    menuData.value = e;

    router.push({ name: e });
}

</script>

<style lang="scss" scoped>
.apps {
    display: flex;
    height: 100%;

    .l {
        width: 200px;
        height: 100%;
        border-right: 1px solid #efefef;

        .l-menu {
            height: calc(100% - 78px);
            overflow: auto;
        }

        .dir-change {
            height: 78px;
            border-bottom: 1px solid #efefef;
            text-shadow: 3px 3px 5px rgba(0, 0, 0, 0.3);
            font-weight: bold;
            color: #444;
            cursor: pointer;
            background-color: #fafafa;

            &:hover {
                background-color: #efefef;
            }
        }
    }

    .r {
        width: calc(100% - 200px);
        background-color: #e2e5f1;
        overflow: auto;
        padding: 20px;
    }
}
</style>

<style lang="less">
@import '../../assets/css/backend.less';
</style>
