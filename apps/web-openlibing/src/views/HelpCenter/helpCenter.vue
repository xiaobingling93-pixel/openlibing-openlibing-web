<template>
  <div class="documentation cve-container">
    <div class="wiki-main" ref="wikiMain">
      <div class="left">
        <div class="navigation">
          <div class="search">
            <el-input
              size="small"
              placeholder="请输入关键字搜索"
              v-model="searchText"
            >
              <template v-slot:append>
                <el-button @click="search" :icon="Search"></el-button>
              </template>
            </el-input>
          </div>
          <div class="left-top">
            <div
              @click="openTag('recent')"
              :class="['source-title', source === 'recent' ? 'active' : '']"
            >
              <i class="iconfont icon-liulan"></i>
              <span>最近浏览</span>
            </div>
            <div
              @click="openTag('myCreate')"
              :class="['source-title', source === 'myCreate' ? 'active' : '']"
            >
              <i class="iconfont icon-wochuangjiande"></i><span>我创建的</span>
            </div>
            <div
              @click="openTag('recycleBin')"
              :class="['source-title', source === 'recycleBin' ? 'active' : '']"
            >
              <i class="iconfont icon-huishouzhan"></i><span>回收站</span>
            </div>
          </div>
        </div>
        <div class="left-tree">
          <p
            v-if="canHandle('helpCenter:add')"
            class="add-button"
            @click="addTopFile"
          >
            +添加
          </p>
          <el-tree
            ref="myFileTree"
            :allow-drop="() => true"
            :allow-drag="() => true"
            :draggable="true"
            :data="treeData"
            node-key="id"
            :current-node-key="currentReadInfo.id"
            :expand-on-click-node="false"
            :default-expanded-keys="defaultExpanded"
            :filter-node-method="filterNode"
            @node-drop="treeDrop"
            class="el-tree"
          >
            <template v-slot="{ data, node }">
              <div
                :class="[
                  'node',
                  isCurrentNode(data),
                  node?.level === 1 ? 'is-Top' : '',
                ]"
                @click="handleNodeClick(data)"
              >
                <div :title="data.label" class="node-label">
                  <i v-if="node.level === 1" class="iconfont icon-gongneng"></i>
                  <i v-else class="iconfont icon-wenjian1"></i>
                  <span v-html="xssFilter(formatText(data.label))"></span>
                </div>
                <div
                  v-if="canHandle('helpCenter:addSub')"
                  class="handle"
                  @click.stop
                >
                  <el-dropdown trigger="click" class="action-more">
                    <el-icon>
                      <MoreFilled
                        style="line-height: 40px; transform: rotate(90deg)"
                      />
                    </el-icon>
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item @click="addTopFile(data)"
                          >新增子页面</el-dropdown-item
                        >
                        <el-dropdown-item @click="deleteCurrentFile(data)"
                          >删除</el-dropdown-item
                        >
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
                </div>
              </div>
            </template>
          </el-tree>
        </div>
      </div>
      <div class="right" :key="currentReadInfo.id">
        <div class="right-header">
          <el-breadcrumb :separator-icon="ArrowRight" style="margin-top: 10px">
            <el-breadcrumb-item v-for="item in parentNode" :key="item.id">
              <span
                :title="item.fileName"
                :class="[
                  'breadcrumb-button',
                  item.id === currentReadInfo.id ? 'active' : '',
                ]"
                @click="lineClick(item)"
                >{{ item.fileName }}</span
              >
            </el-breadcrumb-item>
          </el-breadcrumb>
          <div class="operation">
            <template v-if="source === 'documentation'">
              <el-button
                v-if="canHandle('helpCenter:editor')"
                type="primary"
                @click="editFile"
                >编辑</el-button
              >
              <p
                v-if="canHandle('helpCenter:delete')"
                class="operation-button"
                @click="deleteCurrentFile(currentReadInfo)"
              >
                <i class="iconfont icon-shanchu"></i>
                <span>删除</span>
              </p>
              <p type="text" class="operation-button" @click="share">
                <i class="iconfont icon-fenxiang"></i>
                <span>分享</span>
              </p>
            </template>
            <el-button
              v-if="
                source === 'recycleBin' &&
                parentNode.length <= 1 &&
                canHandle('helpCenter:recover')
              "
              type="primary"
              @click="multipleRecover"
              :disabled="!multipleSelection.length"
              >批量恢复</el-button
            >
            <el-button
              v-if="
                source === 'recycleBin' &&
                parentNode.length <= 1 &&
                canHandle('helpCenter:delete')
              "
              @click="multipleDelete"
              :disabled="!multipleSelection.length"
              >批量删除</el-button
            >
          </div>
        </div>
        <div class="file-content">
          <div
            v-if="currentReadInfo.id"
            class="file-content-left cve-table"
            @scroll="listenScroll"
          >
            <template
              v-if="source === 'documentation' || parentNode.length > 1"
            >
              <div class="file-name">
                {{ currentReadInfo.fileName }}
              </div>
              <div class="file-info">
                <p>
                  {{ currentReadInfo.createName }}创建于{{
                    currentReadInfo.createTime
                  }}
                </p>
              </div>
              <div class="read-editor">
                <mavon-editor
                  class="md"
                  v-model="currentReadInfo.fileContent"
                  :subfield="false"
                  defaultOpen="preview"
                  :toolbarsFlag="false"
                  :editable="false"
                  :scrollStyle="false"
                  :navigation="false"
                  :boxShadow="false"
                  :ishljs="true"
                  :imageClick="imgClick"
                  :xssOptions="{
                    whiteList: whiteListObj,
                    stripIgnoreTag: true,
                    stripIgnoreTagBody: ['script'],
                  }"
                  ref="markdown"
                ></mavon-editor>
              </div>
            </template>
            <div
              v-if="
                (Array.isArray(currentReadInfo.children) &&
                  currentReadInfo.children.length) ||
                source !== 'documentation'
              "
              class="child-table"
            >
              <div v-if="source === 'documentation'" class="file-count">
                <img src="@/assets/images/management/treeFile.png" alt="" />
                <span
                  >文件下的子文件({{ currentReadInfo.children.length }})</span
                >
              </div>
              <el-table
                v-if="parentNode.length === 1 || source === 'documentation'"
                border
                :data="currentReadInfo.children"
                @selection-change="handleSelectionChange"
              >
                <template v-slot:empty>
                  <Empty />
                </template>
                <el-table-column
                  v-if="
                    source === 'recycleBin' && canHandle('helpCenter:recover')
                  "
                  type="selection"
                  width="70"
                ></el-table-column>
                <el-table-column label="文件" show-overflow-tooltip>
                  <template v-slot="scope">
                    <template v-if="source === 'documentation'">
                      <div
                        @click="handleNodeClick(scope.row)"
                        style="
                          display: flex;
                          overflow: hidden;
                          text-overflow: ellipsis;
                          cursor: pointer;
                        "
                      >
                        <img
                          src="@/assets/images/management/file.png"
                          alt=""
                          style="width: 22px; height: 25px; margin-right: 10px"
                        />
                        <span
                          style="overflow: hidden; text-overflow: ellipsis"
                          >{{ scope.row.fileName || '--' }}</span
                        >
                      </div>
                    </template>
                    <template v-else>
                      <div
                        style="
                          display: flex;
                          overflow: hidden;
                          text-overflow: ellipsis;
                          cursor: pointer;
                        "
                      >
                        <img
                          src="@/assets/images/management/file.png"
                          alt=""
                          style="width: 22px; height: 25px; margin-right: 10px"
                        />
                        <span
                          style="overflow: hidden; text-overflow: ellipsis"
                          >{{ scope.row.fileName || '--' }}</span
                        >
                      </div>
                    </template>
                  </template>
                </el-table-column>
                <el-table-column label="创建时间">
                  <template v-slot="scope">
                    <div>{{ scope.row.createTime }}</div>
                  </template>
                </el-table-column>
                <el-table-column label="创建人">
                  <template v-slot="scope">
                    <div>{{ scope.row.createName }}</div>
                  </template>
                </el-table-column>
                <el-table-column v-if="source !== 'documentation'" label="操作">
                  <template v-slot="scope">
                    <el-button
                      link
                      type="primary"
                      @click="lineClick(scope.row, scope.$index)"
                      >详情</el-button
                    >
                    <template
                      v-if="
                        source === 'myCreate' && canHandle('helpCenter:delete')
                      "
                    >
                      <el-button
                        link
                        type="primary"
                        @click="lineRecycle(scope.row)"
                        >删除</el-button
                      >
                    </template>
                    <template v-if="source === 'recycleBin'">
                      <el-button
                        link
                        v-if="canHandle('helpCenter:recover')"
                        type="primary"
                        @click="lineRecover(scope.row)"
                        >恢复</el-button
                      >
                      <el-button
                        link
                        v-if="canHandle('helpCenter:delete')"
                        type="primary"
                        @click="lineDelete(scope.row)"
                        >彻底删除</el-button
                      >
                    </template>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <div class="pagination">
              <el-pagination
                v-if="parentNode.length === 1 && source !== 'documentation'"
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
                :current-page="pageNum"
                :page-sizes="[10, 20, 50, 100]"
                :page-size="pageSize"
                :total="total"
                background
                layout="total ,sizes, prev, pager, next , jumper"
              >
              </el-pagination>
            </div>
            <div style="height: 30px; width: 100%"></div>
          </div>
          <div v-else-if="!currentReadInfo.id" class="empty">
            <img src="@/assets/images/common/no-data.png" alt="" />
            <p>资源不存在，该文档已删除！</p>
          </div>
          <div
            class="file-navigation-back"
            v-if="
              (source === 'documentation' || parentNode.length > 1) &&
              tocs.length &&
              currentReadInfo.id
            "
          >
            <div class="file-navigation">
              <div
                v-for="toc in tocs"
                :key="toc.href"
                :style="computedStyle(toc.pNodeName)"
              >
                <span
                  :class="{
                    'navigation-item': true,
                    elipsis: true,
                    'current-navigation': false,
                  }"
                  @click="scrollToPosition(toc.href)"
                  :title="toc.npme"
                  v-html="xssFilter(toc.name)"
                ></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="content-dialog">
      <el-dialog
        top="15vh"
        key="contentDialog"
        v-model="contentDialog"
        width="1400px"
        @close="closeContentDialog"
        :title="currentHandle === 'updateFile' ? '修改文档' : '新建文档'"
      >
        <div class="content-dialog">
          <el-form
            label-position="left"
            label-width="auto"
            class="title"
            ref="mdForm"
            title="添加子页面"
          >
            <el-form-item label="标题">
              <el-input
                maxlength="30"
                show-word-limit
                v-model="contentDialogInfo.fileName"
                placeholder="修改文档"
              >
              </el-input>
            </el-form-item>
            <el-form-item label="内容">
              <mavon-editor
                language="zh"
                style="height: 600px; width: 100%"
                v-model="contentDialogInfo.fileContent"
                :toolbars="toolbars"
                font-size="16px"
                ref="md"
                @imgAdd="imgAdd"
                :ishljs="true"
                :imageClick="imgClick"
                :xssOptions="{
                  whiteList: whiteListObj,
                  stripIgnoreTag: true,
                  stripIgnoreTagBody: ['script'],
                }"
              />
            </el-form-item>
          </el-form>
        </div>
        <template #footer>
          <div class="dialog-footer">
            <el-button type="primary" @click="sureSubmit">确定</el-button>
            <el-button @click="closeContentDialog">取消</el-button>
          </div>
        </template>
      </el-dialog>
    </div>
    <div class="recycle-dialog">
      <el-dialog
        top="15vh"
        key="recycleDialog"
        v-model="recycleDialog"
        width="400px"
        title="删除文档提示"
        @close="recycleDialog = false"
      >
        <div
          style="
            display: flex;
            align-items: center;
            justify-content: center;
            height: 80px;
          "
        >
          <img src="@/assets/images/release/tip.png" alt="" />
          <span class="txt">是否确认删除？</span>
        </div>
        <template #footer>
          <div class="dialog-footer">
            <el-button type="primary" @click="sureRecycle">确定</el-button>
            <el-button @click="recycleDialog = false">取消</el-button>
          </div>
        </template>
      </el-dialog>
    </div>
    <div class="delete-dialog">
      <el-dialog
        top="15vh"
        key="recycleDialog"
        v-model="deleteDialog"
        width="400px"
        title="删除文档提示"
        @close="deleteDialog = false"
      >
        <div
          style="
            display: flex;
            align-items: center;
            justify-content: center;
            height: 80px;
          "
        >
          <img src="@/assets/images/release/tip.png" alt="" />
          <span class="txt">确认永久删除？</span>
        </div>
        <template #footer>
          <div class="dialog-footer">
            <el-button type="primary" @click="sureDelete">确定</el-button>
            <el-button @click="deleteDialog = false">取消</el-button>
          </div>
        </template>
      </el-dialog>
    </div>
    <div class="recover-dialog">
      <el-dialog
        key="recoverDialog"
        title="文件恢复"
        v-model="recoverDialog"
        width="600px"
        :destroy-on-close="true"
        @close="cancelRecover"
      >
        <div class="tree" style="height: 300px; overflow-y: auto">
          <el-tree
            :data="recoverTreeData()"
            node-key="id"
            :expand-on-click-node="false"
            :highlight-current="true"
            ref="recoverTree"
          >
            <template v-slot="{ data }">
              <div
                class="node"
                :style="{ display: 'flex', alignItems: 'center' }"
              >
                <img
                  style="height: 18px; margin: 0 6px 2px 0"
                  src="@/assets/images/management/resetFolder.svg"
                  alt=""
                />
                <span>{{ data.label }}</span>
              </div>
            </template>
          </el-tree>
        </div>
        <template #footer>
          <div class="dialog-footer">
            <el-button type="primary" @click="sureRecover">确定</el-button>
            <el-button @click="cancelRecover">取消</el-button>
          </div>
        </template>
      </el-dialog>
    </div>
    <image-preview
      v-if="imgPreview.show"
      :url="imgPreview.imgUrl"
      v-model:show="imgPreview.show"
      @close="(value) => (imgPreview.show = value)"
    ></image-preview>
  </div>
</template>

<script setup>
import { nextTick, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { mavonEditor } from 'mavon-editor';
import 'mavon-editor/dist/css/index.css';
import imagePreview from '@/components/ImagePreview.vue';
import * as imageConversion from 'image-conversion';
import { offsetDomTop, whiteListObj, xssFilter } from '@/utils/until.js';
import { ArrowRight, MoreFilled, Search } from '@element-plus/icons-vue';
import { dayjs, ElLoading, ElMessage } from 'element-plus';
import Empty from '@/sca/src/components/Empty.vue';
import {
  addHelpCenterFile,
  browseHelpCenterHistory,
  deleteComplete,
  deleteHelpCenterFile,
  queryHelpCenterFile,
  queryHelpCenterHistory,
  queryRecycleBinCreated,
  queryWikiDetail,
  restoreHelpCenterFile,
  sortHelpCenterFile,
  updateHelpCenterFile,
  updateHelpCenterParentId,
  uploadHelpCenterImage,
} from '@/api/api';
import { initSpecSkip } from '@/utils/until.js';

const toolbars = {
  bold: true, // 粗体
  italic: true, // 斜体
  header: true, // 标题
  underline: true, // 下划线
  mark: true, // 标记
  superscript: true, // 上角标
  quote: true, // 引用
  ol: true, // 有序列表
  link: false, // 链接
  imagelink: true, // 图片链接
  help: true, // 帮助
  code: true, // code
  subfield: true, // 是否需要分栏
  undo: true, // 上一步
  trash: true, // 清空
  navigation: true, // 导航目录
};
let recycleBinData = reactive([
  {
    label: '回收站',
    value: 'public',
    fileName: '回收站',
    id: 'recycleBin',
    children: [],
  },
]);
let recentData = reactive([
  {
    label: '最近浏览',
    value: 'public',
    fileName: '最近浏览',
    id: 'recent',
    children: [],
  },
]);
let myCreateData = reactive([
  {
    label: '我创建的',
    value: 'public',
    fileName: '我创建的',
    id: 'myCreate',
    children: [],
  },
]);

const route = useRoute();
const router = useRouter();
const treeData = ref([]);
const oldTreeData = ref([]);
const defaultExpanded = ref([]);
const currentReadInfo = ref({
  id: '',
  parentId: '',
  children: [],
  fileContent: '',
  fileName: '',
  createName: '',
  createDate: '',
});
const contentDialogInfo = ref({});
const currentEditorData = ref({});
const currentHandle = ref('');
const contentDialog = ref(false);
const recycleDialog = ref(false);
const parentNode = ref([]);
const tocs = ref([]);
const imgPreview = ref({ imgUrl: '', show: false });
const markdown = ref();
const md = ref();
const searchText = ref();
const confirmSearchText = ref();
const myFileTree = ref();
const source = ref('documentation');
const total = ref(0);
const pageSize = ref(10);
const pageNum = ref(1);
const multipleSelection = ref([]);
const recoverDialog = ref(false);
let recoverDialogInfo = reactive({ fileIds: [], parentId: '' });
const deleteDialog = ref(false);
const deleteDialogInfo = ref([]);
const recoverTree = ref();
const wikiMain = ref();

onMounted(async () => {
  await getFileTree();
  let id = route.query.id || (treeData.value[0] && treeData.value[0].id) || 0;
  formatNode(treeData.value, Number(id));
  await handleNodeClick(currentReadInfo.value);
  defaultExpanded.value.push(currentReadInfo.value.parentId);
  treeData.value.forEach((item) => {
    defaultExpanded.value.push(item.id);
  });
  initSpecSkip(wikiMain.value);
  initSpecSkip(md.value);
});

// 搜索
const search = () => {
  myFileTree.value.filter(searchText.value);
  confirmSearchText.value = searchText.value;
};
const formatText = (text) => {
  let str = confirmSearchText.value
    ? text.replace(
        confirmSearchText.value,
        `<span style="color:#4971ff;font-weight:bold">${confirmSearchText.value}</span>`,
      )
    : text;
  return `<span>${str}</span>`;
};
// 分页
const handleSizeChange = (val) => {
  pageNum.value = 1;
  pageSize.value = val;
  openTag(source.value);
};
const handleCurrentChange = (val) => {
  pageNum.value = val;
  openTag(source.value);
};
// 最近浏览或我的创建
const openTag = async (type) => {
  source.value === type || resetPage();
  source.value = type;
  let currData = recentData;
  try {
    if (type === 'myCreate') {
      currData = myCreateData;
    } else if (type === 'recycleBin') {
      currData = recycleBinData;
    }
    await getSearchList(type);
  } catch (error) {
    throw new Error(error);
  } finally {
    formatNode(currData, currData[0].id);
  }
};
const resetPage = () => {
  pageSize.value = 10;
  pageNum.value = 1;
  total.value = 0;
};
// 面包屑点击
const lineClick = async (row) => {
  let data;
  if (source.value === 'documentation') {
    data = treeData.value;
    await handleNodeClick(row);
  } else {
    if (['recent', 'recycleBin', 'myCreate'].includes(row?.id)) {
      await getSearchList(row.id);
    } else {
      await queryWikiById(row.id, source.value);
    }
    if (source.value === 'myCreate') {
      data = myCreateData;
    } else if (source.value === 'recycleBin') {
      data = recycleBinData;
    } else {
      data = recentData;
    }
  }
  formatNode(data, row.id);
  getTocs();
};
// 查询单文件
const queryWikiById = async (id, sourceType) => {
  const res = await queryWikiDetail({ params: { id: id } });
  const { code, data } = res;
  if (code === 200 && data) {
    const result = data ? [data] : [];
    if (sourceType === 'myCreate') {
      myCreateData[0].children = result;
    } else if (sourceType === 'recycleBin') {
      recycleBinData[0].children = result;
    } else {
      recentData[0].children = result;
    }
  }
};
// 表格操作
const lineRecycle = async (row) => {
  let node = getId(treeData.value, row.id);
  if (!node) {
    ElMessage({ message: '未查询到需要删除的文档', type: 'error' });
    return true;
  }
  currentEditorData.value = node[0];
  recycleDialog.value = true;
};
const lineRecover = (row) => {
  recoverDialogInfo.fileIds = [row.id];
  recoverDialog.value = true;
};
const lineDelete = (row) => {
  deleteDialogInfo.value = [row];
  deleteDialog.value = true;
};
// 批量操作
const handleSelectionChange = (val) => {
  multipleSelection.value = val;
};
const multipleRecover = () => {
  recoverDialogInfo.fileIds = multipleSelection.value.map((item) => item.id);
  recoverDialog.value = true;
};
const multipleDelete = () => {
  deleteDialogInfo.value = multipleSelection.value;
  deleteDialog.value = true;
};
const getSearchList = async (type) => {
  const loading = ElLoading.service({
    lock: true,
    text: 'Loading...',
    fullscreen: true,
    background: 'rgba(0, 0, 0, 0.3)',
  });
  let message = '获取最近浏览失败';
  let api = queryHelpCenterHistory;
  const param = {
    pageSize: pageSize.value,
    pageNum: pageNum.value,
  };
  if (type === 'recycleBin') {
    message = '获取回收站数据失败';
    api = queryRecycleBinCreated;
    param.condition = 'recycleBin';
  } else if (type === 'myCreate') {
    message = '获取我创建的数据失败';
    api = queryRecycleBinCreated;
    param.condition = 'myCreated';
  }
  const res = await api({ data: { ...param } });
  const { code, data, msg } = res;
  if (code === 200) {
    if (type === 'recent') {
      recentData[0].children = data.list || [];
    } else if (type === 'recycleBin') {
      recycleBinData[0].children = data.list || [];
    } else {
      myCreateData[0].children = data.list || [];
    }
    total.value = data.total;
  } else {
    total.value = 0;
    ElMessage({ message: msg || message, type: 'error' });
  }
  loading.close();
};

// 获取文件树数据
async function getFileTree() {
  const { data } = await queryHelpCenterFile();
  treeData.value = formatTreeData(data);
  sortTreeData(treeData.value);
  oldTreeData.value = JSON.parse(JSON.stringify(treeData.value));
}

function sortTreeData(data) {
  data.sort((a, b) => a.number - b.number);
  data.forEach((item) => item.children && sortTreeData(item.children));
}

function computedStyle(type) {
  const commonStyle = {
    lineHeight: '24px',
    fontSize: '14px',
    marginBottom: '8px',
  };
  const styles = {
    H1: { textIndent: '1em' },
    H2: { textIndent: '2em' },
    H3: { textIndent: '3em' },
    H4: { textIndent: '4em' },
    H5: { textIndent: '5em' },
    H6: { textIndent: '6em' },
  };
  let style;
  style = styles[type] ? Object.assign(styles[type], commonStyle) : commonStyle;
  return style;
}

function scrollToPosition(id) {
  let position = offsetDomTop(document.getElementById(id));
  position.top = position.top - 82;
  document.getElementById(id)?.scrollIntoView(true);
}

// 格式化父节点，子节点
function formatNode(data, id) {
  let currentNode = getId(data, id);
  if (!currentNode) {
    return true;
  }
  parentNode.value = getParentId(data, id).reverse();
  currentReadInfo.value = parentNode.value.length
    ? JSON.parse(JSON.stringify(parentNode.value[parentNode.value.length - 1]))
    : {};
  currentReadInfo.value.fileContent = xssFilter(
    currentReadInfo.value.fileContent,
  );
}

function getParentId(list, id) {
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === id) {
      return [list[i]];
    }
    if (list[i].children) {
      let node = getParentId(list[i].children, id);
      if (node) {
        return node.concat(list[i]);
      }
    }
  }
}

function getId(list, id) {
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === id) {
      return [list[i]];
    }
    if (list[i].children) {
      let node = getParentId(list[i].children, id);
      if (node !== undefined) {
        return node;
      }
    }
  }
}

// 格式化文件树
function formatTreeData(data) {
  return data.map((item) => {
    return {
      ...item,
      label: item.fileName,
      children:
        item?.children && item?.children.length > 0
          ? formatTreeData(item.children)
          : '',
    };
  });
}

function isCurrentNode(data) {
  return data.id === currentReadInfo.value.id ? 'current-node' : '';
}

function filterNode(value, data) {
  if (!value) return true;
  return data.label.indexOf(value) !== -1;
}

// 拖动
function treeDrop(draggingNode, dropNode, dropType) {
  if (dropType === 'inner') {
    draggingNode.data.parentId = dropNode.data.id;
    defaultExpanded.value.push(dropNode.data.id);
  } else {
    draggingNode.data.parentId = dropNode.parent.data.id || '0';
  }
  moveFile();
}

// 移动文件
async function moveFile() {
  localSetNumber(treeData.value);
  const { sortData, updateIdData } = compareNodes();
  if (updateIdData.length) {
    const params = {
      id: updateIdData[0].id,
      parentId: updateIdData[0].parentId,
    };
    await updateHelpCenterParentId({
      data: { ...params },
    }).catch(() => [getFileTree()]);
  }
  await setNumber(sortData);
  oldTreeData.value = JSON.parse(JSON.stringify(treeData.value));
}

// 树结构扁平化
function readNodes(nodes = [], arr = []) {
  for (let item of nodes) {
    arr.push(item);
    if (item.children && item.children.length) {
      readNodes(item.children, arr);
    }
  }
  return arr;
}

// 数据比较
function compareNodes() {
  let selfTreeData = readNodes(treeData.value);
  let selfOldTreeData = readNodes(oldTreeData.value);
  let sortData = [];
  let updateIdData = [];
  selfOldTreeData.forEach((item) => {
    let sameIdData = selfTreeData.find((element) => element.id === item.id);
    if (sameIdData && item.number !== sameIdData.number) {
      sortData.push(sameIdData);
    }
    if (sameIdData && item.parentId !== sameIdData.parentId) {
      updateIdData.push(sameIdData);
    }
  });
  return { sortData, updateIdData };
}

// 数据重给序号
function localSetNumber(data = []) {
  data.forEach((item, index) => {
    item.number = `${index}`;
    item.children && localSetNumber(item.children);
  });
}

// 后台排序
async function setNumber(data) {
  if (data.length < 1) {
    return;
  }
  let ids = data.map((item) => {
    return { id: item.id, number: item.number };
  });
  await sortHelpCenterFile({ data: ids });
}

// 菜单点击
async function handleNodeClick(data) {
  source.value = 'documentation';
  if (data && data.id) {
    formatNode(treeData.value, data.id);
    // 获取fileContent
    await getWikiDetail(data);
    // 最近访问缓存
    browseHelpCenterHistory(
      {},
      {
        restfulParams: {
          wikiId: data.id,
        },
      },
    );
    getTocs();
    await router.push({ name: 'helpCenter', query: { id: data.id } });
  }
}

async function getWikiDetail(row) {
  const res = await queryWikiDetail({ params: { id: row.id } });
  const { code, data } = res;
  if (code === 200) {
    currentReadInfo.value.fileContent = xssFilter(data?.fileContent || '');
  }
}

// 获取右侧导航
function getTocs() {
  nextTick(() => {
    const aArr =
      markdown.value.$refs?.vShowContent?.querySelectorAll('a') || [];
    const selfTocs = [];
    for (let i = 0; i < aArr.length; i++) {
      if (aArr[i].id) {
        const href = aArr[i].id;
        const name = aArr[i].parentNode.innerText;
        const pNodeName = aArr[i].parentNode.nodeName;
        selfTocs.push({
          href: href,
          name: name,
          node: aArr[i].parentNode,
          pNodeName,
        });
      }
    }
    tocs.value = selfTocs;
  });
}

// 图片上传
async function imgAdd(pos, $file) {
  const fileSize = $file.size;
  if (fileSize > 1024 * 1024 * 16) {
    ElMessage.warning('仅支持上传16M以内的图片');
    return;
  }
  // 第一步.将图片上传到服务器.
  imageConversion.compressAccurately($file, 500).then((file) => {
    file = new File([file], $file.name, {
      type: file.type,
      lastModified: Date.now(),
    });
    let formdata = new FormData();
    formdata.append('imageFile', file);
    // 上传图片
    uploadHelpCenterImage({
      data: formdata,
      headers: { 'Content-Type': 'mutipart/form-data' },
    }).then((res) => {
      let url = '';
      const { data, msg, code } = res;
      if (code === 200) {
        url = data;
      } else {
        ElMessage({
          message: msg,
          type: 'error',
        });
      }
      const origin = location.origin;
      md.value.$img2Url(
        pos,
        `${origin}/gateway/openlibing-framework/manage/wiki/image/detail?url=${url}`,
      );
    });
  });
}

function imgClick(img) {
  imgPreview.value.imgUrl = img.src;
  imgPreview.value.show = true;
}

function listenScroll(e) {
  if (tocs.value.length > 0) {
    tocs.value.forEach((item, index, list) => {
      let scrollTop = e.target.scrollTop;
      if (
        index === 0 &&
        scrollTop >= item.node.screenY &&
        scrollTop < list[index + 1].scrollTop
      ) {
        item.isActive = true;
      } else if (
        index > 0 &&
        index < list.length - 1 &&
        scrollTop >= item.nodescrollTop &&
        scrollTop < list[index + 1].scrollTop
      ) {
        item.isActive = true;
      } else
        item.isActive =
          index === list.length - 1 && scrollTop >= item.node.offsetTop;
    });
  }
}

// 添加文件
function addTopFile(data) {
  currentEditorData.value = data ? data : {};
  currentHandle.value = !data ? 'addTopFile' : 'addChildFile';
  contentDialog.value = true;
}

// 编辑文件
function editFile() {
  currentHandle.value = 'updateFile';
  contentDialogInfo.value = JSON.parse(JSON.stringify(currentReadInfo.value));
  currentReadInfo.value.fileContent = xssFilter(
    currentReadInfo.value.fileContent,
  );
  contentDialog.value = true;
}

// 关闭富文本编辑弹框
function closeContentDialog() {
  contentDialogInfo.value = {};
  contentDialog.value = false;
}

// 提交文件编辑
async function sureSubmit() {
  switch (currentHandle.value) {
    case 'addChildFile': {
      await addFile();
      break;
    }
    case 'addTopFile': {
      await addFile();
      break;
    }
    case 'updateFile': {
      await updateFile();
      break;
    }
    default: {
      break;
    }
  }
}

// 新增页面
async function addFile() {
  if (
    deduplication(contentDialogInfo.value.fileName, currentEditorData.value)
  ) {
    ElMessage({
      message: '文件名已存在，请重新输入',
      type: 'error',
    });
    return;
  }
  let tempNumber;
  if (currentEditorData.value.id) {
    if (currentEditorData.value.children) {
      tempNumber = currentEditorData.value.children.length;
    } else {
      tempNumber = '0';
    }
  } else {
    tempNumber = treeData.value.length;
  }
  const params = {
    fileName: contentDialogInfo.value.fileName,
    fileContent: contentDialogInfo.value.fileContent || '',
    parentId: currentEditorData.value.id || '',
    number: tempNumber,
    type: 1,
  };
  try {
    // 新增文件请求
    await addHelpCenterFile({ data: { ...params } });
    closeContentDialog();
    await getFileTree();
    ElMessage({
      message: '新增文件成功',
      type: 'success',
    });
    defaultExpanded.value = [];
    defaultExpanded.value.push(currentEditorData.value.id);
  } catch (error) {
    throw new Error(error);
  }
}

// 文件名去重
function deduplication(name, currentData) {
  if (currentData.id) {
    let arr = Array.isArray(currentData.children) ? currentData.children : [];
    return arr.find((item) => item.fileName === name);
  } else {
    return treeData.value.find((item) => item.fileName === name);
  }
}

// 更新页面
async function updateFile() {
  if (
    isRepeat(contentDialogInfo.value.fileName) &&
    contentDialogInfo.value.fileName !== currentReadInfo.value.fileName
  ) {
    ElMessage({
      message: '存在同名文件，请重新输入',
      type: 'error',
    });
  }
  let data = {
    updateDate: dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss'),
  };
  try {
    // 提交修改
    await updateHelpCenterFile({
      data: { ...contentDialogInfo.value, ...data },
    });
    currentReadInfo.value = JSON.parse(JSON.stringify(contentDialogInfo.value));
    closeContentDialog();
    await getFileTree();
    ElMessage({
      message: '修改成功',
      type: 'success',
    });
    getTocs();
  } catch (err) {
    throw new Error(err);
  }
}

// 判断修改是否重名
function isRepeat(name) {
  let data;
  if (parentNode.value.length > 1) {
    data = parentNode.value[parentNode.value.length - 2].children.find(
      (item) => item.fileName === name,
    );
  } else {
    data = treeData.value.find((item) => item.fileName === name);
  }
  return data;
}

// 删除当前页面
function deleteCurrentFile(data) {
  currentEditorData.value = data;
  recycleDialog.value = true;
}

// 回收文件
async function sureRecycle() {
  let data = currentEditorData.value;
  let ids = getChildrenId(data);
  ids.push(currentEditorData.value.id);
  try {
    await deleteHelpCenterFile({ data: ids });
    recycleDialog.value = false;
    await getFileTree();
    await moveFile();
    formatNode(treeData.value, treeData.value[0].id);
    ElMessage({
      message: '删除成功',
      type: 'success',
    });
  } catch (err) {
    throw new Error(err);
  }
}

function getChildrenId(data) {
  let ids = [];
  for (let child of data?.children || []) {
    ids.push(child.id);
    if (child.children.length > 0) {
      ids = ids.concat(getChildrenId(child));
    }
  }
  return ids;
}

// 彻底删除文件
const sureDelete = async () => {
  let ids = deleteDialogInfo.value.map((item) => item.id);
  try {
    await deleteComplete({ data: ids });
    await openTag('recycleBin');
    deleteDialog.value = false;
    ElMessage({
      message: '删除成功',
      type: 'success',
    });
  } catch (error) {
    throw new Error(error);
  }
};
// 文件恢复目录
const recoverTreeData = () => {
  return [
    {
      label: '知识库',
      id: '0',
      children: treeData.value,
    },
  ];
};
// 取消分享
const cancelRecover = () => {
  recoverDialogInfo = {};
  recoverDialog.value = false;
};
// 确认恢复
const sureRecover = async () => {
  const node = recoverTree.value.getCurrentNode();
  if (node) {
    try {
      await restoreHelpCenterFile({
        data: { ids: recoverDialogInfo.fileIds, parentId: node.id },
      });
      await openTag('recycleBin');
      let index = node.children ? node.children.length : 0;
      let sortData = recoverDialogInfo.fileIds.map((item) => {
        return { id: item, number: index++ };
      });
      await setNumber(sortData);
      await getFileTree();
      ElMessage({
        message: '恢复成功',
        type: 'success',
      });
    } catch (error) {
      throw new Error(error);
    } finally {
      cancelRecover();
    }
  } else {
    ElMessage({
      message: '请先选择要恢复到的路径',
      type: 'success',
    });
  }
};

// 分享
function share() {
  let domUrl = document.createElement('input');
  domUrl.value =
    location.origin + location.pathname + `?id=${currentReadInfo.value.id}`;
  domUrl.id = 'creatDom';
  document.body.appendChild(domUrl);
  domUrl.select(); // 选择对象
  document.execCommand('Copy'); // 执行浏览器复制命令
  let creatDom = document.getElementById('creatDom');
  creatDom?.parentNode?.removeChild(creatDom);
  ElMessage({
    message: '分享链接已成功复制到剪切板',
    type: 'success',
  });
}
</script>

<style lang="less" scoped>
.documentation {
  background: #f5f5f5;
  height: 100%;
  padding: 5px;

  .wiki-main {
    background: #f5f5f5;
    height: 100%;
    width: 100%;
    display: flex;

    .left {
      text-overflow: ellipsis;
      white-space: nowrap;
      height: 100%;
      width: 256px;
      padding: 10px 0 10px;
      border-radius: 12px;
      background: #fff;
      margin-right: 10px;
      position: relative;

      .navigation {
        width: 100%;
        left: 0;
        padding-left: 12px;
      }

      .search {
        margin: 6px 18px 10px 8px;

        /deep/ .el-input-group__append {
          background: #4971ff;
          width: 32px;
          text-align: center;
          border-radius: 0 8px 8px 0;
        }

        /deep/ .el-button {
          width: 32px;
          padding: 0;
          color: #fff;
        }
      }

      .left-top {
        .source-title {
          font-size: 16px;
          line-height: 40px;
          cursor: pointer;
          display: flex;
          align-items: center;
          color: #333333;
          font-weight: 500;
          padding-left: 25px;

          .iconfont {
            width: 24px;
            text-align: center;
            font-size: 18px;
            margin-right: 16px;

            &.icon-liulan {
              font-size: 16px;
            }
          }

          &.active {
            color: #4971ff;
          }

          &:hover {
            color: #4971ff;
          }

          > img {
            width: 18px;
            margin: 0 16px 3px 30px;
          }
        }
      }

      .left-tree {
        padding-top: 10px;
        padding-left: 10px;
        height: calc(100% - 200px);
        overflow-y: auto;

        .el-tree {
          margin-right: 10px;
        }

        .add-button {
          width: 220px;
          height: 41px;
          line-height: 41px;
          background: #4971ff;
          border-radius: 8px;
          text-align: center;
          margin: 0 0 16px 6px;
          font-size: 16px;
          color: #fff;
          cursor: pointer;
        }

        .node {
          font-size: 14px;
          height: 40px;
          width: 100%;
          display: flex;
          justify-content: space-between;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          color: #333333;
          padding-left: 10px;
          border-radius: 4px;

          .node-label {
            line-height: 21px;
            padding-right: 10px;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
            display: flex;
            align-items: center;
            min-width: 0;

            > img {
              width: 15px;
              height: 18px;
              margin-right: 12px;
              margin-left: 8px;
              margin-bottom: 3px;
            }

            span {
              min-width: 0;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }

            .iconfont {
              margin-right: 6px;
            }
          }

          &.is-Top {
            font-size: 16px;

            > img {
              width: 20px;
              height: 20px;
            }

            .iconfont {
              color: #191a35;
            }
          }

          .handle {
            display: none;

            .action-more {
              padding-top: 13px;
            }
          }
        }

        .current-node {
          background: #f2f4fc;
        }

        .node:hover {
          .handle {
            display: block;
          }
        }
      }

      .menu > div {
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
    }

    .right {
      background: #fff;
      border-radius: 12px;
      width: calc(100% - 270px);
      padding: 20px 10px 0 0;
      height: 100%;
      position: relative;

      .right-header {
        width: 100%;
        padding: 0 20px;
        display: flex;
        justify-content: space-between;
        position: absolute;

        .breadcrumb-button {
          line-height: 21px;
          display: inline-block;
          white-space: nowrap;
          max-width: 200px;
          overflow: hidden;
          text-overflow: ellipsis;
          cursor: pointer;
          font-weight: bold;
          color: #4971ff;

          &.active {
            color: #000000;
            cursor: auto;
          }
        }

        .operation {
          flex-shrink: 1;
          display: flex;
          align-items: center;
          font-size: 14px;

          .operation-button {
            display: flex;
            align-items: center;
            cursor: pointer;
            margin-left: 30px;
            color: #000000;
            font-size: 14px;

            span {
              white-space: nowrap;
            }

            .iconfont {
              margin-right: 8px;
            }

            &:hover {
              color: #4971ff;
            }
          }

          .el-button {
            padding: 9px 12px;
            font-size: 14px;
          }
        }
      }

      .line {
        height: 3px;
        border-radius: 2px;
        background: gray;
        margin: 20px 0;
      }

      .file-content {
        margin-top: 70px;
        height: calc(100% - 70px);
        display: flex;
        justify-content: space-between;
        overflow-y: auto;

        .file-content-left {
          flex: 1;
          overflow-x: auto;
          padding: 0 20px;
        }

        .file-name {
          white-space: normal;
          font-size: 24px;
          font-weight: bold;
          margin: 2px 0 20px;
          color: #000000;
        }

        .file-info {
          font-size: 14px;
          margin-bottom: 20px;
          color: #999999;
          line-height: 20px;
          vertical-align: middle;
        }

        .child-table {
          .file-count {
            font-size: 18px;
            font-weight: bold;
            color: #000000;
            margin: 20px 0;
            display: flex;
            align-items: center;

            img {
              height: 20px;
              margin-right: 10px;
            }
          }
        }

        .pagination {
          display: flex;
          flex-direction: row-reverse;
          margin-top: 20px;
        }
      }

      .file-navigation-back {
        flex-shrink: 0;
        width: 230px;

        .file-navigation {
          overflow-y: auto;
          position: absolute;
          width: 230px;
          height: calc(100% - 90px);
          top: 90px;
          right: 10px;
          text-overflow: ellipsis;
          white-space: nowrap;
          padding-right: 10px;

          > div {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;

            a {
              color: #4971ff;
            }
          }

          .navigation-item {
            cursor: pointer;
            color: #4971ff;
            width: 100%;
          }
        }
      }
    }

    .empty {
      height: 100%;
      width: 100%;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;

      > p {
        padding-top: 20px;
        margin-bottom: 30px;
      }
    }
  }
}

.el-popover {
  min-width: 0;
}
</style>
<style lang="less">
.documentation {
  ul li {
    list-style-type: disc;
  }

  ol li {
    list-style-type: decimal;
  }

  .wiki-main {
    .left {
      .el-tree-node.is-current > .el-tree-node__content {
        background: transparent;
      }

      .el-tree-node:focus > .el-tree-node__content {
        background: transparent;
      }

      .el-tree-node__content {
        &:hover {
          .el-tree-node__expand-icon.el-icon-caret-right {
            color: #526ecc;

            &.is-leaf {
              color: transparent;
            }
          }

          color: #526ecc;
          background: transparent;

          .node {
            background-color: #f2f4fc;
          }
        }

        margin-bottom: 5px;
      }

      .el-tree-node__content {
        height: 40px !important;
      }
    }

    .recover-dialog {
      .node {
        display: flex;
        align-items: center;

        img {
          height: 18px;
        }
      }
    }
  }

  .svgIcon {
    width: 20px;
    height: 20px;
    vertical-align: -20px;
    fill: currentColor;
    overflow: hidden;
    margin-right: 10px;
  }

  &.cve-container {
    .cve-table .el-table__body-wrapper {
      max-height: calc(100vh - 305px);
    }
  }

  .markdown-body {
    h2,
    h3 {
      font-size: 18px;
      font-weight: bold;
      color: #000000;
      margin-bottom: 10px;
      border-bottom: none;
    }

    h1 {
      font-size: 20px;
      font-weight: bold;
      color: #000000;
      margin-bottom: 10px;
    }

    .fa-mavon-picture-o {
      .op-image {
        .dropdown-item:first-child {
          display: none !important;
        }
      }
    }
  }

  .v-note-wrapper .v-note-panel .v-note-show .v-show-content,
  .v-note-wrapper .v-note-panel .v-note-show .v-show-content-html {
    padding: 0;

    p {
      font-size: 14px;
    }
  }
}

.v-note-help-wrapper {
  z-index: 3000 !important;
}

.dialog-footer {
  text-align: center;
  margin-top: 20px;
}

.cve-container .cve-table .el-table__header tr th {
  background-color: #f2f5fc;
  border-right: 1px solid #eef0f1;
}
</style>
