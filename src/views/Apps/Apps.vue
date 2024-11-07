<template>
    <div class="apps">
        <div class="l">
            <div class="dir-change ow-flex-center">
                <div class="ow-flex-center" @click="openProjectBox">
                    <span>
                        {{ project.projectName || project.productName || 'OpenAtom/openEuler' }}
                    </span>
                    <i style="font-size: 18px; padding-left: 4px"
                       class="icon icon-select-arrow"></i>
                </div>
            </div>
            <div class="l-menu">
                <el-menu
                    :default-active="defaultName"
                    @select="menuSelect"
                >
<!--                    <el-sub-menu index="1">-->
<!--                        <template #title>-->
<!--                            <el-icon><Setting color="#333"/></el-icon>-->
<!--                            <span>项目管理</span>-->
<!--                        </template>-->
<!--                        <el-menu-item index="1-1">需求管理</el-menu-item>-->
<!--                        <el-menu-item index="1-2">项目质量</el-menu-item>-->
<!--                    </el-sub-menu>-->

                    <el-sub-menu index="2">
                        <template #title>
                            <el-icon><Clock color="#333"/></el-icon>
                            <span>开发</span>
                        </template>
                        <el-sub-menu index="2-1">
                            <template #title>
<!--                                <el-icon><Clock color="#333"/></el-icon>-->
                                <span>CleanCode</span>
                            </template>
                            <el-menu-item index="versionCheck">版本级检查</el-menu-item>
                            <el-menu-item index="entryCheck">门禁检查</el-menu-item>
                        </el-sub-menu>
                        <el-menu-item index="project">项目管理</el-menu-item>
                        <el-menu-item index="repos">代码仓管理服务</el-menu-item>
                    </el-sub-menu>

<!--                    <el-sub-menu index="3">-->
<!--                        <template #title>-->
<!--                            <el-icon><Position color="#333"/></el-icon>-->
<!--                            <span>测试</span>-->
<!--                        </template>-->
<!--                        <el-menu-item index="3-1">跨区调测</el-menu-item>-->
<!--                        <el-menu-item index="3-2">测试设计</el-menu-item>-->
<!--                    </el-sub-menu>-->

                    <el-sub-menu index="4">
                        <template #title>
                            <el-icon><Odometer color="#333"/></el-icon>
                            <span>构建</span>
                        </template>
                        <el-menu-item index="4-1">持续集成</el-menu-item>
                    </el-sub-menu>

<!--                    <el-sub-menu index="5">-->
<!--                        <template #title>-->
<!--                            <el-icon><ChatDotRound color="#333"/></el-icon>-->
<!--                            <span>漏洞</span>-->
<!--                        </template>-->
<!--                        <el-menu-item index="5-1">漏洞管理</el-menu-item>-->
<!--                    </el-sub-menu>-->

<!--                    <el-sub-menu index="6">-->
<!--                        <template #title>-->
<!--                            <el-icon><Lock color="#333"/></el-icon>-->
<!--                            <span>发布</span>-->
<!--                        </template>-->
<!--                        <el-menu-item index="6-1">发布评审</el-menu-item>-->
<!--                    </el-sub-menu>-->

<!--                    <el-sub-menu index="7">-->
<!--                        <template #title>-->
<!--                            <el-icon><location color="#333"/></el-icon>-->
<!--                            <span>运营</span>-->
<!--                        </template>-->
<!--                        <el-menu-item index="7-1">社区运营</el-menu-item>-->
<!--                    </el-sub-menu>-->

                    <el-sub-menu index="8">
                        <template #title>
                            <el-icon><FirstAidKit color="#333"/></el-icon>
                            <span>合法合规</span>
                        </template>
                        <el-menu-item index="communityList">版本扫描</el-menu-item>
                        <el-menu-item index="community">pr扫描</el-menu-item>
                    </el-sub-menu>

                </el-menu>
            </div>
        </div>
        <div class="r">
            <RouterView />
<!--            <img src="@/assets/img/build.png"/>-->
        </div>
    </div>
    <el-dialog v-model="showProject" destroy-on-close title="项目" width="800px">
        <Project @closeVersion="closeDialog"></Project>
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
    FirstAidKit
} from '@element-plus/icons-vue';
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter, RouterView } from 'vue-router';
import Project from "@/views/Project/versionSpace.vue";

import { getProjectSelectMemory } from "@/api/api";

import { useAppStore } from "@/stores/app";

const  projectInfo = useAppStore();
onMounted(() => {
    getDefaultProject();
})

const project = computed(() => {
    // eslint-disable-next-line vue/no-side-effects-in-computed-properties
    showProject.value = false;
    return projectInfo.projectInfo;
})

const menuData = ref('');
const router = useRouter();
const route = useRoute();
const defaultName = ref(route.name);
const isInitMenu = ref(true);

function menuSelect(e) {
    menuData.value = e;

    router.push({ name: e });
}

const getDefaultProject = (() => {
    getProjectSelectMemory({
        params: {
            scene: 'project'
        }
    }).then(res => {
        console.log(res);
        projectInfo.setProjectInfo(res.data[0]);
    })
})

const showProject = ref(false);
const openProjectBox = (() => {
    showProject.value = true;
})
const closeDialog=(() => {
    showProject.value = false;
})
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
        //background-color: #eee;
        overflow: auto;
    }
}

</style>
