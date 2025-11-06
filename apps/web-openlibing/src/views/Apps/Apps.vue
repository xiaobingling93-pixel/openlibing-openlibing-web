<template>
  <div class="apps">
    <div class="left-part">
      <div class="dir-change ow-flex-center" @click="openProjectBox">
        <div class="ow-flex-center">
          <span>
            {{ project.projectName || project.productName || '请选择项目' }}
          </span>
          <i
            style="font-size: 18px; padding-left: 4px; color: #999"
            class="icon icon-select-arrow"
          ></i>
        </div>
      </div>
      <div class="left-menu">
        <div
          v-for="(menu, index) in permissionMenuList"
          :key="index"
          class="menu-part"
        >
          <div
            v-if="!menu.children || !menu.children.length"
            class="menu-item"
            :class="{ active: getMenuStatus(menu) }"
            v-uem-record="{ operationModule: menu.label }"
            @click="handleMenuClick(menu)"
          >
            <img class="menu-img" :src="menu.imgUrl" alt="" />
            <div class="menu-name">{{ menu.label }}</div>
          </div>
          <el-popover
            v-else
            :offset="6"
            placement="right-start"
            :width="160"
            trigger="hover"
            :hide-after="0"
            popper-class="popper-menu"
          >
            <template #reference>
              <div
                v-if="canHandle(menu.auth)"
                class="menu-item"
                :class="{ active: getMenuStatus(menu) }"
              >
                <img class="menu-img" :src="menu.imgUrl" alt="" />
                <div class="menu-name">{{ menu.label }}</div>
                <el-icon><ArrowRight color="#333" /></el-icon>
              </div>
            </template>
            <div class="item-list">
              <div
                v-for="(subMenu, subIndex) in menu.children"
                :key="subIndex"
                class="subMenu-item"
              >
                <div
                  v-if="!subMenu.children || !subMenu.children.length"
                  class="menu-item"
                  :class="{ active: getMenuStatus(subMenu) }"
                  v-uem-record="{ operationModule: subMenu.label }"
                  @click="handleMenuClick(subMenu)"
                >
                  <img class="subMenu-img" :src="subMenu.imgUrl" alt="" />
                  <div class="menu-name">{{ subMenu.label }}</div>
                </div>
                <div v-else class="subMenu-box">
                  <div class="subMenu-name">{{ subMenu.label }}</div>
                  <div
                    v-for="(miniMenu, miniIndex) in subMenu.children"
                    :key="miniIndex"
                    class="menu-item"
                    :class="{ active: getMenuStatus(miniMenu) }"
                    v-uem-record="{ operationModule: miniMenu.label }"
                    @click="handleMenuClick(miniMenu)"
                  >
                    <img class="subMenu-img" :src="miniMenu.imgUrl" alt="" />
                    <div class="menu-name">{{ miniMenu.label }}</div>
                  </div>
                </div>
              </div>
            </div>
          </el-popover>
        </div>
      </div>
    </div>
    <div
      class="right-part"
      v-loading="routerLoading"
      element-loading-text="资源加载中"
      element-loading-custom-class="unscoped-apps-right-router-loading"
    >
      <div class="right-top-tags">
        <div
          v-for="tag in tagsList"
          class="tag"
          :key="tag.fullPath"
          :class="{
            active:
              tag.fullPath === activeMenu.fullPath ||
              tag.name === activeMenu.name,
          }"
          v-uem-record="{ operationModule: tag.label }"
          @click="handleMenuClick(tag)"
        >
          <span>{{ tag.label }}</span>
          <div class="tagImg" @click.stop.prevent="deleteTag(tag)"></div>
        </div>
        <el-dropdown
          placement="bottom"
          @command="handleCommand"
          :hide-on-click="true"
          :hide-timeout="100"
        >
          <div class="tag deleteAll">
            <img src="@/assets/images/home/deleteAll.png" alt="" />
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="deleteAll"
                >关闭所有页签</el-dropdown-item
              >
              <el-dropdown-item command="deleteOther"
                >关闭其他页签</el-dropdown-item
              >
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
      <div class="right-content" v-if="projectId">
        <RouterView v-slot="{ Component }">
          <keep-alive :max="10">
            <component
              v-if="!route?.meta?.noKeepAlive"
              :key="route.name"
              :is="Component"
            />
          </keep-alive>
          <component
            v-if="route.meta.noKeepAlive"
            :key="route.name"
            :is="Component"
          />
        </RouterView>
      </div>
    </div>
  </div>
  <el-dialog v-model="showProject" destroy-on-close title="项目" width="800px">
    <Project @closeVersion="closeDialog"></Project>
  </el-dialog>
</template>

<script setup lang="ts">
import { ArrowRight } from '@element-plus/icons-vue';
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute, useRouter, RouterView } from 'vue-router';
import Project from '@/views/Project/versionSpace.vue';
import { getProjectSelectMemory } from '@/api/api';
import { useAppStore } from '@/stores/app';
import { menuList, digitalOperationMenuList } from './menu.ts';
import { saveMenuLastMemory } from '@/utils/tools';
import { checkScaWithQuery } from '@/utils/common';

const THREE_GATING_NAME_PATH_MAP_OLD: Readonly<Map<string, string>> = new Map([
  ['版本级检查', '/apps/versionCheck'],
  ['门禁检查', '/apps/entryCheck'],
  ['开源合规', '/apps/communityList'],
]);
const THREE_GATING_NAME_PATH_MAP_NEW: Readonly<Map<string, string>> = new Map([
  ['版本级检查', '/apps/versionCheckNew'],
  ['门禁检查', '/apps/entryCheckNew'],
  ['开源合规', '/apps/sca'],
]);

const projectInfo = useAppStore();
const user = projectInfo.user;
const permissions = user?.permissions || [];

const routerLoading = ref(false);

/**
 * 根据权限列表过滤菜单项
 * @param {Array} menuItems - 原始菜单项数组
 * @param {Array} permissions - 权限列表
 * @returns {Array} - 过滤后的菜单项数组
 */
function filterMenuByPermissions(menuItems, permissions) {
  if (!Array.isArray(menuItems) || menuItems.length === 0) {
    return [];
  }

  return menuItems.reduce((acc, item) => {
    // 复制当前项，避免修改原数据
    const filteredItem = { ...item };

    // 处理当前项的auth属性
    if (item.auth && !permissions.includes(item.auth)) {
      return acc; // 无权限，跳过当前项
    }

    // 递归处理子项
    if (Array.isArray(item.children) && item.children.length > 0) {
      const filteredChildren = filterMenuByPermissions(
        item.children,
        permissions,
      );

      if (filteredChildren.length > 0) {
        // 子项有权限项，保留当前项并更新子项
        filteredItem.children = filteredChildren;
        acc.push(filteredItem);
      }
      // 子项无权限项，不保留当前项
    } else {
      // 无子项或子项为空，直接保留当前项
      acc.push(filteredItem);
    }

    return acc;
  }, []);
}

onMounted(() => {
  getDefaultProject();
});

const project = computed(() => {
  // eslint-disable-next-line vue/no-side-effects-in-computed-properties
  showProject.value = false;
  return projectInfo.projectInfo;
});

const projectId = computed(() => projectInfo.projectInfo?.projectId);

const tagsList = computed(() => {
  return projectInfo.tagList;
});

const router = useRouter();
const route = useRoute();
const activeMenu = computed(() => {
  return {
    fullPath: route.fullPath,
    name: route.name,
  };
});
const defaultTag = {
  name: 'entryCheck',
  label: '门禁检查',
  fullPath: '/apps/entryCheck',
};
const noMenuTags = ['noAppsPermission', 'transitionPrDetail'];

const currentMenuList = computed(() => {
  if (route.matched.find((i) => i.name === 'apps')) {
    return menuList;
  } else if (route.matched.find((i) => i.name === 'digitalOperation')) {
    return digitalOperationMenuList;
  } else {
    return [];
  }
});

const permissionMenuList = computed(() => {
  return filterMenuByPermissions(currentMenuList.value, permissions);
});

const projectSelectable = computed(() => {
  return route.name !== 'majun';
});

// 数字化作业 数字化运营 切换，如果菜单没点击是不会生成历史菜单列表，此方法修复此问题（虽重复push路由，没问题）
watch(
  () => route,
  () => {
    routeChange(route);
  },
  { immediate: true, deep: true },
);

// project切换时，根据project是否接入新门禁页面，替换相应的tag中的fullPath
watch(
  [projectId, () => projectInfo.newMenuProjectIdSet],
  ([nv, nvSet], [ov]) => {
    if (!nv || !nvSet || ov === nv) {
      return;
    }
    const ovNewMenu = ov ? projectInfo.newMenuProjectIdSet!.has(ov) : null;
    const nvNewMenu = projectInfo.newMenuProjectIdSet!.has(nv);
    if (ovNewMenu === nvNewMenu) {
      return;
    }
    const replaceTags = [] as (typeof defaultTag)[];
    tagsList.value.forEach((item) => {
      const oldMenuPath = THREE_GATING_NAME_PATH_MAP_OLD.get(item.label);
      if (!oldMenuPath) {
        return;
      }
      const pathParts = (item.fullPath?.split('?')[0] || '').split('/');
      const hasSlash = pathParts[0] === '';
      const tagPrefix = `${hasSlash ? '' : '/'}${pathParts.slice(0, hasSlash ? 3 : 2).join('/')}`;
      // 要切到新页面 -> 若当前是旧的页面要切成新的
      if (
        nvNewMenu &&
        tagPrefix === oldMenuPath &&
        !checkScaWithQuery(router.resolve(item.fullPath))
      ) {
        const newPath = THREE_GATING_NAME_PATH_MAP_NEW.get(item.label)!;
        replaceTags.push({ ...item, fullPath: newPath });
        if (
          item.fullPath === activeMenu.value.fullPath ||
          item.name === activeMenu.value.name
        ) {
          router.replace(newPath);
        }
      }
      // 要切到旧页面 -> 若当前是新的页面要切回旧的
      if (!nvNewMenu && tagPrefix !== oldMenuPath) {
        replaceTags.push({ ...item, fullPath: oldMenuPath });
        if (
          item.fullPath === activeMenu.value.fullPath ||
          item.name === activeMenu.value.name
        ) {
          router.replace(oldMenuPath);
        }
      }
    });
    if (replaceTags.length > 0) {
      projectInfo.replaceMenuTag(replaceTags);
    }
  },
  { immediate: true },
);

async function routeChange(route) {
  const tag = {
    name: route.name,
    fullPath: route.fullPath,
    label: route.query.tagName || route.meta.title,
  };
  if (route.name === 'integrationEfficiency') {
    tag.label = '持续集成效率';
  }
  if (route.name === 'versionCheck') {
    tag.label = '版本级检查';
  }
  await doRouteChange(tag);
}

async function doRouteChange(tag) {
  if (!tag.fullPath) {
    tag.fullPath = router.resolve({ name: tag.name }).fullPath;
  }
  const storageTag = tagsList.value.find(
    (item) => item.fullPath === tag.fullPath || item.label === tag.label,
  );
  const currentTag = {
    name: tag.name,
    label: tag.label,
    fullPath: tag.fullPath,
  };
  if (!storageTag && !noMenuTags.includes(tag.name)) {
    await projectInfo.addMenuTag(currentTag);
  }
  if (storageTag && storageTag.fullPath !== tag.fullPath) {
    await projectInfo.replaceMenuTag([currentTag]);
  }
  saveMenuLastMemory(tag.name);
}

function handleMenuClick(tag) {
  if (!tag.fullPath) {
    tag.fullPath = router.resolve({ name: tag.name }).fullPath;
  }
  routerLoading.value = true;
  router.push(tag.fullPath).finally(() => {
    routerLoading.value = false;
  });
}

async function deleteTag(tag) {
  if (tagsList.value?.length <= 1) return;
  const { fullPath, name } = activeMenu.value;
  const index = tagsList.value.findIndex(
    (item) => item.fullPath === tag.fullPath,
  );
  await projectInfo.deleteMenuTag(index);
  if (tag.fullPath === fullPath || tag.name === name) {
    const nextTag = tagsList.value[index] ? tagsList.value[index] : '';
    const preTag = tagsList.value[index - 1] ? tagsList.value[index - 1] : '';
    const targetTag = nextTag || preTag || defaultTag;
    await router.push(targetTag.fullPath);
    saveMenuLastMemory(targetTag.name);
  }
}

function handleCommand(command) {
  if (command === 'deleteAll') {
    deleteAllTags();
    return;
  }
  deleteOtherTags();
}

async function deleteAllTags() {
  await projectInfo.setTagList([]);
  await router.push({ name: defaultTag.name });
  saveMenuLastMemory(defaultTag.name);
}

async function deleteOtherTags() {
  const currentTag = {
    name: route.name,
    label: route.query.tagName || route.meta.title,
    fullPath: route.fullPath,
  };
  await projectInfo.setTagList([currentTag]);
  saveMenuLastMemory(currentTag.name);
}

function getMenuStatus(menu) {
  const { fullPath, name } = activeMenu.value;
  if (
    (menu.fullPath && menu.fullPath === fullPath) ||
    (menu.name && menu.name === name)
  ) {
    return true;
  }
  const subMenu = menu.children
    ? menu.children.find(
        (item) => item.fullPath === fullPath || item.name === name,
      )
    : null;
  if (subMenu) {
    return true;
  }
  let flag = false;
  menu.children &&
    menu.children.forEach((item) => {
      item.children &&
        item.children.forEach((subItem) => {
          if (subItem.fullPath === fullPath || subItem.name === name) {
            flag = true;
          }
        });
    });
  return flag;
}

const getDefaultProject = () => {
  getProjectSelectMemory(
    {
      params: {
        scene: 'project',
      },
    },
    { enabledErrorMsg: false },
  ).then((res) => {
    const haveProject = !!res?.data?.[0];

    if (haveProject) {
      projectInfo.setProjectInfo(res.data[0]);
    } else {
      openProjectBox();
    }
  });
};

const showProject = ref(false);
const openProjectBox = () => {
  if (!projectSelectable.value) {
    return;
  }
  showProject.value = true;
};
const closeDialog = () => {
  showProject.value = false;
};
</script>

<style lang="scss" scoped>
.apps {
  display: flex;
  height: 100%;

  .left-part {
    width: 200px;
    height: 100%;
    padding: 0 4px;
    .dir-change {
      height: 47px;
      border-bottom: 1px solid #f0f0f0;
      font-weight: bold;
      font-size: 14px;
      color: #666666;
      cursor: pointer;
      &:hover {
        background-color: #efefef;
      }
    }
    .left-menu {
      margin-top: 4px;
      .menu-item {
        height: 40px;
        display: flex;
        align-items: center;
        border-radius: 4px;
        padding: 10px;
        cursor: pointer;
        .menu-img {
          height: auto;
          width: 19px;
          margin-right: 13px;
        }
        .menu-name {
          font-size: 14px;
          color: #252b3a;
          width: 120px;
        }
        &:hover,
        &.active {
          background-color: #e9edfa;
        }
      }
    }
  }

  .right-part {
    width: calc(100% - 200px);
    background-color: #f1f3f6;
    overflow: auto;
    .right-top-tags {
      height: 32px;
      width: 100%;
      overflow: auto;
      background-color: #ffffff;
      margin-bottom: 2px;
      display: flex;
      align-items: center;
      padding: 0 5px;
      .tag {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 8px;
        height: 24px;
        min-width: 80px;
        background-color: #f0f0f0;
        border-radius: 2px;
        margin-right: 8px;
        cursor: pointer;
        span {
          color: #71757f;
          font-size: 12px;
          min-width: 45px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .tagImg {
          height: 12px;
          width: 12px;
          margin-left: 6px;
          background-image: url('@/assets/images/home/delete.png');
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
          &:hover {
            background-image: url('@/assets/images/home/deleteActive.png');
          }
        }
        &:hover {
          span {
            color: #252b3a;
          }
        }
        &.active {
          background-color: #e9edfa;
          span {
            color: #252b3a;
            font-weight: bold;
          }
        }
      }
      .deleteAll {
        min-width: initial;
        img {
          width: 14px;
          height: auto;
        }
        &:hover {
          background-color: #e9edfa;
        }
        &:focus-visible {
          outline: none;
        }
      }
    }
    .right-content {
      padding-left: 2px;
      background-color: transparent;
      height: calc(100% - 37px);
    }
  }
}
</style>

<style lang="less">
.el-popper.popper-menu {
  padding: 0;
  .menu-item {
    height: 40px;
    display: flex;
    align-items: center;
    border-radius: 4px;
    padding-left: 13px;
    cursor: pointer;
    .subMenu-img {
      height: auto;
      width: 15px;
      margin-right: 15px;
    }
    .menu-name {
      font-size: 14px;
      color: #252b3a;
      width: 120px;
    }
    &:hover,
    &.active {
      background-color: #e9edfa;
    }
  }
  .subMenu-name {
    color: #71757f;
    font-size: 12px;
    padding: 7px 0 5px 13px;
  }
}
.unscoped-apps-right-router-loading .el-loading-spinner {
  display: block;
}
</style>
