<template>
    <div class="user-info">
        <div class="l">
            <div class="l-menu">
                <el-menu
                    :default-active="defaultName"
                    @select="menuSelect"
                >
                    <el-sub-menu index="2">
                        <template #title>
                            <el-icon><Clock color="#333"/></el-icon>
                            <span>个人中心</span>
                        </template>
                        <el-menu-item index="accountBind">账号绑定</el-menu-item>
                        <el-menu-item index="accountSecurity">账号安全</el-menu-item>
                        <el-menu-item index="personalInfo">个人角色查看</el-menu-item>
                    </el-sub-menu>
                </el-menu>
            </div>
        </div>
        <div class="r">
            <RouterView />
        </div>
    </div>
</template>

<script setup lang="ts">
import { Clock } from '@element-plus/icons-vue';
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter, RouterView } from 'vue-router';

const menuData = ref('');
const router = useRouter();
const route = useRoute();
const defaultName = ref(route.name);

function menuSelect(e) {
    menuData.value = e;

    router.push({ name: e });
}
</script>

<style lang="scss" scoped>
.user-info {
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
        //background-color: #eee;
        overflow: auto;
    }
}

</style>
