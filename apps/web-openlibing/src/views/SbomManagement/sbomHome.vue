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

<style lang="less">
.sbom-container {
  height: 100%;
  overflow: auto;

  .box-card {
    height: 100%;
    padding: 20px;

    .el-tabs {
      height: 100%;

      .el-tabs__header {
        width: 100%;
        height: 40px;
        margin-bottom: 12px;
        margin-bottom: 10px;
        .el-tabs__nav-scroll{
          display: flex;
          align-items: center;
          justify-content: center;

        }
      }

      .el-tabs__nav-wrap {
        .el-tabs__active-bar {
          margin-bottom: 1px;
          background-color: #409eff;
        }

        .el-tabs__item {
          line-height: 40px;
          font-size: 16px;
          cursor: pointer;
          min-width: 55px;
          text-align: center;
          color: #71717a;
          background-color: transparent;

          &.is-active {
            color: #409eff;
            font-weight: bold;
            border-color: #409eff;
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
