<template>
  <div>
    <el-drawer v-model="visible" title="关联成员角色" size="800px"
               direction="rtl" :close-on-click-modal="false">
      <el-descriptions column="1" :border="true">
        <el-descriptions-item>
          <template #label>
            <div>sig组名称</div>
          </template>
          <span>{{ sigInfo.fieldName }}</span>
        </el-descriptions-item>
        <el-descriptions-item>
          <template #label>
            <div>sig组url</div>
          </template>
          <span>{{ sigInfo.sigUrl }}</span>
        </el-descriptions-item>
      </el-descriptions>
      <div class="mt-10">
        <div>
          <span>成员检索：</span>
          <el-input v-model="treeFilter" class="ml-10" style="width: 300px" placeholder="请输入检索信息"/>
        </div>
        <div class="sig-tree">
          <el-tree ref="sigTreeRef"
                   style="height: 100%;"
                   class="mt-10"
                   :data="sigInfoTree"
                   :filter-node-method="filterNode">
            <template #default="{ node, data }">
              <div class="custom-tree-node">
                <span>{{ node.label }}</span>
                <div class="mr-20">
                  <el-button v-if="getEditPermission(node, data)"
                             type="success" link @click.stop="editNode(node, data)">修改</el-button>
                  <el-button v-if="getAddPermission(node, data)"
                             type="primary" link @click.stop="addNode(node, data)">新增</el-button>
                  <el-button v-if="getDeletePermission(node, data)"
                             type="danger" link @click.stop="deleteNode(node, data)">删除</el-button>
                </div>
              </div>

            </template>

          </el-tree>
        </div>
      </div>
      <template #footer>
        <div style="display: flex; justify-content: center">
          <el-button type="primary" @click="submit">保存</el-button>
          <el-button @click="closeDrawer">关闭</el-button>
        </div>
      </template>
    </el-drawer>
    <el-dialog v-model="editVisible" title="修改信息" :close-on-click-modal="false"
               width="600" >
    </el-dialog>
  </div>
</template>

<script setup>
import {queryCmcAllCommitter, queryCmcAllReviewerAxios, querySigAllInfo,} from '@/api/api';
import {onMounted, ref, toRefs, watch} from "vue";
import {ElMessageBox} from "element-plus";

const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  sigInfo: {
    type: Object
  },
  departmentData: {
    type: Object
  }
})

const { visible, sigInfo, departmentData } = toRefs(props)

const emits = defineEmits(['close']);
const approverList = ref([])
const reviewerList = ref([])
const sigAllInfo = ref()
const sigInfoTree = ref([])
const treeFilter = ref()
const sigTreeRef = ref()

const editVisible = ref(false)

watch(treeFilter, (val) => {
  sigTreeRef.value?.filter(val)
})

function filterNode(value, data) {
  if (!value) {
    return true
  }
  return data.label.includes(value)
}

function queryAllInfo() {
  querySigAllInfo(
      {
        params: {
          fieldId: sigInfo.value.fieldId
        }
      }
  ).then(res => {
    if (res.code === 200) {
      sigAllInfo.value = res.data
      getSigInfoTree()
    }
  })
}

function getSigInfoTree() {
  sigInfoTree.value = [
    {
      label: 'committers',
      type: 'committers',
      children: sigAllInfo.value.committerList.map(item => {
        return {
          ...item,
          label: item.gitcodeId + (item.userName ? `(${item.userName})` : ''),
          type: 'committer'
        }
      })
    },
    {
      label: 'reviewers',
      type: 'reviewers',
      children: sigAllInfo.value.reviewerList.map(item => {
        return {
          ...item,
          label: item.gitcodeId + (item.userName ? `(${item.userName})` : ''),
          type: 'reviewer'
        }
      })
    },
    {
      label: 'repositories',
      type: 'repositories',
      children: getRepositoriesTree(sigAllInfo.value.repositories)
    },
  ]
}

function getRepositoriesTree(data) {
  const repoMap = new Map();

  // 首先按repoList分组
  data.forEach(item => {
    const repoKey = item.repoList.join(',');
    if (!repoMap.has(repoKey)) {
      repoMap.set(repoKey, {
        type: 'repo',
        data: item.repoList,
        label: `repo: ${item.repoList.join(',')}`,
        children: []
      });
    }
    const repoNode = repoMap.get(repoKey);

    getCommitterAndReviewerTree(repoNode, item)

    // 处理branchList
    if (item.branchList && item.branchList.length > 0) {
      const branchNode = {
        type: 'branch_config',
        label: `branch_config`,
        children: []
      };

      // 检查是否已存在branchList节点
      const existingBranchNode = repoNode.children.find(child => child.type === 'branch_config');
      if (!existingBranchNode) {
        repoNode.children.push(branchNode);
      }
      const targetBranchNode = existingBranchNode || branchNode;

      if (!targetBranchNode.children.some(child => child.type === 'branch')) {
        targetBranchNode.children.push({
          label: `branch: ${item.branchList.join(',')}`,
          type: 'branch',
          data: item.branchList,
          children: []
        });
      }

      const targetSubBranchNode = targetBranchNode.children.find(child => child.type === 'branch')

      // 处理branchKeeperList（作为branchList的子节点）
      if (item.branchKeeperList && item.branchKeeperList.length > 0) {
        if (!targetSubBranchNode.children.some(child => child.type === 'branch_keeper')) {
          targetSubBranchNode.children.push({
            label: 'branch_keepers',
            type: 'branch_keepers',
            children: item.branchKeeperList.map(keeper => ({
              label: keeper.gitcodeId + (keeper.userName ? `(${keeper.userName})` : ''),
              type: 'branch_keeper',
              data: keeper
            }))
          });
        }
      }

      getCommitterAndReviewerTree(targetSubBranchNode, item)

      // 处理entryList（作为branchList的子节点）
      if (item.entryList && item.entryList.length > 0) {
        const entryNode = {
          type: 'entry_config',
          label: `entry_config`,
          children: []
        };

        // 检查是否已存在entry节点
        const existingEntryNode = targetSubBranchNode.children.find(child => child.type === 'entry_config');
        if (!existingEntryNode) {
          targetSubBranchNode.children.push(entryNode);
        }
        const targetEntryNode = existingEntryNode || entryNode;

        if (!targetEntryNode.children.some(child => child.type === 'path')) {
          targetEntryNode.children.push({
            label: `path: ${item.entryList.join(',')}`,
            type: 'path',
            children: []
          });
        }

        const targetSubEntryNode = targetEntryNode.children.find(child => child.type === 'path')

        getCommitterAndReviewerTree(targetSubEntryNode, item)
      }
    }

    // 处理entryList（作为repoList的直接子节点，当没有branchList时）
    if (item.entryList && item.entryList.length > 0 &&
        (!item.branchList || item.branchList.length === 0)) {
      const entryNode = {
        type: 'entry_config',
        label: `entry_config`,
        children: []
      };

      // 检查是否已存在entry节点
      const existingEntryNode = repoNode.children.find(child => child.type === 'entry_config');
      if (!existingEntryNode) {
        repoNode.children.push(entryNode);
      }
      const targetEntryNode = existingEntryNode || entryNode;
      if (!targetEntryNode.children.some(child => child.type === 'path')) {
        targetEntryNode.children.push({
          label: `path: ${item.entryList.join(',')}`,
          type: 'path',
          children: []
        });
      }
      const targetSubEntryNode = targetEntryNode.children.find(child => child.type === 'path')
      getCommitterAndReviewerTree(targetSubEntryNode, item)

    }
  });

  return Array.from(repoMap.values());
}

function getCommitterAndReviewerTree(targetNode, item) {
  // 处理committerList
  if (item.committerList && item.committerList.length > 0) {
    if (!targetNode?.children?.some(child => child.type === 'committers')) {
      targetNode.children.push({
        type: 'committers',
        label: `committers`,
        data: item.committerList,
        children: item.committerList.map(committer => ({
          label: committer.gitcodeId + (committer.userName ? `(${committer.userName})` : ''),
          type: 'committer',
          data: committer
        }))
      });
    }
  }

  // 处理reviewerList
  if (item.reviewerList && item.reviewerList.length > 0) {
    if (!targetNode.children.some(child => child.type === 'reviewers')) {
      targetNode.children.push({
        type: 'reviewers',
        label: `reviewers`,
        data: item.reviewerList,
        children: item.reviewerList.map(reviewer => ({
          label: reviewer.gitcodeId + (reviewer.userName ? `(${reviewer.userName})` : ''),
          type: 'reviewer',
          data: reviewer
        }))
      });
    }
  }
}

function getDeletePermission(node, data) {
  const deletePermission = [
    'committers',
    'reviewers',
    'branch_config',
    'entry_config',
    'committer',
    'reviewer',
    'branch_keeper',
    'branch_keepers',
    'repo',
    'branch',
    'path'
  ]
  return deletePermission.includes(data.type)
}

function getEditPermission(node, data) {
  const editPermission = ['repo', 'branch', 'path']
  return editPermission.includes(data.type)
}

function getAddPermission(node, data) {
  const addPermission = ['committers', 'reviewers', 'repositories', 'branch_config', 'branch_keepers', 'entry_config', 'repo', 'branch', 'path']
  return addPermission.includes(data.type)
}

function editNode(ndoe, data) {
  // TODO:修改data,data并同步修改label

}

function addNode(ndoe, data) {

}

function deleteNode(ndoe, data) {
  let message = ''
  if (!data?.children || data.children?.length === 0) {
    message = `确认删除${data.type}成员 ${data.gitcodeId}`
  } else {
    message = `确认删除该${data.type}层级，该层级下的所有${data.children[0].type}均会被删除`
  }
  ElMessageBox.close();
  ElMessageBox.alert(message, '通知', {
    confirmButtonText: '确认',
    callback: action => {
      console.log(data)
      console.log(ndoe)
    }
  });
}

// 查询approver列表
function queryCommitterAll() {
  queryCmcAllCommitter(
      {
        params: {
          cmcId: departmentData.value.cmcId,
          platform: departmentData.value.platform
        }
      }
  ).then(res => {
    if (res.code === 200) {
      approverList.value = res?.data?.list?.map(item => {
        return {
          ...item,
          key: item.committerId,
          label: item.userName + (item.name ? `（${item.name}）` : '')
        }
      })
    }
  })
}

// 查询reviewer列表
function queryReviewerAll() {
  queryCmcAllReviewerAxios(
      {
        params: {
          cmcId: departmentData.value.cmcId,
          platform: departmentData.value.platform
        }
      }
  ).then(res => {
    if (res.code === 200) {
      reviewerList.value = res?.data?.list?.map(item => {
        return {
          ...item,
          key: item.reviewerId,
          label: item.userName + (item.name ? `（${item.name}）` : '')
        }
      })
    }
  })
}

function closeDrawer() {
  emits('close')
}


onMounted(() => {
  queryAllInfo()
  queryCommitterAll()
  queryReviewerAll()
})

</script>

<style scoped lang="less">
.ml-10 {
  margin-left: 10px;
}
.mt-10 {
  margin-top: 10px;
}
.mr-20 {
  margin-right: 20px;
}
.item-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.sig-tree {
  max-height: 75vh;
  overflow: auto;
  .custom-tree-node {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
}
.field-transfer {
  text-align: center;
  :deep(.el-transfer-panel) {
    width: auto;
    max-width: 290px;
  }
}

</style>