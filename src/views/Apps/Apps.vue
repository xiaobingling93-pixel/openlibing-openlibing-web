<template>
    <div class="apps">
        <div class="left-part">
            <div class="dir-change ow-flex-center">
                <div class="ow-flex-center" @click="openProjectBox">
                    <span>
                        {{ project.projectName || project.productName || '-' }}
                    </span>
                    <i style="font-size: 18px; padding-left: 4px; color: #999"
                       class="icon icon-select-arrow"></i>
                </div>
            </div>
            <div class="left-menu">
              <div
                v-for="(menu, index) in menuList"
                :key="index"
                class="menu-part"
              >
                <div
                  v-if="!menu.children || !menu.children.length"
                  class="menu-item"
                  :class="{ active: getMenuStatus(menu) }"
                  @click="handleMenuClick(menu)"
                >
                  <img class="menu-img" :src="menu.imgUrl" alt="">
                  <div class="menu-name">{{ menu.label }}</div>
                </div>
                <el-popover
                  v-else
                  placement="right-start"
                  :width="160"
                  trigger="hover"
                  :hide-after="0"
                  transition="aa"
                  popper-class="popper-menu"
                >
                  <template #reference>
                    <div class="menu-item" :class="{ active: getMenuStatus(menu) }">
                      <img class="menu-img" :src="menu.imgUrl" alt="">
                      <div class="menu-name">{{ menu.label }}</div>
                      <el-icon><ArrowRight color="#333"/></el-icon>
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
                        @click="handleMenuClick(subMenu)"
                      >
                        <img class="subMenu-img" :src="subMenu.imgUrl" alt="">
                        <div class="menu-name">{{ subMenu.label }}</div>
                      </div>
                      <div v-else class="subMenu-box">
                        <div class="subMenu-name">{{ subMenu.label }}</div>
                        <div
                          v-for="(miniMenu, miniIndex) in subMenu.children"
                          :key="miniIndex"
                          class="menu-item"
                          :class="{ active: getMenuStatus(miniMenu) }"
                          @click="handleMenuClick(miniMenu)"
                        >
                          <img class="subMenu-img" :src="miniMenu.imgUrl" alt="">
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
                :key="tag.name"
                :class="{ active: tag.name === defaultName }"
                @click="handleMenuClick(tag)"
              >
                <span>{{ tag.label }}</span>
                <div class="tagImg" @click.stop.prevent="deleteTag(tag)"></div>
              </div>
              <div @click="deleteAllTags" class="tag deleteAll">
                <img src="@/assets/images/home/deleteAll.png" alt="">
              </div>
            </div>
            <div class="right-content">
              <RouterView />
            </div>
        </div>
    </div>
    <el-dialog v-model="showProject" destroy-on-close title="项目" width="800px">
        <Project @closeVersion="closeDialog"></Project>
    </el-dialog>
</template>

<script setup lang="ts">
import {
  ArrowRight
} from '@element-plus/icons-vue';
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter, RouterView } from 'vue-router';
import Project from "@/views/Project/versionSpace.vue";

import { getProjectSelectMemory } from "@/api/api";

import { useAppStore } from "@/stores/app";
import { menuList } from "./menu.ts";
import { json } from 'stream/consumers';

const  projectInfo = useAppStore();
onMounted(() => {
    getDefaultProject();
    getTagsList();

})

const project = computed(() => {
    // eslint-disable-next-line vue/no-side-effects-in-computed-properties
    showProject.value = false;
    return projectInfo.projectInfo;
})

const menuData = ref('');
const router = useRouter();
const route = useRoute();
const defaultName = ref(route.name);
const isInitMenu = ref(true);
const tagsList = ref([]);
const defaultTag = { name: 'versionCheck', label: '版本级检查' };

function handleMenuClick(tag) {
    const index = tagsList.value.findIndex(item => item.name === tag.name);
    if(index < 0) {
      const currentTag = { name: tag.name, label: tag.label };
      tagsList.value.push(currentTag)
    }
    setTagsList();
    defaultName.value = tag.name;
    router.push({ name: tag.name });
}

function getTagsList() {
  const appTagsStr = sessionStorage.getItem('appTags');
  const appTags = appTagsStr ? JSON.parse(appTagsStr) : {};
  tagsList.value = appTags.tagsList || [];
  const currentRoute = tagsList.value.find(tag => tag.name === route.name);
  if(!currentRoute && route.name !== 'noAppsPermission') {
    tagsList.value.push({ name: route.name, label: route.meta.title })
  }
}

function setTagsList() {
  if(tagsList.value.length === 0) {
    tagsList.value = [defaultTag];
  }
  sessionStorage.setItem('appTags', JSON.stringify({
    tagsList: tagsList.value
  }))
}

function deleteTag(tag) {
  const index = tagsList.value.findIndex(item => item.name === tag.name);
  tagsList.value.splice(index, 1);
  if(tag.name === defaultName.value) {
    const nextTag = tagsList.value[index] ? tagsList.value[index].name : '';
    const preTag = tagsList.value[index - 1] ? tagsList.value[index - 1].name : '';
    const targetTagName = nextTag || preTag || defaultTag.name;
    defaultName.value = targetTagName;
    router.push({ name: targetTagName });
  }
  setTagsList();
}

function deleteAllTags() {
  tagsList.value = [];
  setTagsList();
  defaultName.value = defaultTag.name;
  router.push({ name: defaultTag.name });
}

function getMenuStatus(menu) {
  const activeName = defaultName.value
  if(menu.name && menu.name === activeName) {
    return true
  }
  const subMenu = menu.children ? menu.children.find(item => item.name === activeName) : null
  if(subMenu) {
    return true
  }
  let flag = false
  menu.children && menu.children.forEach(item => {
    item.children && item.children.forEach(subItem => {
      if(subItem.name === activeName) {
        flag = true
      }
    })
  })
  return flag

}

const getDefaultProject = (() => {
    getProjectSelectMemory({
        params: {
            scene: 'project'
        }
    }).then(res => {
        const haveProject = !!res?.data?.[0];

        if (haveProject) {
            projectInfo.setProjectInfo(res.data[0]);
        } else {
            router.replace({ name: 'guest' });
        }
    })
})

const showProject = ref(false);
const openProjectBox = (() => {
    showProject.value = true;
})
const closeDialog=(() => {
    showProject.value = false;
})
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
            border-bottom: 1px solid #F0F0F0;
            font-weight: bold;
            font-size: 14px;
            color: #666666;
            cursor: pointer;
            &:hover {
                background-color: #efefef;
            }
        }
        .left-menu{
          margin-top: 4px;
          .menu-item{
            height: 40px;
            display: flex;
            align-items: center;
            border-radius: 4px;
            padding: 10px;
            cursor: pointer;
            .menu-img{
              height: auto;
              width: 19px;
              margin-right: 13px;
            }
            .menu-name{
              font-size: 14px;
              color: #252B3A;
              width: 120px;
            }
            &:hover, &.active{
              background-color: #E9EDFA;
            }
          }
        }
    }

    .right-part {
        width: calc(100% - 200px);
        background-color: #F6F6F8;
        overflow: auto;
        .right-top-tags{
          height: 32px;
          background-color: #ffffff;
          margin-bottom: 2px;
          display: flex;
          align-items: center;
          padding: 0 5px;
          .tag{
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 8px;
            height: 24px;
            background-color: #F0F0F0;
            border-radius: 2px;
            margin-right: 8px;
            cursor: pointer;
            span{
              color: #71757F;
              font-size: 12px;
            }
            .tagImg{
              height: 12px;
              width: 12px;
              margin-left: 6px;
              background-image: url('@/assets/images/home/delete.png');
              background-size: cover;
              background-position: center;
              background-repeat: no-repeat;
              &:hover{
                background-image: url('@/assets/images/home/deleteActive.png');
              }
            }
            &:hover{
              span{
                color: #252B3A;
              }
            }
            &.active{
              background-color: #E9EDFA;
              span{
                color: #252B3A;
                font-weight: bold;
              }
            }
          }
          .deleteAll{
            img{
              width: 14px;
              height: auto;
            }
            &:hover{
              background-color: #E9EDFA;
            }
          }
        }
        .right-content{
          padding-left: 2px;
          background-color: transparent;
          height: calc(100% - 37px);
        }
    }
}

</style>

<style lang="less">
.el-popper.popper-menu{
  padding: 0;
  .menu-item{
    height: 40px;
    display: flex;
    align-items: center;
    border-radius: 4px;
    padding-left: 13px;
    cursor: pointer;
    .subMenu-img{
      height: auto;
      width: 15px;
      margin-right: 15px;
    }
    .menu-name{
      font-size: 14px;
      color: #252B3A;
      width: 120px;
    }
    &:hover, &.active{
      background-color: #E9EDFA;
    }
  }
  .subMenu-name{
    color: #71757F;
    font-size: 12px;
    padding: 7px 0 5px 13px;
  }
}
</style>
