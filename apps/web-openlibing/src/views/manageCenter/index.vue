<template>
  <BaseApp>
    <div class="apps">
      <div class="l">
        <div class="l-menu">
          <el-menu :default-active="defaultName" @select="menuSelect">
            <template v-if="menuShow">
              <el-sub-menu index="1">
                <template #title>
                  <div class="menu-img">
                    <img :src="projectManagement" />
                  </div>
                  <span>组织管理</span>
                </template>
                <el-menu-item index="product">组织管理</el-menu-item>
              </el-sub-menu>
              <el-sub-menu index="2">
                <template #title>
                  <div class="menu-img">
                    <img :src="versionLevel" />
                  </div>
                  <span>权限管理</span>
                </template>
                <el-menu-item index="userManagement">用户管理</el-menu-item>
                <el-menu-item index="roleManagement">角色管理</el-menu-item>
                <el-menu-item index="menuManagement">菜单管理</el-menu-item>
                <el-menu-item index="swaggerInterface">swagger接口</el-menu-item>
              </el-sub-menu>
              <el-sub-menu index="3">
                <template #title>
                  <div class="menu-img">
                    <img :src="development" />
                  </div>
                  <span>机机管理</span>
                </template>
                <el-menu-item index="machineInterface">机机接口管理</el-menu-item>
                <el-menu-item index="machineAccount">机机账号管理</el-menu-item>
                <el-menu-item index="machineLog">调用日志</el-menu-item>
              </el-sub-menu>
              <el-sub-menu index="4">
                <template #title>
                  <div class="menu-img">
                    <img :src="accessInspection" />
                  </div>
                  <span>日志管理</span>
                </template>
                <el-menu-item index="businessLog">业务日志</el-menu-item>
                <el-menu-item index="securityLog">安全日志</el-menu-item>
              </el-sub-menu>
            </template>
            <el-sub-menu index="5">
              <template #title>
                <div class="menu-img">
                  <img :src="codeRepository" />
                </div>
                <span>运营运维</span>
              </template>
              <template v-if="menuShow">
                <el-menu-item index="pv">运维看板</el-menu-item>
                <el-menu-item index="allFeedback">反馈管理</el-menu-item>
                <el-menu-item index="allEvaluation">评价管理</el-menu-item>
                <el-menu-item index="bulletinBoard">信息公告栏</el-menu-item>
                <el-menu-item index="userDashboard">用户数据看板</el-menu-item>
              </template>
              <el-menu-item v-if="ospShow" index="oSPDashboard">开源项目运营看板</el-menu-item>
            </el-sub-menu>
          </el-menu>
        </div>
      </div>
      <div class="r backend-main table-format">
        <RouterView :key="route.path" />
        <!--            <img src="@/assets/img/build.png"/>-->
      </div>
    </div>
    <el-dialog v-model="showProject" width="800px">
      <Project></Project>
    </el-dialog>
  </BaseApp>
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
import { ref, computed } from 'vue';
import { useRoute, useRouter, RouterView } from 'vue-router';
import Project from '@/views/Project/versionSpace.vue';
import development from '@/assets/images/home/development.png';
import versionLevel from '@/assets/images/home/versionLevel.png';
import accessInspection from '@/assets/images/home/accessInspection.png';
import projectManagement from '@/assets/images/home/projectManagement.png';
import codeRepository from '@/assets/images/home/codeRepository.png';
import build from '@/assets/images/home/build.png';
import operate from '@/assets/images/home/operate.png';
import crossTesting from '@/assets/images/home/crossTesting.png';
import communityOperations from '@/assets/images/home/communityOperations.png';
import BaseApp from '#/views/BaseApp.vue';
import { useAppStore } from '@/stores/app';

const app = useAppStore();
const ospShow = computed(() => {
  const permissions = app?.user?.permissions;
  return permissions?.find?.((i) => i === 'open_source_project');
});
const menuShow = computed(() => {
  const permissions = app?.user?.permissions;
  return permissions?.find?.((i) => i === 'role_manage');
});

const menuData = ref('');
const router = useRouter();
const route = useRoute();
const defaultName: any = ref(route.name || 'product');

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

      &:deep .el-menu {
        padding: 0 2px;

        .el-menu-item {
          height: 40px;
          border-radius: 6px;
          margin-bottom: 1px;

          &.is-active {
            color: #444;
          }
        }
      }

      &:deep .menu-img {
        width: 34px;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;

        img {
          height: 50%;
          margin-right: 12px;
        }
      }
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

<style lang="less" scoped>
@import '../../assets/css/table-format.less';
</style>
