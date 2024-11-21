<template>
    <div class="banner">
        <div class="l ow-flex-center">
            <img style="height: 20px; margin-right: 16px"
                 src="@/assets/img/login/logo.png"
                 alt="logo"/>
            <div class="column-line"></div>
<!--            <div :class="{ active: routeName === 'home'}" class="menu-hover" @click="go('home')">-->
<!--                <i class="icon icon-console" style="font-weight: bold; font-size: 15px"></i>-->
<!--                <span>工作台</span>-->
<!--            </div>-->
            <div :class="{ active: isAppsName }" class="menu-hover" @click="go('apps')">
                <i class="icon icon-base-info" style="font-weight: bold"></i>
                <span>数字化作业</span>
            </div>
        </div>
        <div class="r ow-flex-center">
<!--            <el-input-->
<!--                v-model="searchValue"-->
<!--                style="width: 240px; margin-right: 8px"-->
<!--                placeholder="搜索应用"-->
<!--                :suffix-icon="Search"-->
<!--            />-->
<!--            <div class="menu-hover sm"><i style="font-weight: bold" class="icon icon-notice"></i></div>-->
<!--            <div class="menu-hover sm"><i class="icon icon-op-help"></i></div>-->
<!--            <div class="menu-hover sm ow-flex-center">-->
<!--                <i style="font-size: 14px; padding-right: 8px;"-->
<!--                   class="icon icon-set-role"></i>-->
<!--                <span>Developer</span>-->
<!--                <i style="font-size: 18px; padding-left: 6px"-->
<!--                   class="icon icon-select-arrow"></i>-->
<!--            </div>-->
            <el-dropdown trigger="click" placement="bottom-start">
                <div class="menu-hover sm">
                    <el-avatar :size="24"
                               src="https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png" />
                    <span class="user-name">{{ app.user.userName || '' }}</span>
                </div>
                <template #dropdown>
                    <el-dropdown-menu>
                        <el-dropdown-item>
                            <span @click="go('userInfo')">个人中心</span>
                        </el-dropdown-item>
                        <el-dropdown-item>
                            <span @click="go('manageCenter')">管理中心</span>
                        </el-dropdown-item>
                        <el-dropdown-item>
                            <span @click="go('userSideManagement')">成员管理</span>
                        </el-dropdown-item>
                        <el-dropdown-item>
                            <span @click="goOut">退出登录</span>
                        </el-dropdown-item>
                    </el-dropdown-menu>
                </template>
            </el-dropdown>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Search } from '@element-plus/icons-vue'
import { goLogout } from '@/api/api';
import { useAppStore } from '@/stores/app';

const router = useRouter();
const route = useRoute();
const currentRole = ref('开发');
const routeName = computed(() => route.name);
const isAppsName = computed(() => route.matched.find(i => i.name === 'apps'));
const searchValue = ref('');
const app = useAppStore();

function go(name) {
    router.push({ name });
    console.log(route);
}

async function goOut() {
    await goLogout();
    await router.push({ name: 'login'});

    window.location.reload();
}

</script>

<style scoped lang="scss">
.banner {
    padding: 0 12px;
    width: 100%;
    height: 40px;
    position: fixed;
    top: 0;
    left: 0;
    border-top: 1px solid rgba(0, 0, 0, 0);
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.08);
    border-bottom: 1px solid rgba(0, 0, 0, 0.07);
    display: flex;
    align-items: center;
    justify-content: space-between;

    .menu-hover {
        border-radius: 4px;
        padding: 6px 8px;
        cursor: pointer;
        margin-left: 8px;
        display: flex;
        align-items: center;
        &.active, &:hover {
            background-color: #e9edfa;
        }

        i {
            padding-right: 8px;
        }

        &.sm {
            padding: 8px;
            margin: 0 4px;

            i {
                padding: 0;
            }
        }
        .user-name{
          margin-left: 7px;
          color: #333333;
        }
    }

    .column-line {
        height: 16px;
        width: 1px;
        background-color: #5e7ce0;
    }
}
</style>
