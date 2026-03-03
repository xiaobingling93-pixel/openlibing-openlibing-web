<script setup lang="ts">
import { computed, ref } from 'vue';

import Empty from '@/majun/src/components/Empty.vue';
import { Connection, Menu } from '@element-plus/icons-vue';

interface Microservice {
  name: string;
  key: string;
  url: string;
}

const BASE_URL = import.meta.env.VITE_APP_OPENLIBING_URL;

const microservices = ref<Microservice[]>([
  {
    name: 'openlibing-ai',
    key: 'openlibing-ai',
    url: `${BASE_URL}/gateway/openlibing-ai/manage/v3/swagger-ui/index.html`,
  },
  {
    name: 'openlibing-anti-poison',
    key: 'openlibing-anti-poison',
    url: `${BASE_URL}/gateway/openlibing-anti-poison/manage/v3/swagger-ui/index.html`,
  },
  {
    name: 'openlibing-cicd',
    key: 'openlibing-cicd',
    url: `${BASE_URL}/gateway/openlibing-cicd/manage/v3/swagger-ui/index.html`,
  },
  {
    name: 'openlibing-design-api-management',
    key: 'openlibing-design-api-management',
    url: `${BASE_URL}/gateway/openlibing-design-api-management/manage/v3/swagger-ui/index.html`,
  },
  {
    name: 'openlibing-codecheck',
    key: 'openlibing-codecheck',
    url: `${BASE_URL}/gateway/openlibing-codecheck/manage/v3/swagger-ui/index.html`,
  },
  {
    name: 'openlibing-framework',
    key: 'openlibing-framework',
    url: `${BASE_URL}/gateway/openlibing-framework/manage/v3/swagger-ui/index.html`,
  },
  {
    name: 'openlibing-gateway',
    key: 'gateway',
    url: `${BASE_URL}/gateway/manage/v3/swagger-ui/index.html`,
  },
  {
    name: 'openlibing-metric',
    key: 'openlibing-metric',
    url: `${BASE_URL}/gateway/openlibing-metric/metric/manage/v3/swagger-ui/index.html`,
  },
  {
    name: 'openlibing-ops',
    key: 'openlibing-ops',
    url: `${BASE_URL}/gateway/openlibing-ops/manage/v3/swagger-ui/index.html`,
  },
  {
    name: 'openlibing-platform-release',
    key: 'openlibing-platform-release',
    url: `${BASE_URL}/gateway/openlibing-platform-release/manage/v3/swagger-ui/index.html`,
  },
  {
    name: 'openlibing-sbom',
    key: 'openlibing-sbom',
    url: `${BASE_URL}/gateway/openlibing-sbom/manage/v3/swagger-ui/index.html`,
  },
  {
    name: 'openlibing-sca',
    key: 'openlibing-sca',
    url: `${BASE_URL}/gateway/openlibing-sca/manage/v3/swagger-ui/index.html`,
  },
  {
    name: 'openlibing-vulnerability',
    key: 'openlibing-vulnerability',
    url: `${BASE_URL}/gateway/openlibing-vulnerability/manage/v3/swagger-ui/index.html`,
  },
]);

const activeServiceIndex = ref('0');
const loading = ref(true);

const currentUrl = computed(() => {
  const index = Number.parseInt(activeServiceIndex.value);
  return microservices.value[index]?.url || '';
});

const handleSelect = (index: string) => {
  if (activeServiceIndex.value === index) return;
  loading.value = true;
  activeServiceIndex.value = index;
};

const onIframeLoad = () => {
  loading.value = false;
};

const onIframeError = () => {
  loading.value = false;
};
</script>

<template>
  <el-container class="swagger-layout">
    <el-header class="swagger-header">
      <div class="txt">swagger接口</div>
    </el-header>
    <el-container class="swagger-content">
      <el-aside class="service-aside">
        <div class="aside-header">
          <el-icon><Menu /></el-icon>
          <span>微服务列表</span>
        </div>
        <el-menu
          :default-active="activeServiceIndex"
          class="service-menu"
          @select="handleSelect"
        >
          <el-menu-item
            v-for="(service, index) in microservices"
            :key="service.key"
            :index="String(index)"
          >
            <el-icon><Connection /></el-icon>
            <template #title>{{ service.name }}</template>
          </el-menu-item>
        </el-menu>
      </el-aside>
      <el-main class="swagger-main">
        <div v-loading="loading" class="iframe-wrapper">
          <iframe
            v-if="currentUrl"
            :key="currentUrl"
            :src="currentUrl"
            frameborder="0"
            class="swagger-iframe"
            @load="onIframeLoad"
            @error="onIframeError"
          ></iframe>
          <Empty v-else />
        </div>
      </el-main>
    </el-container>
  </el-container>
</template>

<style lang="scss" scoped>
.swagger-layout {
  background-color: #fff;
  border-radius: 4px;
  padding: 16px 0;
  min-height: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;

  .swagger-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;
    padding: 0 20px 16px 20px;
    border-bottom: 1px solid #cfd5e3;
    .txt {
      font-size: 16px;
      color: #191a36;
      height: 36px;
      line-height: 36px;
    }
  }

  .swagger-content {
    margin: 0 20px;
    border: 1px solid #ebeef5;
    flex: 1;
    overflow: hidden;
  }

  .service-aside {
    width: 295px;
    border-right: 1px solid #ebeef5;
    background-color: #f5f7fa;
    display: flex;
    flex-direction: column;

    .aside-header {
      padding: 15px 20px;
      font-size: 14px;
      font-weight: bold;
      color: #606266;
      border-bottom: 1px solid #ebeef5;
      display: flex;
      align-items: center;
      gap: 8px;

      .el-icon {
        font-size: 16px;
      }
    }

    .service-menu {
      background-color: transparent;
      flex: 1;
      overflow-y: scroll;

      :deep(.el-menu-item) {
        height: 50px;
        line-height: 50px;
        padding: 10px 0px 10px 18px;

        &.is-active {
          background-color: #e6f7ff;
          color: #1890ff;
          border-right: 2px solid #1890ff;
        }

        &:hover {
          background-color: #eef1f6;
        }
      }
    }
  }

  .swagger-main {
    padding: 0;
    overflow: hidden;

    .iframe-wrapper {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      position: relative;

      .swagger-iframe {
        flex: 1;
        width: 100%;
        height: 100%;
        border: none;
      }
    }
  }
}
</style>
