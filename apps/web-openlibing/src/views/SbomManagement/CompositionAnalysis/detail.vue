<template>
  <div class="sbomPackageDetail-container">
    <div class="sbomPackageDetail-main">
      <div class="header-content">
        <div class="breadcrumb">
          SBOM
          <span class="db-slash">/</span>
          <span class="db-current">软件包详情</span>
        </div>
        <div class="header">
          <div class="bk-arrow" @click="goback">
            <el-icon size="20">
              <Back />
            </el-icon>
          </div>
          <div class="title">
            制品信息 | {{ routeQuery.productName }}
          </div>
        </div>
      </div>
      <el-tabs v-model="activeName" @tab-click="handleClick">
        <el-tab-pane label="SBOM 元数据" name="sbomData">
          <sbom-data v-if="activeName === 'sbomData'" class="tab-content"
                     :sbomData="packageDetails" :vulnerabilityData="vulnerabilityData" />
        </el-tab-pane>
        <el-tab-pane label="CVE" name="cve">
          <sbom-vulnerability-table
            v-if="activeName === 'cve'"
            class="tab-content cve"
            :packageId="routeQuery.packageId"
            :productName="routeQuery.productName"
          />
        </el-tab-pane>
        <el-tab-pane label="软件包依赖" name="package">
          <package-dependency v-if="activeName === 'package'" class="tab-content" />
        </el-tab-pane>
        <el-tab-pane label="上游社区&Patch" name="upstreamAndPatch">
          <upstream-and-patch-info v-if="activeName === 'upstreamAndPatch'" class="tab-content" />
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import {ref, watch} from 'vue'
import { useRoute, useRouter } from 'vue-router'
import sbomData from './component/sbomData.vue'
import SbomVulnerabilityTable from '../components/SbomVulnerabilityTable.vue'
import packageDependency from './component/packageDependency.vue'
import upstreamAndPatchInfo from './component/upstreamAndPatchInfo.vue'
import {queryPackageStatistics, querySbomPackageByPackage} from "@/api/sbom/api";
import { useAppStore } from "@/stores/app.js";

const route = useRoute()
const router = useRouter()
const app = useAppStore()

const activeName = ref('sbomData')
const routeQuery = ref({
  packageId: '',
  productName: ''
})
const packageDetails = ref({})
const vulnerabilityData = ref({})

function getQueryActive() {
  routeQuery.value = { ...route.query }
  const queryActiveName = route.query.activeName;
  activeName.value = queryActiveName || 'sbomData';
  if (activeName.value === 'sbomData') {
    queryPackageDetails()
    queryPackageVuls()
  }
}

function handleClick(tab) {
  const name = tab.paneName;
  router.replace({
    query: { ...route.query, activeName: name },
  });
}

async function queryPackageDetails() {
  if (!routeQuery.value.packageId) {
    return
  }
  await querySbomPackageByPackage({
    params: {
      packageId: routeQuery.value.packageId
    }
  }).then(res => {
    if (res.code === 200) {
      packageDetails.value = res?.data || {}
    } else {
      packageDetails.value = {}
    }
  })

}

async function queryPackageVuls() {
  if (!routeQuery.value.packageId) {
    return
  }
  await queryPackageStatistics({
    params: {
      packageId: routeQuery.value.packageId
    }
  }).then(res => {
    if (res.code === 200) {
      vulnerabilityData.value = res?.data || {}
    } else {
      vulnerabilityData.value = {}
    }
  })
}

const goback = () => {
  router.push({
    name: 'sbomManage',
  })
};

watch(
  () => app.projectInfo,
  async () => {
    if (app.projectInfo?.projectId) {
      await getQueryActive()
    }
  },
  {
    immediate: true,
  },
);
</script>

<style lang="less" scoped>
.sbomPackageDetail-container {
  height: 100%;
  overflow: auto;

  .sbomPackageDetail-main {
    height: 100%;
    .header-content{
      background-color: #ffffff;
      padding-bottom: 12px;
      .breadcrumb {
        padding: 10px 20px;
        color: #777777;
        font-size: 14px;
        line-height: 20px;
        .db-slash {
          padding: 0 6px;
        }
        .db-current {
          color: #191919;
        }
      }

      .header {
        padding: 4px 20px;
        font-weight: 500;
        color: #000000;
        display: flex;
        align-items: flex-start;

        .bk-arrow {
          margin-right: 12px;
          cursor: pointer;
          overflow: hidden;
          color: #666;
          &:hover{
            color: #4971ff;
          }
        }

        .title {
          font-size: 16px;
        }
      }
    }
    :deep(.el-tabs) {
      height: 100%;

      .el-tabs__header {
        margin-bottom: 16px;
        background-color: #fff;
      }

      .el-tabs__nav-wrap {
        .el-tabs__active-bar {
          margin-bottom: 1px;
          height: 0;
        }

        .el-tabs__item {
          height: 36px;
          line-height: 36px;
          font-size: 14px;
          font-family:
            PingFang SC,
            Helvetica Neue,
            helvetica,
            arial,
            Hiragino Sans GB,
            Heiti SC,
            Microsoft YaHei,
            WenQuanYi Micro Hei,
            sans-serif;
          color: #71717A;
          padding: 0 20px;

          &.is-active {
            color: #191a35;
            background-color: #f1f3f6;
          }
        }

        &::after {
          height: 0;
        }
      }

      .el-tab-pane {
        height: 100%;
      }
      .el-tabs__content{
        height: 100%;
        padding: 0 20px;
      }

      .tab-content {
        background-color: #fff;
        border-radius: 4px;
        height: 100%;
        &.cve{
          padding: 20px;
        }
      }
    }
  }

}
</style>
