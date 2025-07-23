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
        <div v-for="(menu, index) in currentMenuList" :key="index" class="menu-part">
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
              <div v-if="canHandle(menu.auth)" class="menu-item" :class="{ active: getMenuStatus(menu) }">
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
    <div class="right-part">
      <div class="right-top-tags">
        <div
          v-for="tag in tagsList"
          class="tag"
          :key="tag.fullPath"
          :class="{ active: (tag.fullPath === activeMenu.fullPath || tag.name === activeMenu.name) }"
          v-uem-record="{ operationModule: tag.label }"
          @click="handleMenuClick(tag)"
        >
          <span>{{ tag.label }}</span>
          <div class="tagImg" @click.stop.prevent="deleteTag(tag)"></div>
        </div>
        <div @click="deleteAllTags" class="tag deleteAll">
          <img src="@/assets/images/home/deleteAll.png" alt="" />
        </div>
      </div>
      <div class="right-content">
        <RouterView v-slot="{ Component }">
          <keep-alive :max="10">
            <component v-if="!route?.meta?.noKeepAlive" :key="route.name" :is="Component"/>
          </keep-alive>
          <component v-if="route.meta.noKeepAlive" :key="route.name" :is="Component"/>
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

const projectInfo = useAppStore();
onMounted(() => {
  getDefaultProject();
});

const project = computed(() => {
  // eslint-disable-next-line vue/no-side-effects-in-computed-properties
  showProject.value = false;
  return projectInfo.projectInfo;
});

const tagsList = computed(() => {
  return projectInfo.tagList
})

const router = useRouter();
const route = useRoute();
const activeMenu = computed(() => {
  return {
    fullPath: route.fullPath,
    name: route.name
  };
});
const defaultTag = { name: 'versionCheck', label: '版本级检查', fullPath: '/apps/versionCheck' };
const noMenuTags = ['noAppsPermission', 'transitionPrDetail']

const currentMenuList = computed(() => {
  let menus = [];
  if (route.matched.find(i => i.name === 'apps')) {
    menus = menuList;
  } else if (route.matched.find(i => i.name === 'digitalOperation')) {
    menus = digitalOperationMenuList;
  } else {
    menus = [];
  }
  menus = filterMenuPermission(menus, projectInfo.user.permissions);
  return menus;
});

const filterMenuPermission = (menu, permissions) => {
  return menu.filter(item => {
    if (item.children) {
      item.children = filterMenuPermission(item.children, permissions);
      if (!item.children.length) {
        return false;
      }
    }
    if (item.auth) {
      return permissions.includes(item.auth);
    } else {
      return true;
    }
  })
};

const projectSelectable = computed(() => {
  return route.name !== 'majun';
})

// 数字化作业 数字化运营 切换，如果菜单没点击是不会生成历史菜单列表，此方法修复此问题（虽重复push路由，没问题）
watch(() => route, () => {
  routeChange(route)
}, { immediate: true, deep: true })

async function routeChange(route) {
  await projectInfo.initTagList()
  const tag = {
    name: route.name,
    fullPath: route.fullPath,
    label: route.query.tagName || route.meta.title,
  }
  if (route.name === 'integrationEfficiency') {
    tag.label = '持续集成效率'
  }
  if (route.name === 'versionCheck') {
    tag.label = '版本级检查'
  }
  await doRouteChange(tag)
}

async function doRouteChange(tag) {
  if (!tag.fullPath) {
    tag.fullPath = router.resolve({ name: tag.name }).fullPath
  }
  const storageTag = tagsList.value.find(item => item.fullPath === tag.fullPath || item.label === tag.label);
  const currentTag = { name: tag.name, label: tag.label, fullPath: tag.fullPath };
  if (!storageTag && !noMenuTags.includes(tag.name)) {
    await projectInfo.addMenuTag(currentTag)
  }
  if (storageTag && storageTag.fullPath !== tag.fullPath) {
    await projectInfo.replaceMenuTag(currentTag);
  }
  saveMenuLastMemory(tag.name);
}

function handleMenuClick(tag) {
  if (!tag.fullPath) {
    tag.fullPath = router.resolve({ name: tag.name }).fullPath
  }
  router.push(tag.fullPath)
}

async function deleteTag(tag) {
  if (tagsList.value?.length <= 1) return;
  const { fullPath, name } = activeMenu.value
  const index = tagsList.value.findIndex(item => item.fullPath === tag.fullPath);
  await projectInfo.deleteMenuTag(index)
  if (tag.fullPath === fullPath || tag.name === name) {
    const nextTag = tagsList.value[index] ? tagsList.value[index] : '';
    const preTag = tagsList.value[index - 1] ? tagsList.value[index - 1] : '';
    const targetTag = nextTag || preTag || defaultTag;
    await router.push(targetTag.fullPath)
    saveMenuLastMemory(targetTag.name);
  }
}

async function deleteAllTags() {
  await projectInfo.setTagList([])
  await router.push({ name: defaultTag.name })
  saveMenuLastMemory(defaultTag.name);
}

function getMenuStatus(menu) {
  const { fullPath, name } = activeMenu.value
  if ((menu.fullPath && menu.fullPath === fullPath) ||
    (menu.name && menu.name === name)) {
    return true;
  }
  const subMenu = menu.children ? menu.children.find(item => item.fullPath === fullPath || item.name === name) : null;
  if (subMenu) {
    return true;
  }
  let flag = false;
  menu.children &&
    menu.children.forEach(item => {
      item.children &&
        item.children.forEach(subItem => {
          if (subItem.fullPath === fullPath || subItem.name === name) {
            flag = true;
          }
        });
    });
  return flag;
}

const getDefaultProject = (() => {
    getProjectSelectMemory({
        params: {
            scene: 'project'
        }
    }, { enabledErrorMsg: false }).then(res => {
        const haveProject = !!res?.data?.[0];

        if (haveProject) {
            projectInfo.setProjectInfo(res.data[0]);
        }
    })
})

const showProject = ref(false);
const openProjectBox = () => {
  if(!projectSelectable.value) {
    return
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
    background-color: #f6f6f8;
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
</style>
