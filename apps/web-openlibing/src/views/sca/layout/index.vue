<template>
  <div class="layout-nav-container">
    <el-row class="default-bg-color">
      <el-col :span="12">
        <div>
          <el-menu
            :default-active="activeIndex"
            class="el-menu-demo"
            mode="horizontal"
            @select="handleSelect"
          >
            <el-menu-item index="productScand">版本扫描</el-menu-item>
            <el-menu-item index="PRScand">PR扫描</el-menu-item>
          </el-menu>
        </div>
      </el-col>
      <el-col :span="12" class="left-btn-group">
        <template v-for="(btn, index) in tabsList">
          <el-badge
            v-if="btn.value === 'notification' && canHandle(btn.auth)"
            :key="btn.value"
            :value="badgeValue"
            :max="99"
            :hidden="badgeValue === 0"
            :offset="[0, 10]"
          >
            <el-button
              text
              class="has-icon"
              :class="{ active: activeIndex === btn.value }"
              @click="expandCommand(btn.value)"
            >
              <i v-if="btn.icon" class="iconfont" :class="btn.icon"></i>
              <img
                v-else
                :src="activeIndex === btn.value ? btn.checkedSrc : btn.src"
                class="icon-img"
              />
              {{ btn.label }}
            </el-button>
          </el-badge>
          <el-button
            v-else-if="canHandle(btn.auth)"
            :key="btn.value"
            text
            class="has-icon"
            :class="{ active: activeIndex === btn.value }"
            @click="expandCommand(btn.value)"
          >
            <i v-if="btn.icon" class="iconfont" :class="btn.icon"></i>
            <img
              v-else
              :src="activeIndex === btn.value ? btn.checkedSrc : btn.src"
              class="icon-img"
            />
            {{ btn.label }}
          </el-button>
        </template>
      </el-col>
    </el-row>
    <app-main />
    <el-dialog
      v-if="exportListVisible"
      class="dialog-common"
      v-model="exportListVisible"
      width="60%"
      title="导出记录查询"
    >
      <div class="dialog-content">
        <queryExportRecord />
      </div>
    </el-dialog>
  </div>
</template>

<script>
import AppMain from './AppMain.vue';
import queryExportRecord from '@/views/sca/queryExportRecord';
import dataTrendIndex from '@/assets/sca/dataTrendIndex.png';
import dataTrendIndexChecked from '@/assets/sca/dataTrendIndexChecked.png';
import export1 from '@/assets/sca/export1.png';
import exportChecked from '@/assets/sca/exportChecked.png';
import code from '@/assets/sca/code.png';
import codeChecked from '@/assets/sca/codeChecked.png';
import review from '@/assets/sca/review.png';
import reviewChecked from '@/assets/sca/reviewChecked.png';
import systemConfigAPI from '@/api/scaApi/systemConfigAPI';
import { useAppStore } from '@/stores/app';

const app = useAppStore();

const tabsList = [
  {
    auth: 'compliance_measure',
    label: '合规度量',
    value: 'complianceMeasure',
    src: dataTrendIndex,
    checkedSrc: dataTrendIndexChecked,
  },
  {
    auth: 'export_query',
    label: '导出查询',
    value: 'exportList',
    icon: 'icon-daochu',
  },
  {
    auth: 'commu_manager',
    label: '社区管理',
    value: 'managerConfiguration',
    icon: 'icon-yonghuxinxi',
  },
  {
    auth: 'audit',
    label: '审核信息',
    value: 'notification',
    icon: 'icon-shenhe',
  },
];

export default {
  name: 'LayoutNavContainer',
  components: {
    AppMain,
    queryExportRecord,
  },
  data() {
    return {
      exportListVisible: false,
      activeIndex: 'productScand',
      tabsList: tabsList,
    };
  },
  computed: {
    badgeValue() {
      const applyNum = Number(app.scaNoticeData.applyNum || 0);
      const reviewNum = Number(app.scaNoticeData.reviewNum || 0);
      return applyNum + reviewNum;
    },
  },
  watch: {
    $route: {
      immediate: true,
      handler: function () {
        const routeName = this.$route.name;
        if (routeName === 'PRComponentAnalysis') {
          this.activeIndex = 'PRScand';
        } else if (routeName === 'componentAnalysis') {
          this.activeIndex = 'productScand';
        } else {
          this.activeIndex = routeName || '';
        }
      },
    },
  },
  created() {
    this.getSystemConfigCallBack();
  },
  methods: {
    checkExportList() {
      this.exportListVisible = true;
    },
    expandCommand(val) {
      this.activeIndex = val;
      switch (val) {
        case 'exportList':
          this.checkExportList();
          break;
        case 'notification': {
          this.$router.push({ name: 'notification' });
          break;
        }
        case 'managerConfiguration':
          this.$router.push({ name: 'managerConfiguration' });
          break;
        case 'complianceMeasure':
          this.$router.push({ name: 'complianceMeasure' });
          break;
        default:
          break;
      }
    },
    handleSelect(key, keyPath) {
      this.activeIndex = key;
      const cName = this.$route.name;
      let tName = '';
      if (this.activeIndex === 'productScand') {
        tName = 'componentAnalysis';
      } else if (this.activeIndex === 'PRScand') {
        tName = 'PRComponentAnalysis';
      } else {
        tName = key;
      }
      if (tName !== cName) {
        this.$router.push({ name: tName });
      }
    },
    // 更新数据统计结果
    getSystemConfigCallBack() {
      systemConfigAPI
        .queryNotificateStatics({ data: { type: 'confirm' } })
        .then((res) => {
          app.setScaNoticeData(res.data || { applyNum: 0, reviewNum: 0 });
        });
    },
  },
  beforeCreate() {
    // 只在生产环境引入  注册漏洞视图UEM
    const env = import.meta.env.MODE;
    if (env === 'production') {
      window.hwa('trackPageView', 'P22029B36A75AD7', {
        appId: 'efd1d519912b4f16334e1d5f2b792884',
      });
    }
  },
};
</script>

<style lang="less">
.layout-nav-container {
  .el-badge__content {
    background-color: #fd1c00;
    border: 1px solid #ffffff;
    min-width: 20px;
    height: 20px;
    padding: 0 3px;
    &.is-fixed {
      top: -6px;
    }
  }
}
</style>

<style lang="less" scoped>
.layout-nav-container {
  min-height: 100%;
  overflow: auto;
  background-color: #f0f2f5;
  display: flex;
  flex-direction: column;

  // 第三方嵌套
  .default-bg-color {
    padding: 0 20px;
    display: flex;
    align-items: center;
    .el-menu {
      background-color: transparent;
      margin-bottom: 20px;
      justify-content: flex-end;
      height: 40px;
      margin-top: 12px;
      .el-menu-item {
        font-size: 16px;
        color: #71717a;
        background-color: transparent !important;
        border-color: #e4e7edff !important;

        &.is-active {
          color: #409eff !important;
          font-weight: bold;
          border-color: #409eff !important;
        }
      }
    }
    .el-menu--horizontal {
      border-bottom: none !important;
    }

    .left-btn-group {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      .has-icon {
        &:deep span {
          display: flex;
          align-items: center;
          .icon-img {
            width: 15px;
            height: 15px;
            margin-right: 8px;
          }
        }
        &.active {
          color: #5e7ce0;
        }
      }
    }
  }
}
</style>
