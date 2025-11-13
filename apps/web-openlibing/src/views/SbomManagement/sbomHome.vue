<template>
  <div class="sbom-container">
    <div class="box-card">
      <el-tabs v-model="activeName" @tab-click="handleClick">
        <el-tab-pane label="软件成分查询" name="sbomList">
          <manageList v-if="activeName === 'sbomList'" />
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>

import { ref, watch } from "vue";
import { useAppStore } from "@/stores/app.js";
import { useRoute, useRouter } from "vue-router";
import manageList from './CompositionAnalysis/index.vue'

const app = useAppStore()
const route = useRoute()
const router = useRouter()
const activeName = ref('sbomList')

watch(
  () => app.projectInfo,
  async () => {
    if (app.projectInfo?.projectId) {
      getQueryActive();
    }
  },
  {
    immediate: true,
  },
);

/* -------------------- methods -------------------- */
function getQueryActive() {
  const queryActiveName = route.query.activeName;
  activeName.value = queryActiveName || 'sbomList';
}

function handleClick(tab) {
  const name = tab.paneName;
  router.replace({
    query: { ...route.query, activeName: name },
  });
}

</script>

<style scoped lang="less">
.sbom-container {
  height: 100%;
  overflow: auto;

  .box-card {
    height: 100%;
    padding: 20px;

    :deep(.el-tabs) {
      height: 100%;

      .el-tabs__header {
        background-color: #ffffff;
        border-radius: 4px;
        padding: 0 20px;
        margin-bottom: 20px;
      }

      .el-tabs__nav-wrap {
        .el-tabs__active-bar {
          margin-bottom: 1px;
        }

        .el-tabs__item {
          height: 60px;
          line-height: 60px;
          font-size: 16px;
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
          color: #191a35;

          &.is-active {
            color: #4971ff;
            font-weight: bold;
          }
        }

        &::after {
          height: 0;
        }
      }

      .el-tab-pane {
        height: 100%;
      }
    }
  }

}
</style>
