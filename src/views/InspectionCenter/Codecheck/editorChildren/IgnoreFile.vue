<template>
  <div class="ignore-file">
    <div class="ignore-file-header">
      <div class="title">{{ $t('ruleConfigure.IgnoringFileDetails') }}</div>
    </div>
    <div class="file-tree">
      <el-tree ref="lazyTree"
               :props="{label: 'file_name',isLeaf: 'is_leaf'}" :load="loadNode" 
               :default-checked-keys="defaultChecked" node-key="file_path" 
               lazy show-checkbox @check="handleCheckChange">
        <template #default="{ data }">
          <div class="leafNode">
            <img v-if="data.is_leaf" :src="defaultTxtImg" class="txtImg" alt=""/>
            <img v-else :src="defaultFileImg" class="fileImg" alt=""/>
            <span class="nodeLabel">{{ data.file_name }}</span>
          </div>
        </template>
      </el-tree>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
// import { getIgnoreFiles, updateIgnoreFiles } from '@/api/Inspection'
import defaultTxtImg from '@/assets/images/management/file.png'
import defaultFileImg from '@/assets/images/management/resetFolder.svg'

const route = useRoute()

const defaultChecked = ref([])
const defaultHalf = ref([])
const lazyTree = ref()

const taskParams = ref({ ...route.params, ...route.query })

async function loadNode (node, resolve) {
  const { result } = await getIgnoreFiles({
    taskId: taskParams.value.codecheckTaskId,
    currentPath: node.data ? node.data.file_path : ''
  })
  result.info.forEach(item => {
    if (item.checkbox_status === 'half') defaultHalf.value.push(item.file_path)
    if (item.checkbox_status === 'all') defaultChecked.value.push(item.file_path)
  })
  resolve(result.info.map(item => ({ ...item })))
  defaultHalf.value.forEach(key => {
    nextTick(() => setHalfCheckedNodes(key))
  })
}

function setHalfCheckedNodes (key) {
  const node = lazyTree.value?.getNode(key)
  if (node) node.indeterminate = true
}

function handleCheckChange (data) {
  const checked = lazyTree.value?.getNode(data.file_path)?.checked
  updateIgnoreFiles({
    ignore_path_settings: [{
      ...data,
      checkbox_status: checked ? 'all' : 'unchecked'
    }]
  }, taskParams.value.codecheckTaskId)
}
</script>

<style lang="less" scoped>
.ignore-file {
  .ignore-file-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 60px;
    padding: 0 27px;
    border-bottom: 1px solid #cfd5e3;
    .title {
      font-size: 16px;
      font-weight: bold;
    }
  }
  .file-tree {
    .el-tree {
      margin: 20px 30px 0;
    }
  }
}
</style>
<style lang="less">
.ignore-file {
  .el-tree {
    .el-tree-node {
      .el-tree-node__content {
        height: 40px;
        line-height: 40px;
        .el-checkbox {
          margin-right: 10px;
          margin-left: 4px;
          .el-checkbox__inner {
            width: 16px;
            height: 16px;
          }
        }
        .leafNode {
          display: flex;
          align-items: center;
          img {
            margin-right: 8px;
            &.fileImg {
              height: 14px;
            }
            &.txtImg {
              height: 22px;
            }
          }
          span.nodeLabel {
            font-size: 16px;
            margin-left: 5px;
          }
        }
      }
      .el-tree-node__expand-icon.el-icon-caret-right {
        &:before {
          content: '';
          width: 16px;
        }
      }
      .el-tree-node__expand-icon.el-icon-caret-right:not(.is-leaf) {
        transform: rotate(0deg);
        &:before {
          display: inline-block;
          content: '+';
          width: 16px;
          height: 16px;
          background: #ffffff;
          border: 1px solid #5d6683;
          border-radius: 2px;
          text-align: center;
          font-size: 14px;
        }
        &.expanded:before {
          content: '-';
        }
        &.is-leaf:before {
          background: none;
        }
      }
    }
  }
}
</style>
