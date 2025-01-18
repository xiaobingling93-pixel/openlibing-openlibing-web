<template>
    <ul id="plugin-tree">
        <li v-for="item in treeList" :key="item" :style="!item.productlineName ? 'margin-left: 18px' : ''">
            <div class="parent-node">
                <div class="icon">
                  <img
                    v-if="item.children && !item.expand"
                    src="@/assets/images/management/treeUp.png"
                    alt=""
                    @click="toggleIcon(item)"
                  />
                  <img
                    v-else-if="item.children && item.expand"
                    src="@/assets/images/management/treeDown.png"
                    alt=""
                    @click="toggleIcon(item)"
                  />
                  <i v-else></i>
                </div>
                <span class="title" @click="toggle(item)">
                    <span>{{ item.label }}</span>
                </span>
            </div>
            <ProjectTree :tree-data="item.children" v-if="item.expand"></ProjectTree>
        </li>
    </ul>
</template>
<script lang="ts">
export default {
    name: "ProjectTree"
}
</script>

<script lang="ts" setup>
import { ref, watch } from 'vue';
import { getProjectSelect, addProjectSelectMemory } from '@/api/api';
import { useAppStore } from "@/stores/app";
const  projectInfo = useAppStore();

const props = defineProps(['treeData']);

const treeList = ref([]);
const formatList = ((value) => {
    let tempData = [];
    value.forEach(item => {
      const {
          productlineName,
          productName,
          projectName,
          productlineId,
          productId,
          projectId,
          childExist,
          productCount,
          projectTotal
        } = item
        tempData.push({
            ...item,
            label: productlineName || productName || projectName,
            id: productlineId || productId || projectId,
            children: (productCount > 0 || projectTotal > 0 || childExist === '1') ? [] : undefined,
            expand: false
        })
    })
    return tempData;
})
watch(() => props.treeData, (newValue) => {
    treeList.value = formatList(newValue);
}, { immediate: true });

const toggleIcon = (node => {
    node.expand = !node.expand;
    getChildNode(node);
})
const toggle = (node => {
    // 如果是产品线和产品，则获取子节点，如果是产品，则选中，全局设置，如果是项目层级，则选中，记忆选中版本及全局设置
    if (node.productlineName) {
      if(node.productCount > 0) {
        node.expand = !node.expand;
        getChildNode(node);
      }
    } else if(node.productName) {
      if(node.projectTotal > 0) {
        projectInfo.setProjectInfo(node);
      }
    } else {
        addProjectSelectMemory({
            data: {
                scene: 'project',
                projectId: node.projectId
            }
        }, { enabledErrorMsg: false })
        projectInfo.setProjectInfo(node);
    }
})

const getChildNode = (node => {
    let data = {};
    if (node.productlineName) {
        data = {
            productLineId: node.id
        }
    } else if (node.productName) {
        data = {
            productId: node.productId
        }
    } else {
        data = {
            projectId: node.projectId
        }
    }
    getProjectSelect({ data }).then(res => {
        node.children = res.data;
    })
})
</script>

<style scoped lang="less">
ul,
li {
    list-style: none;
}

#plugin-tree {
    padding: 0;
    li {
        position: relative;
        &::before {
            content: '';
            position: absolute;
            display: inline-block;
            left: 6px;
            top: 11px;
            width: 1px;
            height: calc(100% - 32px);
            z-index: 1;
            border-left: 1px dotted #e4e4e4;
        }
    }

    .parent-node {
        display: flex;
        align-items: center;
        margin-bottom: 15px;
        &::before {
            content: '';
            position: absolute;
            display: inline-block;
            width: 14px;
            height: 1px;
            left: -12px;
            top: 9px;
            border-bottom: 1px dotted #e4e4e4;
        }
      .title {
        margin-left: 8px;
        color: #333333;
        cursor: pointer;
        font-size: 14px;
        &:hover{
          color: #4971ff;
        }
      }
      .icon {
        z-index: 99;
        img{
          width: 20px;
          height: 20px;
          cursor: pointer;
        }
      }
    }
}
</style>