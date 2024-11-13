<template>
    <ul id="plugin-tree">
        <li v-for="item in treeList" :key="item" :style="!item.productlineName ? 'margin-left: 18px' : ''">
            <div class="parent-node">
                <!-- 图标 -->
                <el-icon class="icon icon-up" v-if="item.children && !item.expand" @click="toggleIcon(item)">
                    <Plus />
                </el-icon>
                <el-icon class="icon icon-down" v-else-if="item.children && item.expand" @click="toggleIcon(item)">
                    <Minus />
                </el-icon>
                <i class="icon" v-else></i>
                <span class="title cursor" @click="toggle(item)">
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
import {
    Plus,
    Minus
} from '@element-plus/icons-vue';
import { getProjectSelect, addProjectSelectMemory } from '@/api/api';
import { useAppStore } from "@/stores/app";
const  projectInfo = useAppStore();

const props = defineProps(['treeData']);

const treeList = ref([]);
const formatList = ((value) => {
    let tempData = [];
    value.forEach(item => {
        tempData.push({
            ...item,
            label: item.productlineName || item.productName || item.projectName,
            id: item.productlineId || item.productId || item.projectId,
            children: item.childExist == '0' ? undefined : [],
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
        node.expand = !node.expand;
        getChildNode(node);
    } else if( node.productName ) {
        projectInfo.setProjectInfo(node);
    } else {
        addProjectSelectMemory({
            data: {
                scene: 'project',
                projectId: node.projectId
            }
        })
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
        console.log(res);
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

    // margin: 0;
    li {
        line-height: 18px;
        font-size: 12px;
        position: relative;
        width: fit-content;
        min-width: -webkit-fill-available;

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
        height: 32px;
        display: flex;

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
    }

    .cursor {
        cursor: pointer;
    }

    .title {
        margin: 0 8px;
        color: #4e5865;
        height: 26px;
        // display: flex;
        // overflow: hidden;
        // text-overflow: ellipsis;

    }

    .icon {
        // border: 1px solid #e4e4e4;
        line-height: 26px;
        font-size: 14px;
        margin-top: 3px;
    }

    .icon-up {
        border: 1px solid #e4e4e4;
    }

    .icon-down {
        border: 1px solid #0077ff;
        color: #0077ff;
    }
}
</style>