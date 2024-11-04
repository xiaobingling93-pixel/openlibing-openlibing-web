<template>
  <el-container style="height: 100%; background-color: #808080">
    <el-aside style="width:auto">
      <Aside />
    </el-aside>
    <el-container>
      <div
        class="iconButton"
        @click="switchAside"
        :class="{ open: !getCollapse }"
      >
      </div>
      <el-header>
        <div class="container-header center">
          <div @click="linkHome" class="goHome">
            <img src="@/majun/src/assets/images/management/home.png" alt="">
            {{ $t('manage.home') }}
          </div>
          <div class="right">
            <div v-if="!getUser" class="login" @click="login">
              {{ $t('common.login') }}
            </div>
            <div v-else class="logout">
              <div class="lang" @click="selectLang">
                <!-- <i
                  @click="selectLang"
                  :class="icon"
                  class="iconfont"
                  style="font-size: 26px; cursor: pointer; color: #a6b6c6"
                ></i> -->
                <div :class="{ active: changeLang === 'zhCN' }">中</div>
                <div class="langBorder"></div>
                <div :class="{ active: changeLang === 'enUS'}">EN</div>
              </div>
              <div class="user-name-hover">
                <el-avatar :size="30" :src="getUser.image">
                  <p class="avater" :style="bgColor">{{ imageName }}</p>
                </el-avatar>
                <div class="user-name" :title="getUser.name">
                  {{ getUser.name }}
                </div>
              </div>
              <div class="border"></div>
              <div class="logoutBtn" @click="logout">
                <img src="@/majun/src/assets/images/management/logout.png" alt="">
                {{ $t('common.logout') }}
              </div>
              <!-- <el-dropdown
                placement="bottom-end"
                trigger="hover"
                @command="handleCommand"
              >
                <div class="cl-avatar">
                  <i class="el-icon-caret-bottom el-icon--right"></i>
                </div>
                <el-dropdown-menu slot="dropdown">
                  <el-dropdown-item icon="iconfont icon-tuichu" command="exit">
                    {{ $t('common.logout') }}
                  </el-dropdown-item>
                </el-dropdown-menu>
              </el-dropdown> -->
            </div>
            <el-dialog width="30%" :visible.sync="logoutSubmitDialog">
              <div style="font-size: 20px; margin-bottom: 8px">
                {{ $t('common.logout') }}
              </div>
              <div>{{ $t('common.logoutText') }}</div>
              <span slot="footer" class="dialog-footer">
                <el-button @click="logoutSubmitDialog = false">{{
                  $t('common.cancel')
                }}</el-button>
                <el-button type="primary" @click="logout">{{
                  $t('common.confirm')
                }}</el-button>
              </span>
            </el-dialog>
          </div>
        </div>
      </el-header>
      <el-main class="backend-main">
        <router-view :key="this.$route.path" />
      </el-main>
    </el-container>
  </el-container>
</template>

<script>
import { logout } from '@/majun/src/api/home'
import { mapGetters, mapState } from 'pinia'
import Aside from './components/Aside.vue'
import Menu from './components/Menu.vue'
import storage from '@/majun/src/judge/storage'
import { generatedAvatar } from '@/majun/src/utils/common'
export default {
  name: 'Header',
  data () {
    return {
      changeLang: 'zhCN',
      icon: 'icon-yingwen1',
      logoutSubmitDialog: false,
      tabShow: true,
      pathName: 'pipeLine',
      outTime: 4 * 60 * 60 * 1000,
      timer: '',
      languages: [
        { language: '简体中文', lang: 'zhCN' },
        { language: 'English', lang: 'enUS' }
      ],
      bgColor: {},
      imageName: ''
    }
  },
  watch: {},
  components: {
    Aside,
    Menu
  },
  computed: {
    ...mapGetters(['getLanguage', 'getCollapse']),
    language () {
      return this.languages.find(x => x.lang === this.$i18n.locale).language
    },
    isFeedback () {
      return this.$route.meta && this.$route.meta['isFeedback']
    }
  },

  methods: {
    ...mapState(['setLanguage', 'setCollapse']),
    jumpPermissionsUpdata () {
      this.$router.push('/management/authupdate')
    },
    switchAside () {
      this.setCollapse()
    },
    handleCommand (command) {
      switch (command) {
        case 'exit':
          this.logout()
      }
    },
    getTitle () {
      const { meta } = this.$route
      if (meta && meta.title) {
        document.title = this.$t(meta.title)
      }
    },
    isTimeOut () {
      this.timer = setTimeout(() => {
        this.logout()
      }, this.outTime)
    },
    handleMouseOver () {},
    async logout () {
      const that = this
      sessionStorage.setItem('p', this.$route.fullPath)
      await logout()
      storage.clear()
      this.$router.go(0)
    },
    linkHome () {
      this.$router.push('/')
    },
    selectLang () {
      if (this.changeLang === 'zhCN') {
        this.changeLang = 'enUS'
        this.icon = 'icon-zhongwen'
      } else {
        this.changeLang = 'zhCN'
        this.icon = 'icon-yingwen1'
      }
      this.$i18n.locale = this.changeLang
      this.setLanguage(this.changeLang)
      this.getTitle()
    },
    init () {
      this.$i18n.locale = this.getLanguage || 'zhCN'
      this.changeLang = this.getLanguage || 'zhCN'
      this.icon =
        this.getLanguage === 'zhCN' ? 'icon-yingwen1' : 'icon-zhongwen'
    }
  },

  mounted () {
    const avatarInfor = generatedAvatar(this.getUser.name)
    this.bgColor = avatarInfor.bgColor
    this.imageName = avatarInfor.name
    this.init()
    this.getTitle()
  }
}
</script>

<style lang="less" scoped>
.logoName {
  text-align: center;
  color: #808080;
  height: 59px;
  line-height: 59px;
  font-size: 20px;
  cursor: pointer;
  i {
    font-size: 28px;
  }
  span {
    margin: 0 20px 0 5px;
  }
}
.menu {
  background-color: #e8ecf6;
}
.el-container{
  position: relative;
  .iconButton{
    position: absolute;
    top: 50%;
    left: -13px;
    width: 26px;
    height: 26px;
    border: 1px solid #CED5E8;
    border-radius: 50%;
    cursor: pointer;
    background: url('../../assets/images/management/arrow.png') center center no-repeat;
    background-color: #FFFFFF;
    &.open{
      transform: rotate(180deg);
    }
  }
}
.el-header{
  background-color: #4971FF;
  padding: 0 24px;
  height: 60px;

}
.container-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
  .goHome{
    display: flex;
    align-items: center;
    width: 74px;
    height: 30px;
    justify-content: center;
    background-color: #FFFFFF;
    border-radius: 15px;
    color: #4971FF;
    font-size: 14px;
    cursor: pointer;
    img{
      margin-right: 4px;
    }
  }
  .right {
    height: 100%;
    display: flex;
    align-items: center;
    display: flex;
    justify-content: flex-end;
    .mamnagement {
      width: 50px;
      cursor: pointer;
      margin-right: 20px;
    }
    .login {
      width: 64px;
      height: 32px;
      background-color: #1387ff;
      color: #ffffff;
      text-align: center;
      line-height: 32px;
      border-radius: 4px;
      margin-right: 32px;
      cursor: pointer;
    }
    .logout {
      display: flex;
      align-items: center;
      margin-right: 32px;
      .lang {
        margin-right: 45px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 80px;
        height: 30px;
        background: #4971FF;
        border: 1px solid #F5F5F5;
        border-radius: 14px;
        padding-left: 12px;
        padding-right: 12px;
        color: #ffff;
        cursor: pointer;
        div{
          opacity: 0.3;
          font-size: 14px;
          &.active{
            opacity: 1;
          }
          &.langBorder{
            height: 14px;
            width: 1px;
            background-color: #D9D9D9;
          }
        }
      }
      .logoutBtn{
        display: flex;
        align-items: center;
        color: #fff;
        cursor: pointer;
        img{
          width: 17px;
          height: 16px;
          margin-right: 4px;
        }
      }
    }
    .user-name-hover {
      position: relative;
      display: flex;
      align-items: center;
      .user-name {
        font-size: 14px;
        position: relative;
        max-width: 90px;
        min-width: 40px;
        padding-left: 14px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        cursor: default;
        color: #fff;
      }
      &:hover {
        .cl-hover-show {
          display: block;
        }
      }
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
    }
    .border{
      height: 16px;
      width: 1px;
      background-color: #D9D9D9;
      margin-left: 25px;
      margin-right: 25px;
    }
    .cl-hover-show {
      position: absolute;
      left: 50%;
      bottom: -27px;
      transform: translateX(-50%);
      border: 1px solid #555;
      padding: 3px 10px;
      background: #fff;
      user-select: none;
      min-width: 100px;
      transition: all 0.3s;
      border-radius: 3px;
      text-align: center;
      display: none;
      &::before {
        content: '';
        position: absolute;
        top: -10px;
        left: 50%;
        transform: translateX(-50%);
        border: 5px solid;
        border-top-color: transparent;
        border-right-color: transparent;
        border-bottom-color: #555;
        border-left-color: transparent;
      }
    }
  }
}
</style>
<style lang="less">
@import '../../assets/css/backend.less';
@import './createRules/children/rules.less';
.container-header .el-popover {
  min-width: 90px !important;
}
.container-header {
  .middle {
    min-width: 400px;
    display: flex;
    align-items: flex-end;
    .el-tabs__header {
      margin: 0;
    }
    .el-tabs__nav-wrap::after {
      height: 0;
    }
    .el-tabs__nav-scroll {
      margin-top: 5px;
    }
    .el-tabs__active-bar {
      background-color: #000;
    }
    .el-tabs__item {
      height: 50px;
      font-size: 20px;
      font-family: 'PingFangSC-Regular';
      &.is-active {
        font-size: 20px;
        font-weight: 700;
        color: #000;
      }
      &:hover {
        color: #000;
      }
    }
  }
}

</style>