<template>
  <div class="layout-nav-container">
    <el-row :class="['default-bg-color', { isThirdPart: isThirdPart }]">
      <el-col v-if="!isThirdPart" :span="4">
        <div class="layout-name" @click="redirectPath()">
          <img src="@/sca/src/assets/system/logo.png" class="icon-img">
        </div>
      </el-col>
      <el-col :span="15">
        <div v-if="!isThirdPart" class="active-layout-content">
          <el-menu
            :default-active="activeIndex"
            class="el-menu-demo"
            mode="horizontal"
            background-color="transparent"
            @select="handleSelect"
          >
            <el-menu-item index="productScand">版本扫描</el-menu-item>
            <el-menu-item index="PRScand">PR扫描</el-menu-item>
            <el-menu-item index="queryExportRecord">导出查询</el-menu-item>
            <el-menu-item v-permissionRemoved="'system_config'" index="systemConfiguration">系统配置</el-menu-item>
          </el-menu>
        </div>
        <div v-if="isThirdPart" class="is-thirdpart">
          <el-tooltip class="item" effect="dark" content="返回合规看板" placement="bottom">
            <scaReturnIcon @click.native="returnMajun" />
          </el-tooltip>
          <el-menu
            :default-active="activeIndex"
            class="el-menu-demo third-part-menu"
            mode="horizontal"
            @select="handleSelect"
          >
            <el-menu-item index="productScand">版本扫描</el-menu-item>
            <el-menu-item index="PRScand">PR扫描</el-menu-item>
          </el-menu>
        </div>
      </el-col>
      <el-col v-if="isThirdPart" :span="9" class="left-btn-group">
        <template
          v-for="(btn, index) in tabsList"
        >
          <el-button
            v-if="hasPermission(btn.auth)"
            :key="index"
            type="text"
            :class="{ active: subActive === btn.value }"
            @click="expandCommand(btn.value)"
          >
            <img
              :src="subActive === btn.value ? btn.checkedSrc : btn.src"
              class="icon-img"
            >{{ btn.label }}
          </el-button>
        </template>
      </el-col>
      <el-col v-if="!isThirdPart" :span="6" class="user-info">
        <div
          class="right-item layout-icon-pos"
          :class="{ 'pos-badge-max': applyNum > 10 }"
          title="通知"
          @click="expandCommand('notification')"
        >
          <el-badge
            :hidden="Number(applyNum) === 0"
            :value="applyNum"
            :max="99"
            class="item"
          >
            <img src="@/sca/src/assets/system/message.png" alt="">
          </el-badge>
        </div>
        <div
          class="right-item layout-icon-pos"
          title="帮助文档"
          @click="expandCommand('helpSystem')"
        >
          <img src="@/sca/src/assets/system/question.png" alt="">
        </div>
        <div v-if="userImage" class="right-item get-user-image">
          <img :src="userImage">
        </div>
        <div v-else class="right-item get-user-image">
          <img src="@/sca/src/assets/system/default.png" alt="">
        </div>
        <div>
          <el-dropdown trigger="click" @command="expandCommand">
            <div class="user-name">
              <!-- <textTooltip :content="userContent" :width="userWidth" refName="userLabelTip"></textTooltip>   -->
              <span class="drop-list-name">{{ userContent }}</span>
              <i class="el-icon-arrow-down el-icon--right drop-list-icon" />
            </div>
            <template v-slot:dropdown>
<el-dropdown-menu >
              <el-dropdown-item
                v-if="!isThirdPart"
                command="layout"
              >退出</el-dropdown-item>
            </el-dropdown-menu>
</template>
          </el-dropdown>
        </div>
      </el-col>
    </el-row>
    <app-main />
    <el-dialog
      v-if="exportListVisible"
      class="sca-dialog"
      v-model:visible="exportListVisible"
      width="60%"
      min-width="1000px"
      title="导出记录查询"
    >
      <div class="dialog-content">
        <queryExportRecord />
      </div>
    </el-dialog>

  </div>
</template>

<script>
import store from '@/sca/src/store'
import Cookies from 'js-cookie'
import { AppMain } from '@/sca/src/layout/components'
import { mapGetters } from 'pinia'
import util from '@/sca/src/utils/UtilCompent'
import softWareCompent from '@/sca/src/api/softWareCompent'
import mixinReqs from '@/sca/src/minixs/mixinReqs'
import queryExportRecord from '@/sca/src/views/queryExportRecord'
const tabsList = [
  {
    auth: 'compliance_measure',
    label: '合规度量',
    value: 'complianceMeasure',
    src: require('@/sca/src/assets/dataTrendIndex.png'),
    checkedSrc: require('@/sca/src/assets/dataTrendIndexChecked.png')
  },
  {
    auth: 'export_query',
    label: '导出查询',
    value: 'exportList',
    src: require('@/sca/src/assets/export1.png'),
    checkedSrc: require('@/sca/src/assets/exportChecked.png')
  },
  {
    auth: 'commu_manager',
    label: '社区管理',
    value: 'manager',
    src: require('@/sca/src/assets/code.png'),
    checkedSrc: require('@/sca/src/assets/codeChecked.png')
  },
  {
    auth: 'system_config',
    label: '系统配置',
    value: 'system',
    src: require('@/sca/src/assets/configurations1.png'),
    checkedSrc: require('@/sca/src/assets/configurationsChecked.png')
  },
  {
    auth: 'audit',
    label: '审核信息',
    value: 'notification',
    src: require('@/sca/src/assets/review.png'),
    checkedSrc: require('@/sca/src/assets/reviewChecked.png')
  }
]
export default {
  name: 'LayoutNavContainer',
  components: {
    AppMain,
    queryExportRecord
  },
  mixins: [mixinReqs],
  data() {
    return {
      dialogTokenVisible: false,
      exportListVisible: false,
      userWidth: '45px',
      activeIndex: 'productScand',
      massBadgeNum: 30, // 待我审批的通知数量
      isThirdPart: false, // 判断是否被第三方工具嵌套使用
      subActive: '',
      tabsList: tabsList
    }
  },
  computed: {
    ...mapGetters(['token', 'userInfo', 'examineStatistics']),
    userContent() {
      return (this.userInfo && this.userInfo.userName) || ''
    },
    userImage() {
      return (this.userInfo && this.userInfo.avatarUrl) || ''
    },
    applyNum() {
      return Number(
        (this.examineStatistics && this.examineStatistics.reviewNum) || 0
      )
    }
  },
  watch: {
    $route: {
      deep: true,
      handler: function() {
        const routeName = this.$route.name
        if (routeName === 'PRComponentAnalysis') {
          this.activeIndex = 'PRScand'
        } else if (routeName === 'componentAnalysis') {
          this.activeIndex = 'productScand'
        } else {
          this.activeIndex = routeName || ''
        }
      }
    }
  },
  created() {
    // 判断是否是第三方嵌套
    if (!util.isEmptyValue(this.$route.query)) {
      this.isThirdPart = util.getQueryVariable('thirdParty') === '1'
    } else {
      const req = this.parseReq()
      if (req && req.thirdParty === '1') {
        this.isThirdPart = true
      }
    }
    this.$store.dispatch('user/setIsThirdPart', this.isThirdPart)

    // 如果是被第三方嵌套需要监听mouseover事件
    if (this.isThirdPart) {
      let myParent = window.top
      if (window.parent !== window.top) {
        myParent = window.parent
      }
      window.addEventListener('click', () => {
        const origin = util.isProductEnviromment()
        myParent.postMessage(true, origin)
      })
    }
  },
  methods: {
    updateRouterUrl(path) {
      if (path.indexOf('notification') > -1) {
        const req = this.parseReq()
        this.$router.push({ path: path, params: { req: req }})
      } else {
        this.$router.push({ path: path })
      }
    },

    // 跳转到导出查询列表中
    checkExportList() {
      this.exportListVisible = true
    },

    // 跳转到系统配置
    checkSystem() {
      this.$router.push({ path: '/systemConfiguration' })
    },

    // 重定向路由地址
    redirectPath() {
      this.activeIndex = 'productScand'
      this.$router.push({ path: '/componentAnalysis' })
    },
    async logout() {
      try {
        await softWareCompent.logout()
      } catch (err) {
        throw new Error(err)
      } finally {
        Cookies.set('authentication', null)
        store.dispatch('user/setToken', null)
        location.reload()
      }
    },
    expandCommand(val) {
      if (val !== 'apiToken' && (val !== 'exportList')) {
        this.activeIndex = ''
      }
      this.subActive = val
      switch (val) {
        case 'apiToken':
          this.dialogTokenVisible = true
          break
        case 'exportList':
          this.checkExportList()
          break
        case 'system':
          this.checkSystem()
          break
        case 'notification':
        case 'helpSystem': {
          const route =
            val === 'notification' ? '/notification' : '/helpSystem'
          this.updateRouterUrl(route)
          break
        }
        case 'layout':
          this.logout()
          break
        case 'manager':
          this.$router.push({ name: 'managerConfiguration' })
          break
        case 'complianceMeasure':
          this.$router.push({ name: 'complianceMeasure' })
          break
        default:
          break
      }
    },
    handleClose() {
      this.dialogTokenVisible = false
    },
    handleSelect(key, keyPath) {
      this.activeIndex = key
      const cName = this.$route.name
      this.subActive = ''
      let tName = ''
      if (this.activeIndex === 'productScand') {
        tName = 'componentAnalysis'
      } else if (this.activeIndex === 'PRScand') {
        tName = 'PRcomponentAnalysis'
      } else {
        tName = key
      }
      if (tName !== cName) {
        this.$router.push({ path: '/' + tName })
      }
    },
    returnMajun() {
      const origin = util.isProductEnviromment()
      window.top.location.href = `${origin}/licenseboard`
    }
  }
}
</script>
<style lang="scss">
.api-token-popover {
  .token-icon {
    display: inline-block;
    padding-left: 10px;
    cursor: pointer;
    color: #1b8adb;
  }
}
.layout-nav-container {
  .el-badge__content{
    background-color: #FD1C00;
    border: 1px solid #FFFFFF;
    min-width: 20px;
    height: 20px;
    padding: 0 3px;
    &.is-fixed{
      top: -6px;
    }
  }
  .is-thirdpart{
    display: flex;
    align-items: center;
    .el-menu--horizontal{
      border-bottom: none !important;
    }
  }
}

</style>
<style lang="scss" scoped>
.layout-nav-container {
  height: 100%;
  overflow: auto;
  background-color: #f0f2f5;
  display: flex;
  flex-direction: column;
  .default-bg-color:not(.isThirdPart) {
    background-color: #191A35;
    height: 73px;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    padding: 0 28px;
    .el-menu--horizontal > .el-menu-item {
      height: 73px;
      line-height: 73px;
      padding: 0;
      text-align: center;
      margin-right: 80px;
      font-weight: bold;
      color: #ffffff;
      font-size: 16px;
      background-color: transparent !important;
      border-bottom: none !important;
      &:hover {
        color: #819DFF;
        // background-color: transparent !important;
      }
      &.is-active{
        color: #819DFF;
      }
    }
    .active-layout-content {
      .el-menu.el-menu--horizontal{
        border-bottom: none;
      }
    }
    .user-info{
      display: flex;
      align-items: center;
      justify-content: flex-end;
      .right-item {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 36px;
        width: 36px;
        font-size: 14px;
        color: #fff;
        margin-left: 20px;
        white-space: nowrap;
        cursor: pointer;
        &.layout-icon-pos{
          background-color: rgba(236, 239, 249, 0.1);
          border-radius: 8px;
        }
        &.get-user-image {
          margin-left: 60px;
          cursor: default;
          img{
            height: 36px;
            border-radius: 50%;
          }
        }
       }
    }
    .user-name{
      color: #fff;
      margin-left: 10px;
      cursor: pointer;
    }
  }

  // 第三方嵌套
  .default-bg-color.isThirdPart {
    margin: 20px 20px 20px;
    background: #fff;
    border-radius: 12px;
    padding: 0 20px;
    .left-btn-group {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      height: 100%;
      .el-button--text {
        color: #333662;
        font-size: 14px;
        margin-left: 20px;
        padding-left: 5px;
        padding-right: 5px;
        &:deep  span {
          display: flex;
          align-items: center;
          .icon-img {
            width: 15px;
            height: 15px;
            margin-right: 8px;
          }
        }
        &.active {
          color: #4971ff;
        }
      }
    }
  }
  .isThirdPart {
    border-radius: 12px;
    line-height: 54px;
    .el-menu {
      .el-menu--horizontal{
        border-bottom: none;
      }
      .el-menu-item {
        height: 54px;
        line-height: 54px;
        font-size: 16px;
        color: #191a35;
        margin-right: 60px;
        &.is-active {
          color: #4971ff;
          font-weight: bold;
        }
      }
    }
  }
  .sca-dialog {
    .dialog-content{
    height: 570px;
    margin: -20px;
    }
  }
}
</style>
