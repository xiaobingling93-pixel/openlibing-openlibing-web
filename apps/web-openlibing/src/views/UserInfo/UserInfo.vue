<template>
    <div class="user-info">
      <div class="ow-container">
        <div class="l">
          <div class="l-menu">
            <el-menu
              :default-active="defaultName"
              @select="menuSelect"
            >
              <el-sub-menu index="2">
                <template #title>
                  <div class="menu-img">
                    <img :src="build" />
                  </div>
                  <span>个人中心</span>
                </template>
                <el-menu-item index="accountBind">账号绑定</el-menu-item>
                <el-menu-item index="accountSecurity">账号安全</el-menu-item>
                <el-menu-item index="personalInfo">账号角色</el-menu-item>
                <el-menu-item index="email">账号信息</el-menu-item>
              </el-sub-menu>
            </el-menu>
          </div>
        </div>
        <div class="r">
          <RouterView />
        </div>
      </div>
    </div>
</template>

<script setup lang="ts">
import { Clock } from '@element-plus/icons-vue';
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter, RouterView } from 'vue-router';
import build from '@/assets/images/home/build.png';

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
    justify-content: space-between;
    padding: 20px;
    height: 100%;
    .ow-container {
      background-color: #ffffff;
      padding: 20px;
      height: 100%;
      overflow: auto;
    }
    .l {
        width: 200px;
        height: 100%;
        border-right: 1px solid #efefef;
        background-color: #ffffff;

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
        overflow: auto;
        margin: 20px;
        background-color: #ffffff;
    }
}

</style>
