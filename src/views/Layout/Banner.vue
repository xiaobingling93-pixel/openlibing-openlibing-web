<template>
    <div class="banner">
        <div class="l ow-flex-center">
            <img class="logo" src="@/assets/img/login/logo.png" alt="logo"/>
            <div class="column-line"></div>
            <!-- <div :class="{ active: routeName === 'home'}" class="menu-hover" @click="go('home')">
                <img src="@/assets/images/home/workbench.png" alt="">
                <span class="txt">工作台</span>
            </div> -->
            <div :class="{ active: isAppsName }" class="menu-hover" @click="go('apps')">
                <img src="@/assets/images/home/digitization.png" alt="">
                <span class="txt">数字化作业</span>
            </div>
        </div>
        <div class="r ow-flex-center">
          <!-- <el-input
              v-model="searchValue"
              placeholder="搜索"
              :prefix-icon="Search"
              class="search"
          /> -->
          <!-- <div class="icon-img">
            <img src="@/assets/images/home/help.png" alt="">
          </div> -->
          <!-- <div class="icon-img">
            <img src="@/assets/images/home/message.png" alt="">
          </div> -->
          <el-dropdown
            v-if="canHandle('manage_config') || canHandle('project_user_manage')"
            trigger="hover"
            placement="bottom-start"
          >
            <div class="user-name pointer ow-flex-center">
              <span>{{ app.user.userName || '' }}</span>
              <i style="font-size: 18px; padding-left: 6px"
                class="icon icon-select-arrow"></i>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                  <el-dropdown-item>
                      <span @click="go('userInfo')">个人中心</span>
                  </el-dropdown-item>
                <el-dropdown-item v-if="canHandle('manage_config')">
                  <span @click="go('manageCenter')">管理中心</span>
                </el-dropdown-item>
                <el-dropdown-item v-if="canHandle('project_user_manage')">
                  <span @click="go('userSideManagement')">成员管理</span>
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <div v-else class="user-name ow-flex-center">
            <span>{{ app.user.userName || '' }}</span>
          </div>
          <el-popover
            placement="bottom"
            trigger="hover"
            popper-class="popper-avatar"
          >
            <template #reference>
              <div class="user-avatar">
              <el-avatar :size="24" src="https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png" />
            </div>
            </template>
            <div class="content">
              <div class="top">
                <el-avatar :size="65" src="https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png" />
                <div class="txt">{{ app.user.userName || '' }}</div>
              </div>
              <div class="bottom" @click="goOut">退出登录</div>
            </div>
          </el-popover>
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
}

async function goOut() {
    await goLogout();
    await router.push({ name: 'login'});

    window.location.reload();
}

</script>

<style scoped lang="scss">
.banner {
    padding: 0 20px;
    width: 100%;
    height: 40px;
    position: fixed;
    top: 0;
    left: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: linear-gradient(90deg, rgba(255,255,255,0.48) 55%, rgba(125,250,255,0.1) 100%);
    box-shadow: 0px 0px 6px 0px #F0F0E5;
    border-bottom: 1px solid #F0F0E5;
    img.logo{
      height: 22px;
      width: auto;
    }
    .menu-hover {
        height: 28px;
        line-height: 28px;
        border-radius: 4px;
        padding: 0 8px;
        cursor: pointer;
        margin-right: 20px;
        display: flex;
        align-items: center;
        font-size: 14px;
        &.active, &:hover {
            background-color: #E9EDFA;
        }
        img {
          height: 16px;
          width: auto;
          padding-right: 3px;
        }
        .txt{
          color: #252B3A;
        }
    }
    .icon-img{
      img{
        height: 17px;
        width: auto;
        cursor: pointer;
        margin-right: 20px;
      }
    }
    .user-name{
      background-color: #E9EDFA;
      border-radius: 4px;
      height: 28px;
      padding: 0 8px;
      font-weight: bold;
      font-size: 12px;
      color: #252B3A;
      &.pointer{
        cursor: pointer;
      }
      &:focus-visible {
      outline: none; /* 去掉默认的焦点轮廓 */
    }
    }
    .user-avatar{
      display: flex;
      align-items: center;
      margin-left: 8px;
      cursor: pointer;
    }

    .column-line {
        height: 17px;
        width: 1px;
        background-color: #EAEAEA;
        margin: 0 25px;
    }
}
</style>
<style lang="less">
.banner{
  .search.el-input{
    width: 210px;
    margin-right: 20px;
    .el-input__inner{
      height: 26px;
      color: #252B3A;
        &::placeholder {
          color: #BABBC0;
          font-size: 14px;
        }
    }
    .el-icon{
      color: #252B3A;
    }
  }
}
.el-popper.popper-avatar{
  width: 320px !important;
  height: auto;
  box-shadow: 0px 0px 46px 0px #E1E1E5;
  border-radius: 25px;
  padding: 0;
  border: none;
  .content{
    background: url('@/assets/images/home/userInfoBg.png') no-repeat center;
    padding: 20px 25px;
    border-radius: 25px;
    .top{
      display: flex;
      padding-bottom: 24px;
      border-bottom: 1px solid #DDDDE7;
      .txt{
        font-weight: bold;
        font-size: 18px;
        color: #252B3A;
        margin-top: 13px;
        margin-left: 22px;
      }
    }
    .bottom{
      color: #F66F6A;
      padding-top: 20px;
      cursor: pointer;
      text-align: center;
    }
  }
}
  
</style>
