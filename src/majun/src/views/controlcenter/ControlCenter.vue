<template>
  <el-container class="control-cnter" @click="handleMouseOver">
    <el-aside style="width: auto">
      <el-scrollbar style="height: 100%; width: 100%">
        <el-menu
          class="control-menu"
          :default-active="activePath"
          :collapse="isCollapse"
          :router="true"
          :unique-opened="true"
          text-color="rgba(255,255,255,0.6)"
          background-color="#191a35"
          active-text-color="#fff"
          :collapse-transition="false"
          @select="handleSelectMenu"
        >
          <div class="logo" @click="backInc">
            <img :src="logo" alt="logo" />
          </div>
          <div class="work-bench" v-if="!canHandle('workbench')">
            <div @click="linkToWorkbench">
              <img src="@/majun/src/assets/images/work_bench/work.png" alt="work" />
              <span>{{ $t('controlCenter.workbench') }}</span>
              <div v-if="workCount"></div>
            </div>
          </div>
          <menu-tree :data-list="menuList" :is-pre="false" />
        </el-menu>
      </el-scrollbar>
    </el-aside>
    <el-container class="main">
      <div class="close-button" :class="[!isCollapse ? 'open' : 'close']" @click="isOpenAsideMenu"></div>
      <el-header height="68px">
        <div class="community">
          <div>
            <i class="iconfont icon-zuzhijiagou"></i>
          </div>
          <template>
            <el-cascader
              :placeholder="$t('controlCenter.selectFieldOrganization')"
              v-model="defaultValue"
              :props="{ expandTrigger: 'hover' }"
              :options="formatFieldLists"
              ref="cascader"
              :disabled="!$route.meta.isShowCommunity"
              @change="handleChange"
            >
              <template slot-scope="{ node, data }">
                <span @click="closeCascader(node)">{{ data.label }}</span>
              </template>
            </el-cascader>
          </template>
        </div>
        <el-popover
          placement="bottom"
          width="480"
          trigger="hover"
          popper-class="popover"
          v-model="messgeVisible"
        >
          <div class="messageList">
            <div class="main" v-if="messageList && messageList.length">
              <div class="itemList">
                <div class="item" v-for="(item, itemIndex) in messageList" :key="itemIndex">
                  <div class="top">
                    <div class="img">
                      <i class="unRed" v-if="!item.hasRead"></i>
                      <img src="@/majun/src/assets/images/unReadIcon.png" alt />
                    </div>
                    <div class="title">{{ item.title }}</div>
                  </div>
                  <div class="content">{{ item.content }}</div>
                  <div class="bottom">
                    <div class="time">{{ item.createTime }}</div>
                    <div class="btn" @click="readMessage(item)">{{ $t('home.hint.detail') }}>></div>
                  </div>
                </div>
              </div>
            </div>
            <div v-else>
              <empty></empty>
            </div>
            <div class="bottomBtns">
              <div class="btn" @click="readAll">{{ $t('issueTrack.MarkAllRead') }}</div>
              <div @click="linkToQueryAllMessage">{{ $t('issueTrack.ViewAllMessages') }}</div>
            </div>
          </div>
          <div
            slot="reference"
            :title="$t('issueTrack.NotificationCenter')"
            class="message"
            style="margin-left: 28px ;cursor: pointer;"
          >
            <p v-if="unReadMessage">{{ unReadMessage > 99 ? '99+' : unReadMessage || 0 }}</p>
            <i style="font-size: 18px;color: #333662" class="iconfont icon-tongzhi"></i>
          </div>
        </el-popover>
        <div
          class="message feedback"
          :title="$t('feedBack.service')"
          @click="feedbackService"
          v-if="!canHandle('Notify')"
        >
          <p v-if="unhandleFeedbackCount">
            {{
            unhandleFeedbackCount > 99 ? '99+' : unhandleFeedbackCount || 0
            }}
          </p>
          <img src="@/majun/src/assets/images/work_bench/support.png" alt />
          <!-- <i class="iconfont icon-wodefuwudan"></i> -->
        </div>
        <div
          class="message service"
          :title="$t('issueTrack.TestingCenter')"
          v-if="!canHandle('check_center')"
          @click="linkManage('/inspection')"
        >
          <!-- <img src="../../assets/images/能力中心图标.png" alt="" /> -->
          <i class="iconfont icon-nenglizhongxin"></i>
        </div>
        <div
          v-if="!canHandle('release_note')"
          class="message help-center"
          @click="helpCommand"
          :title="$t('controlCenter.helpCenter')"
        >
          <img src="../../assets/images/helpCenter.png" alt />
        </div>

        <div class="profile">
          <DropDown
            :list="dropConfig.profileList"
            position="bottom"
            :width="155"
            :remoteOperation="handleRemote"
          >
            <div class="user-infor">
              <el-avatar :size="30" :src="getUser.image">
                <p class="avater" :style="bgColor">{{ imageName }}</p>
              </el-avatar>
              <p :title="getUser.name">
                {{ getUser.name }}
                <i class="el-icon-arrow-down"></i>
              </p>
            </div>
          </DropDown>
        </div>
        <div class="fn-areas">
          <!-- <img
            @click="helpCommand"
            src="../../assets/images/help.png"
            alt=""
            :title="$t('controlCenter.helpCenter')"
          />-->
          <img :src="icon" alt :title="$t('controlCenter.languageSwitch')" @click="selectLang" />
        </div>
        <div
          class="config"
          v-if="!canHandle('background_config')"
          @click="linkManage('/management')"
        >
          <img src="@/majun/src/assets/images/config.png" />
          <span>{{ $t('common.configCenter') }}</span>
        </div>
      </el-header>
      <Develop v-if="!getCommunityAuth" />
      <el-main v-else :class="{'has-iframe':hasIframe}">
        <router-view :key="$route.fullPath"></router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script>
import Empty from '@/majun/src/components/Empty.vue';
import DropDown from './children/DropDown.vue';
import { menu } from '@/majun/src/mock/data';
import { mapState, mapGetters, mapActions, mapState } from 'pinia';
import { generatedAvatar } from '@/majun/src/utils/common';
import dropConfig from './dropdownConfig';
import storage from '@/majun/src/judge/storage';
import Develop from './children/Devlop.vue'

import {
  logout,
  getCommunityInfor,
  getMessage,
  readMessage,
  readAllMessage,
  getUnhandleFeedbackCount
} from '@/majun/src/api/home';
import { windowOpenNewTab } from '@/majun/src/utils/until';
const openLogo = require('../../assets/images/logo/logo.png');
const closeLogo = require('../../assets/images/logo/close_logo.png');
const en = require('../../assets/images/en.png');
const zh = require('../../assets/images/zh.png');
export default {
  data () {
    return {
      activeName: 'majun',
      openMenuIndex: '',
      timing: null,
      menu,
      isshow: true,
      isIframe: false,
      isCollapse: false,
      visible: false,
      fieldLists: [],
      changeLang: '',
      icon: '',
      activePath: '',
      iframeUrl: '',
      dashboardShow: false,
      userRole: '',
      outTime: 4 * 60 * 60 * 1000,
      timer: '',
      drawerShow: false,
      messgeVisible: false,
      messageList: [],
      unReadMessage: 0,
      scaMessageInfo: {},
      logo: openLogo,
      menuList: [],
      bgColor: {},
      imageName: '',
      workCount: 0,
      dropConfig,
      unhandleFeedbackCount: 0,
      radiaTestOrgId: '',
      radiaTestOrgList: []
    };
  },
  components: { Empty, DropDown, Develop },
  computed: {
    ...mapState(['app']),
    ...mapGetters([
      'getLanguage',
      'getUser',
      'getRole',
      'getCommunity',
      'getMenu',
      'getRefreshFeedbackCount',
      'getDomainAndCommunity',
      'getCommunityAuth',
      'getPermissions'
    ]),
    token () {
      return sessionStorage.getItem('k') || '';
    },
    formatFieldLists () {
      let list = [];
      const allCommunity = this.getDomainAndCommunity
      allCommunity.forEach(
        item =>
          item &&
          list.push({
            ...item,
            children:
              item.children &&
              item.children.map(ele => {
                return {
                  ...ele,
                  label: this.renameProjectName(ele.label)
                };
              })
          })
      );
      return list;
    },
    hasIframe () {
      const iframePages = ['/personalScandTaskInfor'];
      return iframePages.includes(this.$route.path);
    },
    defaultValue: {
      get() {
        // 计算属性的 getter 方法
        return this.getCommunity;
      },
      set(value) {
        // 计算属性的 setter 方法
        this.getCommunity = value;
      }
    }
  },
  watch: {
    $route: {
      deep: true,
      immediate: true,
      async handler (route) {
        let pathList = route.path.split('/');
        // this.isshow = this.$route.meta.isShowCommunity // 界面是否显示切换社区
        this.activePath = `/${pathList[1]}${
          pathList[2] ? '/' + pathList[2] : ''
        }`;
        if (route.path.includes('/antipoisoning')) {
          if (route.path.includes('increment')) {
            this.activePath = '/code/incrementchecks';
          } else {
            this.activePath = '/code/dailychecks';
          }
        } else if (
          route.path.includes('/compile/compileresult') ||
          route.path.includes('/sourceClean/index')
        ) {
          this.activePath = '/code/dailychecks';
        } else if (route.path.includes('/personalScandTaskInfor')) {
          this.isIframe = true;
        } else if (this.activePath === '/cloud/cve') {
          this.isIframe = false;
        } else if (route.path === '/cloud/fuzz') {
          this.isIframe = true;
        } else if (route.path.includes('ruleset/customConfig')) {
          this.activePath = '/protectiveNet/ruleconfigure'
        } else if (route.path.includes('poisoningRuleset/customConfig')) {
          this.activePath = '/protectiveNet/poisoningRuleconfigure'
        } else if (route.path.includes('sensitiveWordSet/customConfig')) {
          this.activePath = '/protectiveNet/sensitiveConfigure'
        } else if (route.path.includes('vulnerabilityScanning/reportDetail')) {
          this.activePath = '/develop/platformRelease/updateVersion'
        } else {
          this.isIframe = false;
        }
      }
    },
    getRefreshFeedbackCount (newVal) {
      if (newVal) {
        this.getFeedbackCounts();
        this.setRefreshFeedbackCount(false);
      }
    },
    getPermissions: {
      deep: true,
      handler: function() {
        this.getMenuList()
      }
    }
  },
  methods: {
    ...mapState([
      'setLanguage',
      'setCommunity',
      'setMessage',
      'setRadiaTestOrg',
      'setRefreshFeedbackCount'
    ]),
    ...mapActions(['getWaiteDealCount']),
    backInc () {
      this.$router.push('/code/incrementchecks');
    },
    linkToWorkbench () {
      this.$router.push('/workbench');
    },
    helpCommand () {
      this.$router.push('/documentation');
    },
    feedbackService () {
      this.$router.push({
        path: '/service',
        query: {
          status: '1'
        }
      });
    },
    openMessage () {
      this.drawerShow = true;
    },
    // 栏目激活时候，图标高亮
    handleSelectMenu (index, indexPath) {
      if (index && indexPath.length) {
        // 切换栏目，图标高亮
        this.menuList.forEach(item => {
          item.isExtend = false;
          if (item.name === indexPath[0] || item.path === indexPath[0]) {
            item.isExtend = true;
          }
        });
      } else {
        // 初始化栏目图标高亮
        this.menuList.forEach(item => {
          if (item.children) {
            let isExit = item.children.find(k =>
              this.$route.fullPath.includes(k.path)
            );
            isExit && (item.isExtend = true);
          }
        });
      }
    },
    async readMessage ({ id, url, title }) {
      if (title.includes('UltraSCA')) {
        const urlArr = url.split('?');
        this.$router.push({
          path: '/personalScandTaskInfor',
          query: {
            type: urlArr[0],
            tabName: 'review',
            applyId: urlArr[1].split('=')[1],
            time: new Date().getTime()
          }
        });
      } else {
        windowOpenNewTab(url, '_self');
      }
      this.drawerShow = false;
      await readMessage(id);
      this.messageList.find(item => item.id === id).hasRead = 1;
      await this.getMessage(false);
    },
    async readAll () {
      await readAllMessage();
      await this.getMessage();
    },
    linkToQueryAllMessage () {
      this.messgeVisible = false;
      this.$router.push('/message/all-message');
    },
    handleRouter (path) {
      this.$router.push(path);
      this.visible = false;
    },
    closeCascader (node) {
      let { level } = node;
      if (level !== 1) {
        this.$refs['cascader'].dropDownVisible = false;
      }
    },
    // 社区切换
    handleChange (value) {
      if (this.isIframe) {
        this.$router.replace(`${this.$route.path}?community=${value[1]}`);
      }
      this.setCommunity(value);
      window.location.reload();
    },
    isOpenAsideMenu () {
      this.isCollapse = !this.isCollapse;
      this.isCollapse ? (this.logo = closeLogo) : (this.logo = openLogo);
    },
    selectLang () {
      if (this.changeLang === 'zhCN') {
        this.changeLang = 'enUS';
        this.icon = zh;
      } else {
        this.changeLang = 'zhCN';
        this.icon = en;
      }
      this.$i18n.locale = this.changeLang;
      this.setLanguage(this.changeLang);
    },
    async logout () {
      const that = this;
      sessionStorage.setItem('p', this.$route.fullPath);
      await logout();
      storage.clear();
      that.$router.go(0);
    },
    linkManage (path) {
      this.$router.push(path);
    },
    handleRemote (command) {
      switch (command) {
        case 'loginOut':
          this.logout();
          break;
        case 'thirdParty':
          this.linkManage('/thirdty/releaseline');
          break;
        case 'service':
          this.linkManage('/service');
          break;
        case 'inspection':
          this.linkManage('/inspection');
          break;
        default:
          this.linkManage();
      }
    },
    handleSort (arr) {
      let result = arr
        .sort((a, b) => {
          let itemA = a.value.toUpperCase();
          let itemB = b.value.toUpperCase();
          if (itemA < itemB) {
            return -1;
          }
          if (itemA > itemB) {
            return 1;
          }
          return 0;
        })
        .sort((a, b) => {
          return a.value.length - b.value.length;
        });
      return result;
    },
    async getMessage (unRefresh) {
      try {
        const { result } = await getMessage();
        unRefresh ||
          (this.messageList = result.data.sort(
            (a, b) => a.hasRead - b.hasRead
          ));
        this.unReadMessage = result.count || 0;
      } catch (error) {
        throw new Error(error);
      }
    },
    // 工作台待办数量
    async getWorkCount () {
      try {
        let { total } = await this.getWaiteDealCount();
        this.workCount = total;
      } catch (error) {
        this.workCount = 0;
        throw new Error(error);
      }
    },
    isGitLink () {
      let { type } = this.$route.query;
      return type === 'person';
    },
    getMenuList() {
      this.menuList = this.getMenu;

      this.handleSelectMenu();
    },
    init () {
      this.getMenuList()

      this.getMessage();
      this.getFeedbackCounts();

      this.timing = setInterval(() => {
        this.getMessage();
        this.getFeedbackCounts();
      }, 1000 * 60 * 5);

      // 监听第三方传递的消息
      window.addEventListener('message', e => {
        if(e.data && e.data.type === "jumpHelp"){
          this.$router.push(`/documentation/${e.data.id}`);
          return;
        }
        if (e.data && e.data !== 'refresh') {
          this.handleMouseOver();
        }
        if (e.data === 'refresh') {
          this.getMessage();
        }
      });
      this.$i18n.locale = this.getLanguage || 'zhCN';
      this.changeLang = this.getLanguage || 'zhCN';
      this.icon = this.getLanguage === 'enUS' ? zh : en;
    },
    isTimeOut () {
      this.timer = setTimeout(() => {
        this.logout();
      }, this.outTime);
    },
    handleMouseOver () {
    },
    getFeedbackCounts () {
      getUnhandleFeedbackCount().then(res => {
        if (res.code && res.code === 200) {
          this.unhandleFeedbackCount = res.result;
        } else {
          this.unhandleFeedbackCount = 0;
        }
      });
    }
  },
  created () {
    const avatarInfor = generatedAvatar(this.getUser.name);
    this.bgColor = avatarInfor.bgColor;
    this.imageName = avatarInfor.name;
    this.init();
  },
  beforeDestroy () {
    if (this.timer) clearTimeout(this.timer);
    if (this.timing) clearInterval(this.timing);
    window.removeEventListener('message', () => {});
  }
};
</script>
<style lang="less" scoped>
@side_menu_bg: #191a35;
@main_bg: #f3f5fa;
.control-cnter {
  // .majun-drawer {
  //   .readAll {
  //     color: #4971ff;
  //     cursor: pointer;
  //     margin: 10px 30px;
  //   }
  //   .drawer {
  //     padding: 10px 30px;
  //     position: relative;
  //     z-index: 4000;
  //     .msg-item {
  //       margin-bottom: 20px;
  //       &.is-read {
  //         .msg-header,
  //         .msg-time,
  //         .msg-content,
  //         .msg-button {
  //           color: #a8aab0;
  //         }
  //       }
  //       .msg-header {
  //         font-size: 16px;
  //         font-weight: 600;
  //       }
  //       .msg-time {
  //         font-size: 14px;
  //         padding: 10px 0;
  //         color: gray;
  //       }
  //       .msg-content {
  //         font-size: 14px;
  //       }
  //       .msg-button {
  //         color: #4971ff;
  //         text-align: center;
  //         font-size: 14px;
  //         border-top: 1px solid #ccc;
  //         padding-top: 10px;
  //         margin-top: 10px;
  //         cursor: pointer;
  //       }
  //     }
  //   }
  // }
  width: 100%;
  height: 100%;

  .el-aside {
    height: 100%;
    background-color: @side_menu_bg;
    .el-menu {
      border-right: none;
      &:not(.el-menu--collapse) {
        width: 216px;
        .logo {
          width: 100%;
          height: 68px;
          display: flex;
          align-items: center;
          img {
            width: 125px;
            height: 39px;
            margin-left: 10px;
          }
        }
        .work-bench {
          height: 46px;
          margin: 20px 0;
          > div {
            display: flex;
            align-items: center;
            justify-content: space-between;
            width: 188px;
            height: 100%;
            margin: 0 auto;
            background: rgba(255, 255, 255, 0.08);
            border-radius: 8px;
            padding: 8px;
            box-sizing: border-box;
            cursor: pointer;
            > span {
              flex: 1;
              font-size: 16px;
              font-weight: bold;
              color: #4971ff;
              text-align: left;
              padding: 0 8px;
              box-sizing: border-box;
            }
            > div {
              width: 6px;
              height: 6px;
              border-radius: 50%;
              background-color: #f06077;
            }
          }
        }
      }
      &.el-menu--collapse {
        width: 70px;
        .logo {
          width: 100%;
          height: 68px;
          display: flex;
          justify-content: center;
          align-items: center;
          img {
            width: 55px;
            height: 39px;
          }
        }
        .work-bench {
          width: 100%;
          height: 46px;
          margin: 20px 0;
          > div {
            width: 40px;
            height: 40px;
            margin-left: 10px;
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(255, 255, 255, 0.08);
            border-radius: 8px;
            line-height: 46px;

            span {
              display: none;
            }
            .round {
              position: absolute;
              width: 6px;
              height: 6px;
              top: 0;
              right: 0;
              background: #f06077;
              border-radius: 50%;
            }
          }
        }
      }
    }
  }
  .main {
    width: 100%;
    // min-width: 1200px;
    background: @main_bg;
    .el-header {
      padding: 0 24px;
      display: flex;
      justify-content: flex-end;
      align-items: center;
      background: #fff;
      box-shadow: 0px 3px 4px 0px rgba(140, 140, 140, 0.06);
      .fn-areas {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-right: 25px;
        cursor: pointer;
        .icon-disanfangjicheng {
          font-size: 13px;
        }
        img {
          margin: 0 5px;
        }
      }
      .config {
        padding: 0 20px;
        display: flex;
        justify-content: flex-start;
        align-content: center;
        align-items: center;
        border-left: 1px solid #eaecec;
        span {
          padding: 0 5px;
          cursor: pointer;
        }
      }
      .profile {
        line-height: 68px;
        padding: 0 15px 0 30px;
        border-left: 1px solid #eaecec;
        .user-infor {
          display: flex;
          align-items: center;
          .el-avatar {
            background: #f4f6fe;
          }
          .avater {
            margin: 0;
            color: #fff;
            width: 30px;
            height: 30px;
            border-radius: 50%;
            text-align: center;
            line-height: 30px;
          }
          p {
            margin: 0 10px;
            font-size: 14px;
            font-weight: 400;
            color: #010101;
            line-height: 24px;
            cursor: default;
            i {
              margin-left: 5px;
              font-weight: 600;
              transition: all 0.3s;
            }
          }
          .el-dropdown {
            .cl-avatar {
              .iconfont {
                font-size: 12px;
                font-weight: 400;
                color: #97a5b5;
              }
            }
          }
        }
        .el-button.is-circle {
          padding: 7px;
          margin-left: 15px;
        }
      }
      .service {
        display: flex;
        justify-content: center;
        align-items: center;
        margin-left: 20px;
        cursor: pointer;
        > img {
          width: 18px;
          height: 18px;
        }
      }
      .help-center {
        display: flex;
        justify-content: center;
        align-items: center;
        margin-right: 40px;
        margin-left: 20px;
        cursor: pointer;
        > img {
          width: 18px;
          height: 18px;
        }
      }
      .feedback {
        margin-left: 20px;
        cursor: pointer;
      }
      .message {
        width: 36px;
        height: 36px;
        background: #eceff9;
        border-radius: 8px;
        text-align: center;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 36px;
        position: relative;
        img {
          height: 18px;
        }
        > p {
          min-width: 16px;
          line-height: 12px;
          font-size: 12px;
          position: absolute;
          top: -7px;
          right: -6px;
          padding: 2px 3px;
          background: #fd1c00;
          color: white;
          border-radius: 8px;
        }
        .iconfont {
          font-size: 23px;
          color: #333662;
        }
      }

      .community {
        display: flex;
        align-items: center;
        > div:first-child {
          width: 32px;
          height: 36px;
          text-align: center;
          line-height: 32px;
          margin: 3px 0;
          border: 1px solid #eeeeee;
          border-right: none;
          border-radius: 8px 0 0 8px;
          .icon-zuzhijiagou {
            font-size: 18px;
            color: #4971ff;
          }
        }
        .el-cascader,
        .communitySelect.el-select {
          /deep/ .el-input__inner {
            height: 36px;
            line-height: 36px;
            border-color: #eee;
            border-left: none;
            border-radius: 0 8px 8px 0;
          }
        }
      }
    }
    .el-main {
      width: 100%;
      height: calc(100% - 68px);
      > div {
        // background: #fff;
        width: 100%;
        height: 100%;
        overflow-y: auto;
        overflow-x: hidden;
      }
    }
    .has-iframe {
      padding: 0;
    }
    .close-button {
      position: absolute;
      top: 50%;
      width: 26px;
      height: 42px;
      background-image: url("../../assets/images/menu_open.png");
      background-repeat: no-repeat;
      z-index: 999;
    }
    .open {
      left: 203px;
      transform: rotate(180deg);
    }
    .close {
      left: 53px;
      transform: rotate(0);
    }
  }
}
</style>
<style lang="less">
@menu_item_color: #4971ff;
.control-cnter {
  .el-aside .el-scrollbar {
    .el-scrollbar__wrap {
      overflow-x: hidden;
    }
  }
  // > .majun-drawer {
  //   .el-drawer__body {
  //     overflow: auto;
  //   }
  //   .el-drawer__header {
  //     border-bottom: 1px solid #ccc;
  //     padding: 16px 16px 10px !important;
  //   }
  //   .el-drawer__wrapper {
  //     z-index: 4000 !important;
  //   }
  // }
}
.control-menu:not(.el-menu--collapse) li {
  > div {
    padding-left: 24px !important;
    box-sizing: border-box;
    span {
      margin-left: 10px;
      margin-right: 8px;
      font-size: 16px;
    }
  }
  &.is-opened.is-active {
    > div {
      span {
        color: #fff !important;
      }
    }
  }
  .el-menu {
    ul {
      li {
        min-width: 0px !important;
        width: 192px !important;
        height: 42px;
        line-height: 42px;
        margin-left: 24px;
        // padding-left: 60px !important;
        box-sizing: border-box;
        position: relative;
        font-size: 16px;
        span {
          margin-left: 8px;
        }
        &.is-active {
          background-color: #4971ff !important;
          border-radius: 12px 0 0 12px;
          &::before {
            content: "";
            display: block;
            position: absolute;
            top: 0;
            left: -24px;
            width: 10px;
            height: 100%;
            border-radius: 0 12px 12px 0;
            background-color: @menu_item_color;
          }
        }
      }
    }
    .el-menu-item-group__title {
      padding: 3px;
    }
    &.is-active {
      background-color: #4971ff !important;
    }
  }
  &.el-menu-item.is-active {
    background-color: #4971ff !important;
  }
}

.control-menu.el-menu--collapse li {
  padding: 10px 0;
  > div {
    width: 40px !important;
    height: 40px !important;
    top: auto !important;
    margin-left: 10px;
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 12px;
    img {
      width: 24px;
      height: 24px;
    }
  }
  &.is-active > div {
    background: #4971ff !important;
  }
  &:hover > div {
    background: rgba(33, 67, 192, 0.5) !important;
  }
}
.control-menu.el-menu {
  > li.el-menu-item {
    padding-left: 24px !important;
    span.title {
      margin-left: 10px;
      margin-right: 8px;
      font-size: 16px;
    }
    &.is-active {
      // background-color: #4971ff !important;
      border-radius: 12px 0 0 12px;
    }
  }
}
.control-menu.el-menu.el-menu--collapse {
  > li.el-menu-item {
    padding-left: 0px !important;
    height: 60px;
    &.is-active {
      background-color: transparent !important;
    }
    .el-tooltip {
      height: 40px !important;
      width: 40px !important;
      display: flex !important;
      position: inherit !important;
    }
  }
}

.cl-popover {
  min-width: 120px;
  top: 68px !important;
  .cl-adtitle {
    margin-bottom: 10px;
    font-weight: 600;
  }
  ul {
    li {
      font-size: 14px;
      padding-left: 10px;
      box-sizing: border-box;
      margin-bottom: 10px;
      cursor: pointer;
      &:hover {
        color: #4971ff;
      }
    }
  }
}
</style>
