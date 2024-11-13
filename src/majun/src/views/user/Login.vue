<template>
  <div class="login-container">
    <div class="projectName">
      <img
        style="width: 130px;height:auto"
        src="@/majun/src/assets/images/login/logo.png"
        alt="logo"
      />
    </div>
    <div class="login-main">
      <div class="img">
        <img src="@/majun/src/assets/images/login/bgIcon.png" alt="" />
      </div>
      <div class="loginCenter">
        <div class="image"></div>
        <div class="loginText">
          <el-button @click="login('gitee')" type="primary">登录</el-button>
        </div>
        <div class="tips">
          <img src="@/majun/src/assets/images/login/subGiteeIcon.png" alt="" />
          本平台默认使用码云账号登录
        </div>
        <div class="chose-login">
          <p></p>
          <div>
            请选择登录方式
          </div>
          <p></p>
        </div>
        <div class="third-party">
          <div
            :class="['gitee-login', { border: currentType === 'gitee' }]"
            @click="login('gitee')"
          >
            <img src="@/majun/src/assets/images/login/码云logo.png" alt="" />
          </div>
          <div
            :class="[
              'openeuler-login',
              { border: currentType === 'openeuler' }
            ]"
            @click="login('openEuler')"
            @mouseenter = "switchType('openeuler')"
            @mouseleave = "switchType('gitee')"
          >
            <img src="@/majun/src/assets/images/login/openEulerlogo.png" alt="" />
          </div>
        </div>
        <div class="checkbox">
          <el-checkbox v-model="checked">
            <div class="p-btn">
              <span class="txt">我已阅读并同意</span>
              <el-link :underline="false" :href="linkUrl" target="_blank"
                >MaJun隐私政策</el-link
              >
            </div>
          </el-checkbox>
        </div>
      </div>
    </div>
    <div class="bgIcon2">
      <img src="@/majun/src/assets/images/login/bar.png" alt="logo" />
    </div>
  </div>
</template>

<script>
import { mapState, mapGetters } from 'pinia'
import {
  getGiteeLogin,
  getOpeneulerLogin,
  getUserInfo,
  saveUserInfo,
  getAllRepos
} from '../../api/home'
import { userInfo, rename } from '@/majun/src/mixin/mixin'
import { furionSetConfig } from '@/majun/src/utils/until'
const whiteList = ['/login', '/login/hasinfo', '/404', '/policy']
export default {
  mixins: [userInfo, rename],
  data () {
    return {
      currentType: 'gitee',
      checked: '',
      userInfo: {},
      userRole: null,
      rules: {
        email: [
          { required: true, message: '邮箱不能为空', trigger: 'blur' },
          {
            pattern: /^[A-Za-z\d]+([-_.][A-Za-z\d]+)*@([A-Za-z\d]+[-.])+(com)$/,
            message: '请输入正确的邮箱账号',
            trigger: 'blur'
          }
        ]
      },
      form: {
        name: '请输入您的邮箱',
        email: ''
      },
      dialogFormVisible: false,
      lock: true,
      linkUrl: ''
    }
  },
  computed: {
    ...mapGetters(['getUser', 'getCommunity'])
  },
  methods: {
    ...mapState(['setLoginState', 'setUser', 'clearUser', 'setCommunity', 'setDomainAndCommunity']),
    async login (type = 'gitee') {
      if (!this.checked) {
        this.$message({
          type: 'error',
          message: '请阅读并同意MaJun隐私政策！'
        })
        return
      }

      this.clearUser()

      if (this.lock) {
        try {
          this.lock = false
          let loginUrl = ''
          if (type === 'gitee') {
            loginUrl = (await getGiteeLogin()).loginUrl
          } else {
            loginUrl = (await getOpeneulerLogin()).loginUrl
          }
          location.replace(loginUrl)
        } catch (error) {
          this.lock = true
        }
      }
    },
    getTitle () {
      const { meta } = this.$route
      if (meta && meta.title) {
        document.title = this.$t(meta.title)
      }
    },
    switchType (type) {
      this.currentType = type
    },
    async init () {
      this.getTitle()
      if (this.$route.path === '/login/hasinfo') {
        const width = screen.width
        const height = screen.height

        await getUserInfo(width, height).then(async res => {
          // await getCsrfToken()

          this.setUser({
            image: res.avatar_url,
            name: res.name,
            userId: res.userId,
            giteeLogin: res.login
          })
          if (res.userId) {
            this.getDomain()
            await saveUserInfo()
            await this.setPermissions()
            await this.getCommunityList()
            this.userInfo = res
            furionSetConfig({ uid: res.userId })
          }
        })
      }
    },
    getCommunityList() {
      let communityList = []
      getAllRepos({}).then(res => {
        if (res.code === 200) {
          res.result.forEach(item => {
            const { resultMap } = item
            const tmp = communityList.find(l => l.value === item.domain);
            if (!tmp) {
              let tmpItem = {
                value: item.domain,
                label: item.domain,
                children: []
              };
              const projects = Object.keys(resultMap)
              projects.forEach(project => {
                tmpItem.children.push({
                  value: project,
                  label: project,
                  modulesIncluded: resultMap[project] || []
                });
              });
              communityList.push(tmpItem);
            }
          })
        }
        this.setDomainAndCommunity(communityList)
        this.initCommunity(communityList);
      });
    },
    // 社区初始值
    initCommunity(list) {
      let defaultValue = [];
      if (list && list.length) {
        defaultValue = (this.getCommunity && this.getCommunity.length) ? this.getCommunity : [
          'OpenAtom', 'openeuler'
        ];
      }
      this.setCommunity(defaultValue);
      let path = '/'
      if (!whiteList.includes(sessionStorage.getItem('p'))) {
        path = sessionStorage.getItem('p') || '/'
      }
      this.$router.push(path)
    }
  },
  mounted () {
    this.linkUrl = location.origin + '/policy'
    this.setVersionShow(false)
    this.init()
  }
}
</script>

<style lang="less" scoped>
* {
  user-select: none;
}
.login-container {
  // background-image: url('../../assets/images/login/background-pattern-blue.jpg');
  // background-repeat: no-repeat;
  // background-size: cover;
  height: 100vh;
  width: 100%;
  display: flex;
  position: relative;
  background: linear-gradient(0deg, #061e50 0%, #02042a 100%);
  box-shadow: 0px 8px 4px 0px rgba(0, 5, 95, 0.4);
  overflow: hidden;
  .projectName {
    position: fixed;
    top: 40px;
    left: 40px;
    z-index: 10;
  }
  .bgIcon2 {
    position: fixed;
    right: 0;
    bottom: 0;
    img {
      width: 180px;
      height: auto;
    }
  }
  .login-main {
    height: auto;
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    z-index: 10;
    height: 100%;
    .img {
      width: calc(100% - 560px);
      text-align: center;
      height: 100%;
      img {
        width: auto;
        height: 100%;
      }
    }
  }
  .loginCenter {
    width: 380px;
    height: auto;
    border-radius: 13px;
    backdrop-filter: opacity(0.9);
    margin-top: auto;
    margin-bottom: auto;
    padding-top: 60px;
    padding-bottom: 50px;
    margin-right: 200px;
    background-image: url("../../assets/images/login/boxBorder.png");
    background-position: center;
    .image {
      height: 130px;
      background-image: url("../../assets/images/login/gitee.png");
      background-position: center;
      margin: 0px auto 40px;
      text-align: center;
      background-repeat: no-repeat;
      background-size: contain;
      img {
        cursor: pointer;
      }
    }
    .tips {
      font-size: 15px;
      color: #ffffff;
      margin-top: 20px;
      margin-bottom: 60px;
      opacity: 0.7;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      line-height: 24px;
      img {
        height: 16px;
        margin-right: 7px;
      }
    }
    .chose-login {
      display: flex;
      justify-content: center;
      align-items: center;
      > div {
        color: #fff;
        margin: 0 10px;
      }
      > p {
        height: 1px;
        width: 50px;
        background: #fff;
      }
    }
    .third-party {
      display: flex;
      justify-content: center;
      align-items: center;
      margin: 20px 0 50px;
      > div {
        margin: 0 26px;
        background: #ffffff2c;
        width: 48px;
        height: 48px;
        border-radius: 50%;
        display: flex;
        justify-content: center;
        align-items: center;
        cursor: pointer;
        &.border {
          border: 1px solid #4971ff;
        }
      }
      .openeuler-login:hover + .gitee-login {
        border: none !important;
      }
    }
    .checkbox {
      text-align: center;
      .el-checkbox {
        color: rgb(214, 208, 208);
        /deep/ .el-checkbox__label {
          color: #ffffff;
          font-size: 14px;
        }
        /deep/ .el-checkbox__input .el-checkbox__inner {
          height: 16px;
          width: 16px;
          &::after {
            top: 2px;
            left: 5px;
            width: 4px;
            height: 7px;
          }
        }
        .el-link {
          color: #b5c5ff;
          font-size: 14px;
          &:hover {
            color: #b5c5ff;
          }
        }
        &.is-checked {
          .txt {
            color: #ffffff;
          }
          .el-link {
            color: #b5c5ff;
          }
        }
      }
    }
    .loginText {
      text-align: center;
      .el-button {
        width: 230px;
        height: 56px;
        background-color: #4971ff;
        border: 1px solid #4971ff;
        border-radius: 8px;
        font-size: 20px;
        letter-spacing: 2px;
      }
    }
  }
}
</style>
