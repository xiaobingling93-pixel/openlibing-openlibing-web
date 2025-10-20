<template>
  <div class="banner-container">
    <Broadcast />
    <div class="banner">
      <div class="l ow-flex-center">
        <img class="logo" src="@/assets/img/login/logo.png" alt="logo" />
        <div class="column-line"></div>
        <!-- <div :class="{ active: routeName === 'home'}" class="menu-hover" @click="go('home')">
                  <img src="@/assets/images/home/workbench.png" alt="">
                  <span class="txt">工作台</span>
              </div> -->
        <div
          v-uem-record="{ operationModule: '数字化作业' }"
          :class="{ active: isActive('apps') }"
          class="menu-hover"
          @click="go('apps')"
        >
          <img src="@/assets/images/home/digitization.png" alt="" />
          <span class="txt">数字化作业</span>
        </div>
        <div
          :class="{ active: isActive('digitalOperation') }"
          v-uem-record="{ operationModule: '数字化运营' }"
          class="menu-hover"
          @click="go('digitalOperation')"
        >
          <img src="@/assets/images/home/digitization.png" alt="" />
          <span class="txt">数字化运营</span>
        </div>
      </div>
      <div class="r ow-flex-center">
        <!-- <el-input
                v-model="searchValue"
                placeholder="搜索"
                :prefix-icon="Search"
                class="search"
            />
            <div class="icon-img">
              <img src="@/assets/images/home/message.png" alt="">
            </div> -->
        <el-badge :value="totalCount" :show-zero="false" :max="9" :offset="[-20, -1]">
          <div
            class="icon-img m-icon-wrap"
            title="通知"
            @click="go('toDoCenter')"
            v-uem-record="{ operationModule: '通知' }"
          >
            <el-icon size="17" class="m-icon"><Bell /></el-icon>
          </div>
        </el-badge>
        <div
          class="icon-img"
          v-uem-record="{ operationModule: '帮助中心' }"
          title="帮助中心"
          @click="goToHelpCenter"
        >
          <img src="@/assets/images/home/helpCenter.png" alt="" />
        </div>
        <div class="user-name ow-flex-center">
          <span>{{ app.user.userName || '' }}</span>
        </div>
        <el-popover placement="bottom" trigger="hover" popper-class="popper-avatar">
          <template #reference>
            <div class="user-avatar">
              <el-avatar :size="24" :src="userIcon" />
            </div>
          </template>
          <div class="content">
            <div class="top">
              <div class="avatar">
                <img :src="userIcon" alt="" />
              </div>
              <div class="txt">{{ app.user.userName || '' }}</div>
            </div>
            <div class="tab-list">
              <template v-for="item in managementConfigList">
                <div
                  v-if="!item.auth || canHandle(item.auth)"
                  :key="item.name"
                  class="tab"
                  v-uem-record="{ operationModule: item.label }"
                  @click="go(item.name)"
                >
                  <img :src="item.imgSrc" alt="" />
                  <div class="tab-label">{{ item.label }}</div>
                </div>
              </template>
            </div>
            <div class="bottom" @click="goOut">退出登录</div>
          </div>
        </el-popover>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onBeforeUnmount } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { goLogout, getReviewCountAxios } from '@/api/api';
import { useAppStore } from '@/stores/app';
import managerCenter from '@/assets/images/home/managerCenter.png';
import personalCenter from '@/assets/images/home/personalCenter.png';
import userIcon from '@/assets/images/home/userIcon.png';
import { saveMenuLastMemory } from '@/utils/tools';
import Broadcast from '@/views/Layout/Broadcast.vue';

const router = useRouter();
const route = useRoute();
const isActive = name => {
  return route.matched.find(i => i.name === name);
};
const app = useAppStore();
const managementConfigList = ref([
  { label: '管理中心', name: 'manageCenter', auth: 'manage_config', imgSrc: managerCenter },
  { label: '个人中心', name: 'userInfo', auth: '', imgSrc: personalCenter },
]);
const projectInfo = useAppStore();

const tagsList = computed(() => {
  return projectInfo.tagList;
});

const totalCount = computed(() => {
  return app.pendingHandlerFeedBackCount + app.pendingManagerFeedBackCount + app.pendingReviewCount;
});

function go(name) {
  router.push({ name });
}

function goToHelpCenter() {
  const tag = { name: 'helpCenter', label: '帮助中心' };
  const index = tagsList.value.findIndex(item => item.name === tag.name);
  if (index < 0) {
    tagsList.value.push(tag);
  }
  setTagsList();
  router.push({ name: tag.name });
  saveMenuLastMemory(tag.name);
}

function setTagsList() {
  sessionStorage.setItem(
    'appTags',
    JSON.stringify({
      tagsList: tagsList.value,
    }),
  );
}

async function goOut() {
  await goLogout();
  await router.push({ name: 'login' });

  window.location.reload();
}

const timer = ref(null);

const getCount = () => {
  getReviewCountAxios().then(res => {
    if (res.code == 200) {
      app.setPendingReviewCount(res?.data?.pendingReviewCount || 0);
      app.setPermissionCount(res?.data?.permissionCount || 0);
      app.setBranchCount(res?.data?.branchCount || 0);
      app.setRepoCount(res?.data?.repoCount || 0);
      app.setPendingHandlerFeedBackCount(res?.data?.handlerFeedBackCount || 0);
      app.setPendingManagerFeedBackCount(res?.data?.managerFeedBackCount || 0);
    }
  });
};

const startTimer = () => {
  timer.value = setInterval(() => {
    getCount();
  }, 60000);
};

onMounted(() => {
  getCount();
  startTimer();
});

onBeforeUnmount(() => {
  clearInterval(timer.value);
});
</script>

<style scoped lang="scss">
.banner-container{
  display: none;
  width: 100%;
  position: fixed;
  top: 0;
  left: 0;
}
.banner {
  padding: 0 20px;
  width: 100%;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(90deg, rgba(255, 255, 255, 1) 55%, rgba(242, 254, 255, 1) 100%);
  box-shadow: 0 0 6px 0 #f0f0e5;
  border-bottom: 1px solid #f0f0e5;
  overflow-x: auto;
  white-space: nowrap;
  img.logo {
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
    &.active,
    &:hover {
      background-color: #e9edfa;
    }
    img {
      height: 16px;
      width: auto;
      padding-right: 3px;
    }
    .txt {
      color: #252b3a;
    }
  }
  .icon-img {
    margin-right: 20px;
    img {
      height: 17px;
      width: auto;
      cursor: pointer;
    }
  }
  .m-icon-wrap {
    position: relative;
    top: 2px;
    .m-icon {
      cursor: pointer;
    }
  }
  .user-name {
    border-radius: 4px;
    height: 28px;
    padding: 0 8px;
    font-weight: bold;
    font-size: 12px;
    color: #252b3a;
    &.pointer {
      cursor: pointer;
    }
    &:focus-visible {
      outline: none; /* 去掉默认的焦点轮廓 */
    }
  }
  .user-avatar {
    display: flex;
    align-items: center;
    margin-left: 8px;
    cursor: pointer;
  }

  .column-line {
    height: 17px;
    width: 1px;
    background-color: #eaeaea;
    margin: 0 25px;
  }
}
</style>
<style lang="less">
.banner {
  .search.el-input {
    width: 210px;
    margin-right: 20px;
    .el-input__inner {
      height: 26px;
      color: #252b3a;
      &::placeholder {
        color: #babbc0;
        font-size: 14px;
      }
    }
    .el-icon {
      color: #252b3a;
    }
  }
}
.el-popper.popper-avatar {
  width: 340px !important;
  height: auto;
  box-shadow: 0 0 46px 0 #e1e1e5;
  border-radius: 25px;
  padding: 0;
  border: none;
  .content {
    background: url('@/assets/images/home/userInfoBg.png') no-repeat center;
    padding: 20px 25px;
    border-radius: 25px;
    .top {
      display: flex;
      padding-bottom: 24px;
      .avatar {
        border-radius: 50%;
        border: 1px solid #fff;
        height: 67px;
        img {
          width: auto;
          height: 65px;
        }
      }
      .txt {
        font-weight: bold;
        font-size: 18px;
        color: #252b3a;
        margin-top: 13px;
        margin-left: 22px;
      }
    }
    .tab-list {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      .tab {
        width: 82px;
        background: #ffffff;
        border-radius: 4px;
        padding: 12px 0 10px 0;
        text-align: center;
        cursor: pointer;
        margin-right: 18px;
        margin-bottom: 20px;
        img {
          height: 18px;
          width: auto;
        }
        .tab-label {
          font-size: 14px;
          color: #252b3a;
          margin-top: 5px;
        }
        &:hover {
          box-shadow: 1px 0 4px 2px rgba(140, 140, 140, 0.25);
        }
        &:nth-child(3n) {
          margin-right: 0;
        }
      }
    }
    .bottom {
      color: #f66f6a;
      padding-top: 20px;
      cursor: pointer;
      text-align: center;
      border-top: 1px solid #dddde7;
    }
  }
}
</style>
