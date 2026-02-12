<script setup lang="ts">
import { computed, ref } from 'vue';

import Empty from '@/majun/src/components/Empty.vue';
import { Connection, Menu } from '@element-plus/icons-vue';

interface Microservice {
  name: string;
  url: string;
}

const microservices = ref<Microservice[]>([
  {
    name: '核心服务 (Core)',
    url: 'https://element-plus.org/zh-CN/component/overview',
  },
  {
    name: '权限管理 (Auth)',
    url: 'https://element-plus.org/zh-CN',
  },
  {
    name: '镜像管理 (Mirror)',
    url: 'https://github.com/hyf0/vue-skills',
  },
  {
    name: '平台发布 (Release)',
    url: 'https://www.openlibing.com/',
  },
  {
    name: '投毒检测 (Poison)',
    url: '',
  },
  {
    name: '漏洞管理 (Vulnerability)',
    url: 'https://element-plus.org/zh-CN/component/overview',
  },
  {
    name: 'SBOM管理 (Sbom)',
    url: 'https://element-plus.org/zh-CN/component/overview',
  },
  {
    name: 'SCA扫描 (Sca)',
    url: 'https://element-plus.org/zh-CN/component/overview',
  },
  {
    name: 'SCA扫描 (Sca)',
    url: 'https://element-plus.org/zh-CN/component/overview',
  },
  {
    name: 'SCA扫描 (Sca)',
    url: 'https://element-plus.org/zh-CN/component/overview',
  },
  {
    name: 'SCA扫描 (Sca)',
    url: 'https://element-plus.org/zh-CN/component/overview',
  },
  {
    name: 'SCA扫描 (Sca)',
    url: 'https://element-plus.org/zh-CN/component/overview',
  },
  {
    name: 'SCA扫描 (Sca)',
    url: 'https://element-plus.org/zh-CN/component/overview',
  },
  {
    name: 'SCA扫描 (Sca)',
    url: 'https://element-plus.org/zh-CN/component/overview',
  },
  {
    name: 'SCA扫描 (Sca)',
    url: 'https://element-plus.org/zh-CN/component/overview',
  },
  {
    name: 'SCA扫描 (Sca)',
    url: 'https://element-plus.org/zh-CN/component/overview',
  },
  {
    name: 'SCA扫描 (Sca)',
    url: 'https://element-plus.org/zh-CN/component/overview',
  },
  {
    name: 'SCA扫描 (Sca)',
    url: 'https://element-plus.org/zh-CN/component/overview',
  },
  {
    name: 'SCA扫描 (Sca)',
    url: 'https://element-plus.org/zh-CN/component/overview',
  },
  {
    name: 'SCA扫描 (Sca)',
    url: 'https://element-plus.org/zh-CN/component/overview',
  },
  {
    name: 'SCA扫描 (Sca)',
    url: 'https://element-plus.org/zh-CN/component/overview',
  },
  {
    name: 'SCA扫描 (Sca)',
    url: 'https://element-plus.org/zh-CN/component/overview',
  },
  {
    name: 'SCA扫描 (Sca)',
    url: 'https://element-plus.org/zh-CN/component/overview',
  },
  {
    name: 'SCA扫描 (Sca)',
    url: 'https://element-plus.org/zh-CN/component/overview',
  },
  {
    name: 'SCA扫描 (Sca)',
    url: 'https://element-plus.org/zh-CN/component/overview',
  },
  {
    name: 'SCA扫描 (Sca)',
    url: 'https://element-plus.org/zh-CN/component/overview',
  },
]);

const activeServiceIndex = ref('0');
const loading = ref(false);

const currentUrl = computed(() => {
  const index = Number.parseInt(activeServiceIndex.value);
  return microservices.value[index]?.url || '';
});

const handleSelect = (index: string) => {
  if (activeServiceIndex.value === index) return;
  const previousService =
    microservices.value[Number.parseInt(activeServiceIndex.value)];
  const targetService = microservices.value[Number.parseInt(index)];
  loading.value = !!(
    targetService &&
    targetService.url &&
    previousService.url !== targetService.url
  );
  activeServiceIndex.value = index;
};

const onIframeLoad = () => {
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
            :key="service"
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
    width: 240px;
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
