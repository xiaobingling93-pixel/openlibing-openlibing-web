<template>
  <div>
    <el-drawer
      v-model="visible"
      title="关联成员角色"
      size="900px"
      direction="rtl"
      :close-on-click-modal="false"
      @close="closeDrawer(false)"
    >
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
          <span>信息检索：</span>
          <el-input
            v-model="treeFilter"
            class="ml-10"
            style="width: 300px"
            placeholder="请输入检索信息"
          />
        </div>
        <div class="sig-tree">
          <el-tree
            ref="sigTreeRef"
            style="height: 100%; max-width: 800px"
            class="mt-10"
            :data="sigInfoTree"
            :filter-node-method="filterNode"
          >
            <template #default="{ node, data }">
              <div class="custom-tree-node" :class="data.type">
                <el-tooltip
                  :disabled="disabledTooltipNode.includes(data.type)"
                  placement="top"
                  :show-after="200"
                >
                  <template #content>
                    <div style="max-width: 300px">{{ node.label }}</div>
                  </template>
                  <div class="max-label">{{ node.label }}</div>
                </el-tooltip>

                <div class="mr-20">
                  <el-button
                    v-if="getEditPermission(node, data)"
                    type="success"
                    link
                    @click.stop="editNode(node, data)"
                    >修改</el-button
                  >
                  <el-button
                    v-if="getAddPermission(node, data)"
                    type="primary"
                    link
                    @click.stop="addNode(node, data)"
                    >新增</el-button
                  >
                  <el-button
                    v-if="getDeletePermission(node, data)"
                    type="danger"
                    link
                    @click.stop="deleteNode(node, data)"
                    >删除</el-button
                  >
                </div>
              </div>
            </template>
          </el-tree>
        </div>
      </div>
      <template #footer>
        <div style="display: flex; justify-content: center">
          <el-button type="primary" @click="submit">保存</el-button>
          <el-button type="primary" @click="submitAndIssue"
            >保存并同步</el-button
          >
          <el-button @click="closeDrawer(false)">关闭</el-button>
        </div>
      </template>
    </el-drawer>
    <el-dialog
      v-model="editVisible"
      :title="editTitle"
      :close-on-click-modal="false"
      width="600"
      @close="editVisible = false"
    >
      <div>
        <div class="flex-right">
          <el-button type="primary" @click="addNodeDataList"
            >新增{{ editData.nodeData.type }}</el-button
          >
        </div>
        <el-table class="mt-10" :data="editData.nodeData.data">
          <template #empty>
            <Empty />
          </template>
          <el-table-column :label="`${editData.nodeData.type}地址`">
            <template #default="scope">
              <el-select
                v-if="editData.nodeData.type === 'repo'"
                v-model="editData.nodeData.data[scope.$index]"
                placeholder="请选择仓库"
              >
                <el-option
                  v-for="repoItem in repoList"
                  :key="repoItem.repoId"
                  :value="repoItem.ownerRepo"
                  :label="repoItem.ownerRepo"
                />
              </el-select>
              <el-input
                v-else
                v-model="editData.nodeData.data[scope.$index]"
                :placeholder="`请输入${editData.nodeData.type}`"
              />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80">
            <template #default="scope">
              <el-button
                type="primary"
                link
                @click="deleteMemberNode(scope.$index)"
                >删除</el-button
              >
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitNodeEdit">确定</el-button>
          <el-button @click="editVisible = false">关闭</el-button>
        </div>
      </template>
    </el-dialog>
    <el-dialog
      v-model="addNodeVisible"
      :title="addNodeTitle"
      :close-on-click-modal="false"
      width="600"
      @close="addNodeVisible = false"
    >
      <div>
        <template v-if="queryRoleMap.includes(editData.nodeData.type)">
          <div class="nj-flex-center">
            <span>选择成员：</span>
            <el-select
              v-model="addSelectNode"
              style="width: 80%"
              class="ml-10"
              placeholder="请选择成员"
              multiple
              :max-collapse-tags="4"
              clearable
              filterable
            >
              <el-option
                v-for="item in memberList"
                :key="item.memberId"
                :label="item.label"
                :value="item.memberId"
                :disabled="getMemberSelectDisabled(item)"
              >
              </el-option>
            </el-select>
          </div>
          <div class="mt-10">
            <div>已维护成员</div>
            <div class="selected_member mt-10">
              <template
                v-for="(item, index) in editData.nodeData.children"
                :key="item"
              >
                <div class="mr-10">
                  {{
                    item.gitcodeId + (item.userName ? `(${item.userName})` : '')
                  }}
                  <span v-if="index !== editData.nodeData.children.length - 1"
                    >,</span
                  >
                </div>
              </template>
            </div>
          </div>
        </template>
        <template v-else>
          <div v-if="editData.nodeData.type === 'repositories'">
            <el-select
              v-model="addSelectNode"
              placeholder="请选择仓库"
              multiple
              :max-collapse-tags="2"
              clearable
            >
              <el-option
                v-for="repoItem in repoList"
                :key="repoItem.repoId"
                :value="repoItem.ownerRepo"
                :label="repoItem.ownerRepo"
              />
            </el-select>
            <div class="mt-10">
              <div>已选择仓库</div>
              <div class="select_config">
                <div v-for="item in addSelectNode" :key="item" class="mt-10">
                  {{ item }}
                </div>
              </div>
            </div>
          </div>
          <div v-else>
            <el-input
              v-model="addInputNode"
              style="width: 80%"
              :placeholder="`请输入${configMap[editData.nodeData.type]}地址`"
            />
            <el-button class="ml-10" type="primary" @click="addInputNodes"
              >添加</el-button
            >
            <div class="mt-10">
              <div>已添加{{ configMap[editData.nodeData.type] }}</div>
              <div class="select_config mt-10">
                <div v-for="item in addSelectNode" :key="item" class="mt-10">
                  {{ item }}
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitNodeAdd">确定</el-button>
          <el-button @click="addNodeVisible = false">关闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {
  checkSigRepo,
  queryCmcAllBranchKeeperAxios,
  queryCmcAllCommitter,
  queryCmcAllRepo,
  queryCmcAllReviewerAxios,
  querySigAllInfo,
  saveSigAllInfo,
  scheduleGitcodeFiled,
} from '@/api/api';
import { onMounted, ref, toRefs, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import _ from 'lodash';
import Empty from '@/sca/src/components/Empty.vue';
import { compareArrays } from '@/utils/until.js';

const disabledTooltipNode = [
  'committers',
  'reviewers',
  'branch_keepers',
  'branch_config',
  'repositories',
  'entry_config',
];
const queryRoleMap = ['committers', 'reviewers', 'branch_keepers'];
const configMap = {
  branch_config: 'branch',
  repositories: 'repo',
  entry_config: 'path',
};
const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  sigInfo: {
    type: Object,
  },
  departmentData: {
    type: Object,
  },
});

const { visible, sigInfo, departmentData } = toRefs(props);

const emits = defineEmits(['close']);
const sigAllInfo = ref();
const sigInfoTree = ref([]);
const treeFilter = ref();
const sigTreeRef = ref();

const editVisible = ref(false);
const editTitle = ref();
const editData = ref({
  node: {},
  nodeData: {},
  baseData: {},
});
const addNodeVisible = ref(false);
const addNodeTitle = ref();
const addSelectNode = ref([]);
const addInputNode = ref();
const memberList = ref([]);

const repoList = ref([]);

watch(treeFilter, (val) => {
  sigTreeRef.value?.filter(val);
});

function filterNode(value, data) {
  if (!value) {
    return true;
  }
  return data.label.toLowerCase().includes(value.toLowerCase());
}

function queryAllInfo() {
  querySigAllInfo({
    params: {
      fieldId: sigInfo.value.fieldId,
    },
  }).then((res) => {
    if (res.code === 200) {
      sigAllInfo.value = res.data;
      getSigInfoTree();
    }
  });
}

function getSigInfoTree() {
  sigInfoTree.value = [
    {
      label: 'committers',
      type: 'committers',
      data: sigAllInfo.value.committerList,
      children: sigAllInfo.value.committerList.map((item) => {
        return {
          ...item,
          label: item.gitcodeId + (item.userName ? `(${item.userName})` : ''),
          type: 'committer',
        };
      }),
    },
    {
      label: 'reviewers',
      type: 'reviewers',
      data: sigAllInfo.value.reviewerList,
      children: sigAllInfo.value.reviewerList.map((item) => {
        return {
          ...item,
          label: item.gitcodeId + (item.userName ? `(${item.userName})` : ''),
          type: 'reviewer',
        };
      }),
    },
    {
      label: 'repositories',
      type: 'repositories',
      children: getRepositoriesTree(sigAllInfo.value.repositories),
    },
  ];
}

function getRepositoriesTree(data) {
  const repoMap = new Map();

  // 首先按repoList分组
  data.forEach((item) => {
    const repoKey = item.repoList.join(',');
    if (!repoMap.has(repoKey)) {
      repoMap.set(repoKey, {
        type: 'repo',
        data: item.repoList,
        levelId: item.id,
        label: `repo: ${item.repoList.join('，')}`,
        children: [],
      });
    }
    const repoNode = repoMap.get(repoKey);

    getCommitterAndReviewerTree(repoNode, item);

    setRepoBranchConfig(repoNode, item);

    setRepoEntryConfig(repoNode, item);
  });

  return Array.from(repoMap.values());
}

function getCommitterAndReviewerTree(targetNode, item) {
  // 处理committerList
  const committersNode = {
    type: 'committers',
    label: `committers`,
    data: item.committerList,
    children: [],
  };
  if (!targetNode?.children?.some((child) => child.type === 'committers')) {
    if (item.committerList && item.committerList.length > 0) {
      committersNode.children = item.committerList.map((committer) => ({
        ...committer,
        label:
          committer.gitcodeId +
          (committer.userName ? `(${committer.userName})` : ''),
        type: 'committer',
      }));
    }
    targetNode.children.push(committersNode);
  }

  // 处理reviewerList
  const reviewersNode = {
    type: 'reviewers',
    label: `reviewers`,
    data: item.reviewerList,
    children: [],
  };
  if (!targetNode.children.some((child) => child.type === 'reviewers')) {
    if (item.reviewerList && item.reviewerList.length > 0) {
      reviewersNode.children = item.reviewerList.map((reviewer) => ({
        ...reviewer,
        label:
          reviewer.gitcodeId +
          (reviewer.userName ? `(${reviewer.userName})` : ''),
        type: 'reviewer',
      }));
    }
    targetNode.children.push(reviewersNode);
  }
}

function setRepoBranchConfig(repoNode, item) {
  // 设置branch_config
  const branchNode = {
    type: 'branch_config',
    label: `branch_config`,
    children: [],
  };

  // 检查是否已存在branchList节点
  const existingBranchNode = repoNode.children.find(
    (child) => child.type === 'branch_config',
  );
  if (!existingBranchNode) {
    repoNode.children.push(branchNode);
  }

  // 处理branchList
  if (item.branchList && item.branchList.length > 0) {
    const targetBranchNode = repoNode.children.find(
      (child) => child.type === 'branch_config',
    );
    const targetFindNode = targetBranchNode.children.find(
      (child) =>
        child.type === 'branch' && compareArrays(child.data, item.branchList),
    );
    let targetSubBranchNode = {
      label: `branch: ${item.branchList.join('，')}`,
      type: 'branch',
      data: item.branchList,
      levelId: item.id,
      children: [],
    };
    if (!targetFindNode) {
      targetBranchNode.children.push(targetSubBranchNode);
    } else {
      targetSubBranchNode = targetFindNode;
    }

    const branchKeeperNode = {
      label: 'branch_keepers',
      type: 'branch_keepers',
      data: [],
      children: [],
    };
    if (
      !targetSubBranchNode.children.some(
        (child) => child.type === 'branch_keepers',
      )
    ) {
      if (item.branchKeeperList && item.branchKeeperList.length > 0) {
        branchKeeperNode.data = item.branchKeeperList;
        branchKeeperNode.children = item.branchKeeperList.map((keeper) => ({
          ...keeper,
          label:
            keeper.gitcodeId + (keeper.userName ? `(${keeper.userName})` : ''),
          type: 'branch_keeper',
        }));
      }
      targetSubBranchNode.children.push(branchKeeperNode);
    }

    // 处理entry_config
    const entryNode = {
      type: 'entry_config',
      label: `entry_config`,
      children: [],
    };
    // 检查是否已存在entry节点
    const existingEntryNode = targetSubBranchNode.children.find(
      (child) => child.type === 'entry_config',
    );
    if (!existingEntryNode) {
      targetSubBranchNode.children.push(entryNode);
    }
    // 处理entryList（作为branchList的子节点）
    if (item.entryList && item.entryList.length > 0) {
      const targetEntryNode = targetSubBranchNode.children.find(
        (child) => child.type === 'entry_config',
      );

      const targetSubEntryNode = {
        label: `path: ${item.entryList.join('，')}`,
        type: 'path',
        levelId: item.id,
        data: item.entryList,
        children: [],
      };
      getCommitterAndReviewerTree(targetSubEntryNode, item);
      targetEntryNode.children.push(targetSubEntryNode);
    } else {
      getCommitterAndReviewerTree(targetSubBranchNode, item);
    }
  }
}

function setRepoEntryConfig(repoNode, item) {
  // 设置repo下的entry_config
  const entryNode = {
    type: 'entry_config',
    label: `entry_config`,
    children: [],
  };

  // 检查是否已存在entry节点
  const existingEntryNode = repoNode.children.find(
    (child) => child.type === 'entry_config',
  );
  if (!existingEntryNode) {
    repoNode.children.push(entryNode);
  }
  // 处理entryList（作为repoList的直接子节点，当没有branchList时）
  if (
    item.entryList &&
    item.entryList.length > 0 &&
    (!item.branchList || item.branchList.length === 0)
  ) {
    const targetEntryNode = repoNode.children.find(
      (child) => child.type === 'entry_config',
    );
    const targetSubEntryNode = {
      label: `path: ${item.entryList.join('，')}`,
      type: 'path',
      levelId: item.id,
      data: item.entryList,
      children: [],
    };
    getCommitterAndReviewerTree(targetSubEntryNode, item);
    targetEntryNode.children.push(targetSubEntryNode);
  }
}

function getDeletePermission(node, data) {
  const deletePermission = [
    'committer',
    'reviewer',
    'branch_keeper',
    'repo',
    'branch',
    'path',
  ];
  const deletePermissionChildren = [
    'committers',
    'reviewers',
    'branch_config',
    'entry_config',
    'branch_keepers',
  ];
  return (
    deletePermission.includes(data.type) ||
    (deletePermissionChildren.includes(data.type) && data.children.length > 0)
  );
}

function getEditPermission(node, data) {
  const editPermission = ['repo', 'branch', 'path'];
  return editPermission.includes(data.type);
}

function getAddPermission(node, data) {
  const addPermission = [
    'committers',
    'reviewers',
    'repositories',
    'branch_config',
    'branch_keepers',
    'entry_config',
  ];
  return addPermission.includes(data.type);
}

function editNode(node, data) {
  editData.value.node = node;
  editData.value.nodeData = _.cloneDeep(data);
  editData.value.baseData = data;
  addInputNode.value = '';
  queryAllRepoList(data);
  editVisible.value = true;
  editTitle.value = `修改${data.type}信息`;
}

async function submitNodeEdit() {
  editData.value.nodeData.label = `${editData.value.nodeData.type}: ${editData.value.nodeData?.data.join('，')}`;
  if (!(await checkEditData())) {
    return false;
  }
  editData.value.baseData.label = editData.value.nodeData.label;
  editData.value.baseData.data = [...editData.value.nodeData.data];
  editVisible.value = false;
}

async function checkEditData() {
  if (
    !editData.value.nodeData.data ||
    editData.value.nodeData.data.length === 0
  ) {
    ElMessage.warning(`编辑数据不可为空`);
    return false;
  }
  const diffNodeData = editData.value.nodeData.data.filter(
    (item) => !editData.value.baseData.data.includes(item),
  );
  if (!diffNodeData || diffNodeData.length === 0) {
    return true;
  }
  if (editData.value.nodeData.data.some((item) => !item && item !== 0)) {
    ElMessage.warning(`保存内容中存在空数据，请删除后再保存`);
    return false;
  }
  const diffSet = new Set(editData.value.nodeData.data);
  if (diffSet.size !== editData.value.nodeData.data.length) {
    ElMessage.warning(`存在重复数据请重新维护`);
    return false;
  }
  const parentNodeData = _.cloneDeep(editData.value.node.parent);
  if (!checkConfigReset(parentNodeData, diffNodeData)) {
    return false;
  }
  if (editData.value.nodeData.type === 'repo') {
    if (!(await checkRepoReset(diffNodeData))) {
      return false;
    }
  }
  return true;
}

function addNodeDataList() {
  editData.value.nodeData.data.push('');
}

function deleteMemberNode($index) {
  editData.value.nodeData.data = editData.value.nodeData.data.filter(
    (item, index) => $index !== index,
  );
}

function addNode(node, data) {
  editData.value.node = node;
  editData.value.nodeData = { ...data };
  editData.value.baseData = data;
  addSelectNode.value = [];
  addInputNode.value = '';
  queryAllRoleList(data);
  queryAllRepoList(data);
  addNodeVisible.value = true;
  addNodeTitle.value = `新增${data.type}信息`;
}

function queryAllRoleList(data) {
  if (!queryRoleMap.includes(data.type)) {
    return;
  }
  let api = queryCmcAllCommitter;
  let nodeKey = 'committerId';
  let nodeType = 'committer';
  if (data.type === 'reviewers') {
    api = queryCmcAllReviewerAxios;
    nodeKey = 'reviewerId';
    nodeType = 'reviewer';
  } else if (data.type === 'branch_keepers') {
    api = queryCmcAllBranchKeeperAxios;
    nodeKey = 'branchKeeperId';
    nodeType = 'branch_keeper';
  }
  api({
    params: {
      cmcId: departmentData.value.cmcId,
      platform: departmentData.value.platform,
    },
  }).then((res) => {
    if (res.code === 200) {
      memberList.value = res?.data?.list?.map((item) => {
        return {
          ...item,
          memberId: item[nodeKey],
          type: nodeType,
          label: item.gitcodeId + (item.userName ? `（${item.userName}）` : ''),
        };
      });
    }
  });
}

async function submitNodeAdd() {
  // 处理commiter，reviewer，branchKeeper的新增
  if (queryRoleMap.includes(editData.value.nodeData.type)) {
    const selectNodeData = memberList.value.filter((item) =>
      addSelectNode.value.includes(item.memberId),
    );
    editData.value.nodeData.children.push(...selectNodeData);
    editData.value.nodeData.data.push(...selectNodeData);
    editData.value.baseData.children = [...editData.value.nodeData.children];
    editData.value.baseData.data = [...editData.value.nodeData.data];
    addSelectNode.value = [];
  } else {
    if (!addSelectNode.value || addSelectNode.value.length === 0) {
      addNodeVisible.value = false;
      return;
    }
    const hasSet = addSelectNode.value.filter((addData) => {
      const checkSet = editData.value.nodeData.children.find((node) =>
        node.label.includes(addData),
      );
      if (checkSet) {
        return true;
      }
    });
    if (hasSet?.length > 0) {
      ElMessage.warning(`${hasSet.join(',')}等数据已经被维护,无法再次分配维护`);
      return;
    }
    const defaultChildren = [
      {
        type: 'committers',
        label: 'committers',
        data: [],
        children: [],
      },
      {
        type: 'reviewers',
        label: 'reviewers',
        data: [],
        children: [],
      },
    ];
    if (editData.value.nodeData.type === 'repositories') {
      if (!(await checkRepoReset(addSelectNode.value))) {
        return;
      }
      const repoNodeChildren = [
        {
          type: 'branch_config',
          label: 'branch_config',
          children: [],
        },
        {
          type: 'entry_config',
          label: 'entry_config',
          children: [],
        },
      ];
      defaultChildren.push(...repoNodeChildren);
    } else if (editData.value.nodeData.type === 'branch_config') {
      const branchNodeChildren = [
        {
          type: 'branch_keepers',
          label: 'branch_keepers',
          data: [],
          children: [],
        },
        {
          type: 'entry_config',
          label: 'entry_config',
          children: [],
        },
      ];
      defaultChildren.push(...branchNodeChildren);
    }
    const addNode = {
      data: addSelectNode.value,
      children: _.cloneDeep(defaultChildren),
      type: configMap[editData.value.nodeData.type],
      label: `${configMap[editData.value.nodeData.type]}: ${addSelectNode.value.join('，')}`,
    };
    editData.value.baseData.children.push(addNode);
  }
  addNodeVisible.value = false;
}

function getRepoIdList(data) {
  return repoList.value
    .filter((repo) => data.includes(repo.ownerRepo))
    .map((item) => item.repoId);
}

async function checkRepoReset(repoList) {
  const repoIds = getRepoIdList(repoList);
  const result = await checkSigRepo({
    data: {
      repoIdList: repoIds,
      fieldId: sigInfo.value.fieldId,
    },
  });
  const { code, data, msg } = result;
  const hasSetRepo = data
    ?.filter((item) => item.flag === 'true')
    .map((item) => item.ownerRepo);
  if (hasSetRepo?.length > 0) {
    const notice = hasSetRepo.splice(0, 3);
    ElMessage.warning(`${notice.join(',')}等仓库已经被维护,无法再次分配维护`);
    return false;
  }
  return true;
}

function checkConfigReset(parentNode, diffData) {
  const parentChildren = parentNode?.data?.children || [];
  const hasSet = diffData.filter((diff) =>
    parentChildren.some((child) => child.data.includes(diff)),
  );
  if (hasSet?.length > 0) {
    const notice = hasSet.splice(0, 3);
    ElMessage({
      message: `${notice}等${configMap[editData.value.nodeData.type] || editData.value.nodeData.type}数据已在该层级下维护，不可再次维护`,
      type: 'warning',
    });
    return false;
  }
  return true;
}

function queryAllRepoList(data) {
  const queryType = ['repositories', 'repo'];
  if (!queryType.includes(data.type)) {
    return;
  }
  const param = {
    repoName: '',
    platform: 'gitcode',
    cmcId: departmentData.value.cmcId,
  };
  queryCmcAllRepo({
    params: { ...param },
  }).then((res) => {
    if (res.code === 200) {
      repoList.value = res?.data?.list || [];
    }
  });
}

function addInputNodes() {
  if (!addInputNode.value) {
    return;
  }
  if (
    editData.value.nodeData.children.some((item) =>
      item.data.includes(addInputNode.value),
    )
  ) {
    ElMessage.warning(
      `${configMap[editData.value.nodeData.type]} ${addInputNode.value}在该层级下已经被维护，不可再次维护`,
    );
    return;
  }
  if (addSelectNode.value.includes(addInputNode.value)) {
    ElMessage.warning(
      `${configMap[editData.value.nodeData.type]} ${addInputNode.value}已添加`,
    );
    return;
  }
  addSelectNode.value.push(addInputNode.value);
}

function getMemberSelectDisabled(data) {
  const selectedData = editData.value.nodeData.children
    ?.filter((item) => item.memberId)
    ?.map((item) => item.memberId);
  return selectedData.includes(data.memberId);
}

function deleteNode(node, data) {
  let message = '';
  const deleteSingle = ['committer', 'reviewer', 'branch_keeper'];
  if (deleteSingle.includes(data.type)) {
    message = `确认删除${data.type}成员 ${data.gitcodeId}`;
  } else {
    message = `确认删除该${data.type}层级，该层级下的所有数据均会被删除`;
  }
  ElMessageBox.close();
  ElMessageBox.confirm(message, '通知', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    doDeleteNode(node, data);
  });
}

function doDeleteNode(node, data) {
  const deleteSingle = ['committer', 'reviewer', 'branch_keeper'];
  const deleteChildren = [
    'committers',
    'reviewers',
    'branch_keepers',
    'branch_config',
    'entry_config',
  ];
  const deleteAll = ['repo', 'branch', 'path'];
  const parentNodeData = node.parent.data;
  if (deleteSingle.includes(data.type)) {
    parentNodeData.children = parentNodeData.children.filter(
      (child) => child.gitcodeId !== data.gitcodeId,
    );
    parentNodeData.data = parentNodeData.data.filter(
      (child) => child.gitcodeId !== data.gitcodeId,
    );
  } else if (deleteChildren.includes(data.type)) {
    data.children = [];
    data.data = [];
  } else if (deleteAll.includes(data.type)) {
    parentNodeData.children = parentNodeData.children.filter(
      (child) => child.label !== data.label,
    );
    parentNodeData.data = parentNodeData.data.filter(
      (child) => child.label !== data.label,
    );
  }
}

function getRepositoriesTreeData() {
  const tree = sigInfoTree.value;

  const records = [];

  /* ----------------------------------------------------------
   * 递归处理 repo
   * ----------------------------------------------------------*/
  function walkRepo(repoNode) {
    const repoList = repoNode.data;

    // repo 级 committers / reviewers
    const repoComm = (
      repoNode.children?.find((n) => n.type === 'committers')?.data || []
    ).filter(Boolean);
    const repoRevi = (
      repoNode.children?.find((n) => n.type === 'reviewers')?.data || []
    ).filter(Boolean);

    // repo 本身
    records.push({
      repoList,
      branchList: [],
      entryList: [],
      committerList: [...repoComm],
      reviewerList: [...repoRevi],
      branchKeeperList: [],
    });

    // repo 级 entry_config
    const repoEntryCfg = repoNode.children?.find(
      (n) => n.type === 'entry_config',
    );
    walkEntry(repoEntryCfg, repoList, []);

    // repo 级 branch_config
    const branchCfg = repoNode.children?.find(
      (n) => n.type === 'branch_config',
    );
    branchCfg?.children?.forEach((branchNode) => {
      const branchList = branchNode.data;

      const branchComm = (
        branchNode.children?.find((n) => n.type === 'committers')?.data || []
      ).filter(Boolean);
      const branchRevi = (
        branchNode.children?.find((n) => n.type === 'reviewers')?.data || []
      ).filter(Boolean);
      const branchKeep = (
        branchNode.children?.find((n) => n.type === 'branch_keepers')
          ?.children || []
      ).filter(Boolean);

      records.push({
        repoList,
        branchList,
        entryList: [],
        committerList: [...branchComm],
        reviewerList: [...branchRevi],
        branchKeeperList: [...branchKeep],
      });

      // branch 级 entry_config
      const entryCfg = branchNode.children?.find(
        (n) => n.type === 'entry_config',
      );
      walkEntry(entryCfg, repoList, branchList);
    });
  }

  /* ----------------------------------------------------------
   * 递归处理 entry_config
   * ----------------------------------------------------------*/
  function walkEntry(entryCfg, repoList, branchList) {
    entryCfg?.children?.forEach((entryNode) => {
      const entryList = entryNode.data;
      const comm = (
        entryNode.children?.find((n) => n.type === 'committers')?.data || []
      ).filter(Boolean);
      const revi = (
        entryNode.children?.find((n) => n.type === 'reviewers')?.data || []
      ).filter(Boolean);

      records.push({
        repoList,
        branchList,
        entryList,
        committerList: [...comm],
        reviewerList: [...revi],
        branchKeeperList: [],
      });
    });
  }

  const repoRoot = tree.find((node) => node.type === 'repositories');
  repoRoot?.children?.forEach(walkRepo);
  return records;
}

async function submit() {
  const saveInfo = getSaveInfo();
  const result = await saveSigInfo(saveInfo);
  if (result) {
    ElMessage.success('sig组关联信息保存成功');
    closeDrawer(true);
  }
}

function getSaveInfo() {
  const repositoriesTreeData = getRepositoriesTreeData();
  return {
    committerList:
      sigInfoTree.value.find((node) => node.type === 'committers')?.children ||
      [],
    repositories: _.cloneDeep(repositoriesTreeData),
    reviewerList:
      sigInfoTree.value.find((node) => node.type === 'reviewers')?.children ||
      [],
  };
}

async function saveSigInfo(data) {
  const result = await saveSigAllInfo({
    data: { ...data },
    params: {
      fieldId: sigInfo.value.fieldId,
    },
  });
  return result.code === 200;
}

async function submitAndIssue() {
  const saveInfo = getSaveInfo();
  const result = await saveSigInfo(saveInfo);
  if (!result) {
    return;
  }
  scheduleGitcodeFiled(
    {
      params: {
        fieldId: sigInfo.value.fieldId,
      },
    },
    {
      disabledLoading: true,
    },
  );
  ElMessage.success(
    `sig组${sigInfo.value.fieldName}触发下发成功，稍后可在sig组信息内查看下发结果`,
  );
  closeDrawer(true);
}

function closeDrawer(refresh) {
  emits('close', refresh);
}

onMounted(() => {
  queryAllInfo();
});
</script>

<style scoped lang="less">
.ml-10 {
  margin-left: 10px;
}
.mt-10 {
  margin-top: 10px;
}
.mr-10 {
  margin-right: 10px;
}
.mr-20 {
  margin-right: 20px;
}
.item-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.flex-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
}
.nj-flex-center {
  display: flex;
  align-items: center;
}
.selected_member {
  display: flex;
  flex-wrap: wrap;
  max-height: 400px;
  overflow: auto;
  div {
    line-height: 18px;
    margin-top: 5px;
  }
}
.select_config {
  max-height: 400px;
  overflow: auto;
}
.dialog-footer {
  text-align: center;
}
.sig-tree {
  max-height: 75vh;
  overflow: auto;
  .custom-tree-node {
    width: 97%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    .max-label {
      max-width: 80%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      line-height: 18px;
    }
    &.repositories {
      font-weight: bolder;
    }
    &.branch_config {
      font-weight: bolder;
    }
    &.entry_config {
      font-weight: bolder;
    }
    &.committers {
      font-weight: bolder;
    }
    &.reviewers {
      font-weight: bolder;
    }
    &.branch_keepers {
      font-weight: bolder;
    }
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
