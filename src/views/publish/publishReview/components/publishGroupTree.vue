<template>
  <ul id="publish-review-tree">
    <li
      v-for="(item, index) in treeData"
      :key="index"
      :style="item.groupName !== '全部分组' ? 'margin-left: 18px' : ''"
    >
      <div
        class="parent-node"
        :class="{ active: item.id === currentGroup.id }"
        v-uem-record="!manageable ? { operationModule: item.groupName } : {}"
        @click="handleClick(item)"
      >
        <div class="flex-center">
          <div class="icon">
            <img
              v-if="item.child && item.child.length && !item.expand"
              src="@/assets/images/management/treeUp.png"
              @click.stop="toggleIcon(item)"
            />
            <img
              v-else-if="item.child && item.child.length && item.expand"
              src="@/assets/images/management/treeDown.png"
              @click.stop="toggleIcon(item)"
            />
            <div v-else class="empty-icon"></div>
          </div>
          <span
            class="title"
          >
            <i class="icon-file-close"></i>
            <div class="">
              <el-input
                v-if="item.canEdit"
                v-model="item.tmpGroupName"
              >
              </el-input>
              <span
                v-else
                class="ellipsis title-name"
                :title="item.groupName"
              >
                {{ item.groupName }}
              </span>
            </div>
          </span>
        </div>
        
        <div v-if="manageable" class="operate-icons">
          <template v-if="item.canEdit">
            <el-tooltip
              class="box-item"
              effect="dark"
              content="取消"
              placement="top"
            >
              <el-button
                text
                v-uem-record="{ operationModule: '取消新增/修改发布模板分组' }"
                @click="cancelNodeEdit(item)"
              >
                <i class="icon icon-forbid-2"></i>
              </el-button>
            </el-tooltip>
            <el-tooltip
              class="box-item"
              effect="dark"
              content="确定"
              placement="top"
            >
              <el-button
                text
                v-uem-record="{ operationModule: '新增/修改发布模板分组' }"
                @click="confirmNode(item)"
              >
                <i class="icon icon-right"></i>
              </el-button>
            </el-tooltip>
          </template>
          <template v-else>
            <el-tooltip
              class="box-item"
              effect="dark"
              :content="hasEditing ? '存在正在新建或者编辑的分组' : '新增'"
              placement="top"
            >
              <el-button
                text
                :disabled="hasEditing"
                v-uem-record="{ operationModule: hasEditing ? '新增发布模板分组' : '' }"
                @click="addNode(item)"
              >
                <i class="icon icon-add"></i>
              </el-button>
            </el-tooltip>
            <el-tooltip
              v-if="item.id"
              class="box-item"
              effect="dark"
              :content="hasEditing ? '存在正在新建或者编辑的分组' : '编辑'"
              placement="top"
            >
              <el-button
                text
                :disabled="hasEditing"
                v-uem-record="{ operationModule: hasEditing ? '编辑发布模板分组' : '' }"
                @click="editNode(item)"
              >
                <i class="icon iconfont icon-bianji1-copy"></i>
              </el-button>
            </el-tooltip>
            <el-tooltip
              v-if="item.id"
              class="box-item"
              effect="dark"
              content="更多操作"
              placement="top"
            >
              <el-dropdown
                placement="bottom"
                trigger="hover"
                popper-class="publishReviewTreeDropdown"
              >
                <i class="icon iconfont icon-disanfangjicheng"></i>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item>
                      <el-button
                        text
                        v-uem-record="{ operationModule: '上移发布模板分组' }"
                        :disabled="formatBtnDisabeld('up', index)"
                        @click="moveNode(item, 'up')"
                      >
                        上移
                      </el-button>
                    </el-dropdown-item>
                    <el-dropdown-item>
                      <el-button
                        text
                        v-uem-record="{ operationModule: '下移发布模板分组' }"
                        :disabled="formatBtnDisabeld('down', index)"
                        @click="moveNode(item, 'down')"
                      >
                        下移
                      </el-button>
                    </el-dropdown-item>
                    <el-dropdown-item>
                      <el-button
                        text
                        v-uem-record="{ operationModule: '删除发布模板分组' }"
                        :disabled="hasEditing"
                        @click="deleteNode(item)"
                      >
                        删除
                      </el-button>
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </el-tooltip>
          </template>
        </div>
      </div>
      <publishGroupTree
        v-if="item.expand"
        :tree-data="item.child"
        :currentGroup="currentGroup"
        :manageable="manageable"
        :hasEditing="hasEditing"
        @handleCheckedGroup="handleClick"
        @treeDataChange="handleTreeDataChange"
        @refresh="refresh"
      ></publishGroupTree>
    </li>
  </ul>
</template>

<script setup>
import { toRefs } from 'vue';
import { useAppStore } from '@/stores/app';
import publishGroupTree from './publishGroupTree';
import {
  addPublishTreeNode,
  updatePublishTreeNode,
  deletePublishTreeNode,
} from '@/api/api';
import { ElMessage } from 'element-plus';
const app = useAppStore();

const props = defineProps({
  treeData: {
    default: () => {
      return []
    }
  },
  currentGroup: {
    default: () => {
      return {}
    }
  },
  manageable: {
    default: false
  },
  hasEditing: {
    default: false
  }
});
const { treeData, currentGroup, manageable } = toRefs(props);
const emit = defineEmits(['handleCheckedGroup', 'treeDataChange', 'refresh']);

const toggleIcon = node => {
  node.expand = !node.expand;
};

const handleClick = data => {
  emit('handleCheckedGroup', data);
};

const addNode = (node) => {
  const tmp = {
    canEdit: true,
    tmpGroupName: '',
    groupName: '',
    parentId: node.id || 0,
    projectId: app.projectInfo?.projectId,
    id: `tmp_${node.id}`,
    type: 'add',
    sortOrder: node.child ? (node.child.length + 1) : 1
  };
  emit('treeDataChange', 'add', node, {
    expand: true
  }, tmp);
};

const editNode = node => {
  node.type = 'update';
  emit('treeDataChange', 'edit', node, {
    canEdit: true,
    tmpGroupName: node.groupName,
  });
};
const deleteNode = node => {
  deletePublishTreeNode(
    {
      params: {
        projectId: app.projectInfo?.projectId,
        id: node.id,
      },
    }
  ).then(res => {
    if(res.code === 200) {
      ElMessage({
        type: 'success',
        message: '删除成功',
      });
      refresh('delete');
    }
  })
};

const moveNode = (node, type) => {
  emit('treeDataChange', 'move', node, {
    moveType: type
  });
};

const cancelNodeEdit = node => {
  emit('treeDataChange', 'cancel', node, {
    canEdit: false,
    tmpGroupName: node.groupName,
  });
};

const confirmNode = node => {
  if(node.type === 'add') {
    confirmAddNode(node);
  } else {
    confirmUpdateNode(node);
  }
};

const confirmAddNode = (node) => {
  const { tmpGroupName, parentId, sortOrder } = node;
  addPublishTreeNode(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {
        groupName: tmpGroupName,
        parentId,
        sortOrder
      }
    }
  ).then(res => {
    if(res.code === 200) {
      ElMessage({
        type: 'success',
        message: '添加成功',
      });
      refresh('add', res.data);
    }
  })
};

const confirmUpdateNode = (node) => {
  const { id, tmpGroupName, parentId, sortOrder } = node;
  updatePublishTreeNode(
    {
      params: {
        projectId: app.projectInfo?.projectId,
      },
      data: {
        id,
        groupName: tmpGroupName,
        parentId,
        sortOrder
      }
    }
  ).then(res => {
    if(res.code === 200) {
      ElMessage({
        type: 'success',
        message: '修改成功',
      });
      refresh('update');
    }
  })
};

const handleTreeDataChange = (operation, node, data, addNode) => {
  emit('treeDataChange', operation, node, data, addNode);
};

const refresh = (type, id) => {
  emit('refresh', type, id);
};

const formatBtnDisabeld = (type, index) => {
  if(type === 'up') {
    return index === 0;
  } else {
    return index === treeData.value.length - 1;
  }
};

</script>

<style scoped lang="less">
ul,
li {
  list-style: none;
}

#publish-review-tree {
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
    padding: 3px 5px;
    border-radius: 2px;
    justify-content: space-between;
    cursor: pointer;

    &::before {
      content: '';
      position: absolute;
      display: inline-block;
      width: 14px;
      height: 1px;
      left: -12px;
      top: 15px;
      border-bottom: 1px dotted #e4e4e4;
    }
    .title {
      color: #333333;
      font-size: 14px;
      display: flex;
      align-items: center;
      width: 100%;

      .title-name {
        width: 80%;
      }

      .icon-file-close {
        background-image: url('../../../../assets/images/pipeline/devcloud.png');
        background-size: 512px 487px;
        display: inline-block;
        background-position: -175px -412px;
        width: 42px;
        height: 32px;
        transform: scale(0.6);
      }
    }
    .icon {
      z-index: 99;
      height: 20px;
      img {
        width: 20px;
        height: 20px;
        cursor: pointer;
      }

      .empty-icon {
        width: 20px;
        height: 20px;
      }
    }
    
    &.active,
    &:hover {
      background-color: #e9edfa;
      .title{
        color: #4971ff;
      }
      .operate-icons{
        display: flex;
      }
    }
  }
  .flex-center{
    display: flex;
    align-items: center;
  }
  .operate-icons{
    display: none;
    align-items: center;
    justify-content: flex-end;
    .el-button{
      margin: 0;
      padding: 0;
      &:hover{
        background-color: transparent;
      }
    }
    i.icon{
      font-size: 16px;
      display: inline-block;
      width: 40px;
      text-align: center;
      color: #333333;
      &.icon-right{
        font-size: 18px;
      }
    }
  }
}

.ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>

<style lang="less">
.publishReviewTreeDropdown.el-popper{
  padding: 5px 8px;
  .el-dropdown-menu__item{
    border-radius: 6px;
    padding: 2px 16px;
    .el-button{
      color: #333333;
      padding: 0;
      &.is-disabled{
        color: #b9b9b9;
      }
      &:hover{
        background-color: transparent;
      }
    }
  }
}
</style>