<template>
  <div class="documentation cve-container">
    <div class="wiki-main">
      <div class="left">
        <div class="navigation">
          <div class="search">
            <el-input
              size="small"
              :placeholder="$t('platformRelease.keyword')"
              v-model="searchText"
              @change="search"
            >
              <el-button
                slot="append"
                @click="search"
                icon="el-icon-search"
              ></el-button>
            </el-input>
          </div>
          <div class="left-top">
            <div
              @click="openRecent"
              :class="['source-title', source === 'recent' ? 'active' : '']"
            >
              <i class="iconfont icon-liulan"></i>
              <span>{{ $t('title.RecentBrowsing') }}</span>
            </div>
            <div
              @click="openMyCreate"
              :class="['source-title', source === 'myCreate' ? 'active' : '']"
            >
              <i class="iconfont icon-wochuangjiande"></i><span>{{ $t('title.ICreated') }}</span>
            </div>
            <div
              @click="openRecycleBin"
              :class="['source-title', source === 'recycleBin' ? 'active' : '']"
            >
              <i class="iconfont icon-huishouzhan"></i><span>{{ $t('title.RecycleBin') }}</span>
            </div>
          </div>
        </div>
        <div class="left-tree">
          <p class="add-button" v-if="!canHandle('release_note:add')" @click="addTopFile">+{{ $t('ruleConfigure.add') }}</p>
          <el-tree
            ref="elTree"
            :data="treeData"
            :default-expand-all="expand"
            node-key="id"
            :expand-on-click-node="false"
            :default-expanded-keys="defaultExpanded"
            :filter-node-method="filterNode"
            @node-drop="treeDrop"
            :draggable="!canHandle('release_note')"
            class="el-tree"
          >
            <div
              :class="[
                'node',
                isCurrentNode(data),
                node.level === 1 ? 'is-Top' : ''
              ]"
              slot-scope="{ data, node }"
              @click="handleNodeClick(data)"
            >
              <div :title="data.label" class="node-label">
                <i v-if="node.level === 1" class="iconfont icon-gongneng"></i>
                <i v-else class="iconfont icon-wenjian1"></i>
                <span v-html="xssFilter(formartText(data.label))"></span>
              </div>
              <div v-if="!canHandle('release_note:add') || !canHandle('release_note:delete')" class="handle" @click.stop>
                <el-dropdown
                  @command="handleFolder"
                  trigger="click"
                >
                  <span>
                    <i
                      class="el-icon-more more-action"
                      style="line-height:40px;transform: rotate(90deg);"
                    ></i>
                  </span>
                  <el-dropdown-menu slot="dropdown">
                    <el-dropdown-item
                      v-if="!canHandle('release_note:add')"
                      :command="beforeHandleFolder('addChildFile', data)"
                      >{{ $t('title.AddSubPages') }}</el-dropdown-item
                    >
                    <el-dropdown-item
                      v-if="!canHandle('release_note:delete')"
                      :command="beforeHandleFolder('recycleFile', data)"
                      >{{ $t('platformRelease.delete') }}</el-dropdown-item
                    >
                  </el-dropdown-menu>
                </el-dropdown>
              </div>
            </div>
          </el-tree>
        </div>
      </div>
      <div class="right" v-if="currentReadInfo.id" :key="currentReadInfo.id">
        <div class="right-header">
          <el-breadcrumb
            separator-class="el-icon-arrow-right"
            style="margin-top:10px"
          >
            <el-breadcrumb-item v-for="item in parentNode" :key="item.id">
              <span
                :title="item.fileName"
                :class="[
                  'breadcrumb-button',
                  item.id === currentReadInfo.id ? 'active' : ''
                ]"
                @click="lineClick(item)"
                >{{ item.fileName }}</span
              >
            </el-breadcrumb-item>
          </el-breadcrumb>
          <div class="operation">
            <template v-if="source === 'documentation'">
              <el-button type="primary" v-if="!canHandle('release_note:update')" @click="editFile">{{ $t('platformRelease.edit') }}</el-button>
              <p class="operation-button" v-if="!canHandle('release_note:delete')" @click="deleteCurrentFile">
                <i class="iconfont icon-shanchu"></i>
                <span>{{ $t('platformRelease.delete') }}</span>
              </p>
              <p type="text" v-if="!canHandle('release_note:download')" @click="exportFile" class="operation-button">
                <i class="iconfont icon-daochu1"></i>
                <span>{{ $t('common.exportRuleSet') }}</span>
              </p>
              <p type="text" v-if="!canHandle('release_note:share')" @click="share" class="operation-button">
                <i class="iconfont icon-fenxiang"></i>
                <span>{{ $t('title.Share') }}</span>
              </p>
            </template>
            <el-button
              v-if="
                source === 'recycleBin' && parentNode.length <= 1 && !canHandle('release_note:recover')
              "
              type="primary"
              @click="multipleRecover"
              :disabled="!multipleSelection.length"
              >{{ $t('title.BatchRecovery') }}</el-button
            >
            <el-button
              v-if="
                source === 'recycleBin' && parentNode.length <= 1 && !canHandle('release_note:delete')
              "
              @click="multipleDelete"
              :disabled="!multipleSelection.length"
              >{{ $t('platformRelease.deleteItems') }}</el-button
            >
          </div>
        </div>
        <div class="file-content">
          <div class="file-content-left cve-table" @scroll="listenScroll">
            <template
              v-if="source === 'documentation' || parentNode.length > 1"
            >
              <div class="file-name">
                {{ currentReadInfo.fileName }}
              </div>
              <div class="file-info">
                <p>
                  {{ currentReadInfo.createName }} {{ $t('title.CreatedOn') }} {{
                    currentReadInfo.createDate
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
                    stripIgnoreTagBody: ['script']
                  }"
                  ref="markdown"
                ></mavon-editor>
              </div>
            </template>
            <template v-if="source === 'documentation'">
              <div
                v-if="
                  Array.isArray(currentReadInfo.children) &&
                    currentReadInfo.children.length
                "
                class="child-table"
              >
                <div class="file-count">
                  <img src="@/majun/src/assets/images/documentation/树文件.png" alt="" />
                  <span
                    >{{ $t('title.Subfiles') }}({{ currentReadInfo.children.length }})</span
                  >
                </div>
                <el-table border :data="currentReadInfo.children">
                  <template slot="empty">
                    <Empty />
                  </template>
                  <el-table-column :label="$t('staticCheck.file')" show-overflow-tooltip>
                    <template slot-scope="scope">
                      <div
                        @click="lineClick(scope.row)"
                        style="display:flex;algin-items:center;overflow:hidden; text-overflow:ellipsis;cursor:pointer"
                      >
                        <img
                          src="@/majun/src/assets/images/documentation/文件图标.png"
                          alt=""
                          style="width:22px;height:25px;margin-right:10px"
                        />
                        <span style="overflow:hidden; text-overflow:ellipsis">{{
                          scope.row.fileName || "--"
                        }}</span>
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column :lable="$t('CVETable.date')">
                    <template slot-scope="scope">
                      <div>
                        {{ scope.row.createDate }}
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column :lable="$t('vulnerabilityScanning.creator')">
                    <template slot-scope="scope">
                      <div>
                        {{ scope.row.createName }}
                      </div>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </template>
            <template v-else-if="parentNode.length === 1">
              <el-table
                :key="source"
                border
                :data="currentReadInfo.children || []"
                @selection-change="handleSelectionChange"
              >
                <template slot="empty">
                  <Empty />
                </template>
                <el-table-column
                  v-if="source === 'recycleBin' && !canHandle('release_note')"
                  type="selection"
                  width="70"
                ></el-table-column>
                <el-table-column  :lable="$t('platformRelease.fileName')" show-overflow-tooltip>
                  <template slot-scope="scope">
                    <div
                      style="display:flex;algin-items:center;overflow:hidden; text-overflow:ellipsis"
                    >
                      <img
                        src="@/majun/src/assets/images/documentation/文件图标.png"
                        alt=""
                        style="width:22px;height:25px;margin-right:10px"
                      />
                      <span style="overflow:hidden; text-overflow:ellipsis">{{
                        scope.row.fileName || "--"
                      }}</span>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column :lable="$t('CVETable.date')">
                  <template slot-scope="scope">
                    <div>
                      {{ scope.row.createDate }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column :lable="$t('vulnerabilityScanning.creator')">
                  <template slot-scope="scope">
                    <div>
                      {{ scope.row.createName }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column :lable="$t('platformRelease.operation')">
                  <template slot-scope="scope">
                    <el-button
                      type="text"
                      @click="lineClick(scope.row, scope.$index)"
                      >{{ $t('staticCheck.list.detail') }}</el-button
                    >
                    <template v-if="source === 'myCreate' && !canHandle('release_note:delete')">
                      <el-button type="text" @click="lineRecycle(scope.row)"
                        >{{ $t('platformRelease.delete') }}</el-button
                      >
                    </template>
                    <template v-if="source === 'recycleBin'">
                      <el-button v-if="!canHandle('release_note:recover')" type="text" @click="lineRecover(scope.row)"
                        >{{ $t('title.restore') }}</el-button
                      >
                      <el-button v-if="!canHandle('release_note:delete')" type="text" @click="lineDelete(scope.row)"
                        >{{ $t('title.CompletelyDelete') }}</el-button
                      >
                    </template>
                  </template>
                </el-table-column>
              </el-table>
              <el-pagination
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
                :current-page="pageNum"
                :page-sizes="[10, 20, 50, 100]"
                :page-size="pageSize"
                :total="total"
                background
                layout="total ,sizes, prev, pager, next , jumper"
                class="pagination"
              >
              </el-pagination>
            </template>
            <div style="height:30px;width:100%"></div>
          </div>
          <div
            class="file-navigation-back"
            v-if="
              (source === 'documentation' || parentNode.length > 1) &&
                tocs.length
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
                    'current-navigation': false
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
      <div class="right" v-else>
        <div class="right-header">
          <el-breadcrumb
            separator-class="el-icon-arrow-right"
            style="margin-top:10px"
          >
            <el-breadcrumb-item v-for="item in parentNode" :key="item.id">
              <span
                :class="[
                  'breadcrumb-button',
                  item.id === currentReadInfo.id ? 'active' : ''
                ]"
                @click="lineClick(item)"
                >{{ item.fileName }}</span
              >
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="empty">
          <img src="@/majun/src/assets/images/no-data.png" alt="" />
          <p>{{ $t('title.deleteTip') }}</p>
        </div>
        <div style="height:30px;width:100%"></div>
      </div>
    </div>
    <div class="content-dialog">
      <Dialog
        top="4vh"
        key="contentDialog"
        :showDialog="contentDialog"
        width="1400px"
        @close="closeContentDialog"
        :title="currentHandle === 'updateFile' ? $t('title.ModifyingDocuments') : $t('title.CreateNewDocument')"
        @cancelClick="closeContentDialog"
        @confirmClick="sureSubmit"
      >
        <div class="content-dialog">
          <el-form
            label-position="left"
            label-width="auto"
            class="title"
            ref="mdForm"
            :title="$t('title.AddSubPages')"
          >
            <el-form-item :label="$t('workbench.title')">
              <el-input
                maxlength="30"
                show-word-limit
                v-model="contentDialogInfo.fileName"
                :placeholder="$t('title.ModifyingDocuments')"
              >
              </el-input>
            </el-form-item>
            <el-form-item :label="$t('title.content')">
              <mavon-editor
                :language="lang"
                style="height:600px"
                v-model="contentDialogInfo.fileContent"
                :toolbars="toolbars"
                font-size="16px"
                ref="md"
                @imgAdd="$imgAdd"
                @imgDel="$imgDel"
                :ishljs="true"
                :imageClick="imgClick"
                :xssOptions="{
                  whiteList: whiteListObj,
                  stripIgnoreTag: true,
                  stripIgnoreTagBody: ['script']
                }"
              />
            </el-form-item>
          </el-form>
        </div>
      </Dialog>
    </div>
    <div class="recover-dialog">
      <Dialog
        key="recoverDialog"
        :title="$t('title.FileRecovery')"
        :showDialog="recoverDialog"
        width="600px"
        :destroy-on-close="true"
        @cancelClick="cancelRecover"
        @close="cancelRecover"
        @confirmClick="sureRecover"
      >
        <div class="tree" style="height:300px;overflow-y: auto;">
          <el-tree
            :data="recoverTreeData()"
            node-key="id"
            :expand-on-click-node="false"
            :highlight-current="true"
            ref="recoverTree"
          >
            <div
              class="node"
              :style="{ display: 'flex', alignItems: 'center' }"
              slot-scope="{ data }"
            >
              <img
                style="height: 18px;margin:0 6px 2px 0"
                src="@/majun/src/assets/images/documentation/恢复文件夹.svg"
                alt=""
              />
              <span>
                {{ data.label }}
              </span>
            </div>
          </el-tree>
        </div>
      </Dialog>
    </div>
    <div class="export-dialog">
      <Dialog
        key="exportDialog"
        :showDialog="exportDialog"
        width="400px"
        @close="closeExportDialog"
        :title="$t('title.ExportDocument')"
        @cancelClick="closeExportDialog"
        @confirmClick="sureExport"
      >
        <div
          style="margin-bottom:30px;display:flex;align-items:center;flex-direction:column;justify-content:center"
        >
          <p style="margin:10px 0 20px" class="txt">
            {{ $t('title.plzEnterMarkdownContent') }}
          </p>
          <div>
            <el-radio v-model="exportDialogInfo.radio" label="single"
              >{{ $t('title.single') }}</el-radio
            >
            <el-radio v-model="exportDialogInfo.radio" label="all"
              >{{ $t('CVETable.all') }}</el-radio
            >
          </div>
        </div>
      </Dialog>
    </div>
    <div class="recycle-dialog">
      <Dialog
        key="recycleDialog"
        :showDialog="recycleDialog"
        width="400px"
        :title="$t('platformRelease.deletePrompt')"
        @cancelClick="recycleDialog = false"
        @close="recycleDialog = false"
        @confirmClick="sureRecycle"
      >
        <div
          style="display:flex;align-items:center;justify-content:center;height: 60px;"
        >
          <img src="@/majun/src/assets/images/documentation/灯泡.png" alt="" />
          <span class="txt">{{ $t('platformRelease.deleteConfirm') }}</span>
        </div>
      </Dialog>
    </div>
    <div class="delete-dialog">
      <Dialog
        key="deleteDialog"
        :showDialog="deleteDialog"
        width="400px"
        :title="$t('platformRelease.deletePrompt')"
        @close="deleteDialog = false"
        @cancelClick="deleteDialog = false"
        @confirmClick="sureDelete"
      >
        <div
          style="display:flex;align-items:center;justify-content:center;height: 60px;"
        >
          <img src="@/majun/src/assets/images/documentation/灯泡.png" alt="" />
          <span class="txt">{{ $t('title.ConfirmPermanentDeletion') }}</span>
        </div>
      </Dialog>
      <img-preview
        :url="imgPreview.imgUrl"
        :show.sync="imgPreview.show"
      ></img-preview>
    </div>
  </div>
</template>

<script>
import { mavonEditor } from 'mavon-editor'
import JSZip from 'jszip'
import { saveAs } from 'file-saver'
import * as imageConversion from 'image-conversion'
import { formatTime } from '@/majun/src/filters/filters'
import ImgPreview from '@/majun/src/components/ImgPreview.vue'
import Empty from '@/majun/src/components/Empty.vue'
import {
  uploadImg,
  addFile,
  deleteFile,
  updateFile,
  getFile,
  getFileTree,
  addFileHistory,
  getRecent,
  recoverFile,
  setNumber
} from '@/majun/src/api/file'
import { getCommunityAndDomain } from '@/majun/src/api/system'
import { basicFramework } from '@/majun/src/api/apiConfig'
import Dialog from './Dialog.vue'
import { offsetDomTop, whiteListObj } from '@/majun/src/utils/until'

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
  navigation: true // 导航目录
}
const recycleBinData = [
  {
    label: '回收站',
    value: 'public',
    fileName: '回收站',
    id: '回收站',
    children: []
  }
]
const recentData = [
  {
    label: '最近浏览',
    value: 'public',
    fileName: '最近浏览',
    id: '最近浏览',
    children: []
  }
]
const myCreateData = [
  {
    label: '我创建的',
    value: 'public',
    fileName: '我创建的',
    id: '我创建的',
    children: []
  }
]
export default {
  watch: {
    currentReadInfo: {
      deep: true,
      handler () {
        this.$nextTick(() => {
          const aArr = this.$refs.markdown
            ? this.$refs.markdown.$refs.vShowContent.querySelectorAll('a')
            : []
          const tocs = []
          for (let i = 0; i < aArr.length; i++) {
            if (aArr[i].id) {
              const href = aArr[i].id
              const name = aArr[i].parentNode.innerText
              const pNodeName = aArr[i].parentNode.nodeName
              tocs.push({
                href: href,
                name,
                node: aArr[i].parentNode,
                pNodeName
              })
            }
          }
          this.tocs = tocs
          if (this.linkName) {
            this.formatActiveNode(this.linkName)
          }
        })
      }
    }
  },
  computed: {
    lang () {
      return 'zh'
    },
    prop () {
      let data = {
        subfield: false, // 单双栏模式
        defaultOpen: 'preview', // edit： 默认展示编辑区域 ， preview： 默认展示预览区域
        editable: false,
        toolbarsFlag: false,
        scrollStyle: true
      }
      return data
    }
  },
  components: {
    ImgPreview,
    mavonEditor,
    Dialog,
    Empty
  },
  data () {
    return {
      whiteListObj,
      tocs: [],
      imgPreview: { imgUrl: '', show: false },
      source: 'documentation', // 回收站 我的创建 最近浏览 用户指南
      defaultExpanded: [],
      contentDialog: false,
      contentDialogInfo: {
        fileName: '',
        fileContent: ''
      },
      recoverDialog: false,
      recoverDialogInfo: {
        fileIds: [],
        fileFolderParentId: ''
      },
      exportDialog: false,
      exportDialogInfo: { radio: 'single' },
      deleteDialog: false,
      deleteDialogInfo: [],
      recycleDialog: false,
      multipleSelection: [],
      pageSize: 10,
      pageNum: 1,
      total: 0,
      searchText: '',
      confirmSearchText: '',
      currentEditorData: {},
      currentHandle: '',
      currentReadInfo: {},
      currentNode: {},
      parentNode: [],
      childNode: [],
      toolbars: toolbars,
      collection: 'true',
      currentSelect: '',
      expand: false,
      activeName: 'first',
      visible: false,
      recycleBinData,
      recentData,
      myCreateData,
      treeData: [],
      oldTreeData: [],
      linkName: ''
    }
  },
  methods: {
    computedStyle (type) {
      const commonSyle = {
        lineHeight: '24px',
        fontSize: '14px',
        marginBottom: '8px'
      }
      const styles = {
        H1: { textIndent: '1em' },
        H2: { textIndent: '2em' },
        H3: { textIndent: '3em' },
        H4: { textIndent: '4em' },
        H5: { textIndent: '5em' },
        H6: { textIndent: '6em' }
      }
      const Style = styles[type]
        ? Object.assign(styles[type], commonSyle)
        : commonSyle
      return Style
    },
    formatActiveNode (linkName) {
      const tocs = this.tocs
      const reg = /\s+/g
      const tmp = tocs.find(toc =>
        toc.name.replace(reg, '').includes(linkName.replace(reg, ''))
      )
      if (tmp) {
        setTimeout(() => {
          this.scrollToPosition(tmp.href)
        }, 200)
      } else {
        this.$message.warning('请确定修复指南章节名是否正确！')
      }
      this.linkName = ''
    },
    scrollToPosition (id) {
      var position = offsetDomTop(document.getElementById(id))
      // 80是因为有着导航条的高度
      position.top = position.top - 80
      // document 和 this.$el 都可以
      document.getElementById(id).scrollIntoView(true)
    },
    imgClick (img) {
      this.imgPreview.imgUrl = img.src
      this.imgPreview.show = true
    },
    // 拖动
    treeDrop (draggingNode, dropNode, dropType, ev) {
      if (dropType === 'inner') {
        draggingNode.data.fileFolderParentId = dropNode.data.id
        this.defaultExpanded.push(dropNode.data.id)
      } else {
        draggingNode.data.fileFolderParentId = dropNode.parent.data.id || '0'
      }
      this.moveFile()
    },
    async moveFile () {
      this.localSetNumber(this.treeData)
      const { sortData, updatepIdData } = this.compareNodes()
      this.setNumber(sortData)
      if (updatepIdData.length) {
        await recoverFile({
          fileIds: updatepIdData[0].id,
          fileFolderParentId: updatepIdData[0].fileFolderParentId
        })
      }
      await this.setNumber(sortData)
      this.oldTreeData = JSON.parse(JSON.stringify(this.treeData))
    },
    // 树结构扁平化
    readNodes (nodes = [], arr = []) {
      for (let item of nodes) {
        arr.push(item)
        if (item.children && item.children.length) {
          this.readNodes(item.children, arr)
        }
      }
      return arr
    },
    // 数据比较
    compareNodes () {
      let treeData = this.readNodes(this.treeData)
      let oldTreeData = this.readNodes(this.oldTreeData)
      let sortData = []
      let updatepIdData = []
      oldTreeData.forEach(item => {
        let sameIdData = treeData.find(element => element.id === item.id)
        if (sameIdData && item.number !== sameIdData.number) {
          sortData.push(sameIdData)
        }
        if (
          sameIdData &&
          item.fileFolderParentId !== sameIdData.fileFolderParentId
        ) {
          updatepIdData.push(sameIdData)
        }
      })
      return { sortData, updatepIdData }
    },
    // 数据重给序号
    localSetNumber (data = []) {
      data.forEach((item, index) => {
        item.number = `${index}`
        item.children && this.localSetNumber(item.children)
      })
    },
    // 后台排序
    async setNumber (data) {
      await setNumber({
        serialNumberModel: data.map(item => {
          return { fileId: item.id, number: item.number }
        })
      })
    },
    // 搜索
    search () {
      this.$refs.elTree.filter(this.searchText)
      this.confirmSearchText = this.searchText
    },
    filterNode (value, data) {
      if (!value) return true
      return data.label.indexOf(value) !== -1
    },
    formartText (text) {
      let str = this.confirmSearchText
        ? text.replace(
          this.confirmSearchText,
          `<span style="color:#4971ff;font-weight:bold">${this.confirmSearchText}</span>`
        )
        : text
      return `<span>${str}</span>`
    },
    // 分页
    handleSizeChange (val) {
      this.pageNum = 1
      this.pageSize = val
      this.getPageFile()
    },
    handleCurrentChange (val) {
      this.pageNum = val
      this.getPageFile()
    },
    getPageFile () {
      switch (this.source) {
        case 'myCreate': {
          this.openMyCreate()
          break
        }
        case 'recycleBin': {
          this.openRecycleBin()
          break
        }
        case 'recent': {
          this.openRecent()
        }
      }
    },

    exportFile () {
      this.exportDialog = true
    },
    closeExportDialog () {
      this.exportDialogInfo.radio = 'single'
      this.exportDialog = false
    },
    sureExport () {
      if (this.exportDialogInfo.radio === 'single') {
        let str = new Blob([this.currentReadInfo.fileContent || ''], {
          type: 'text/plaincharset=utf-8'
        })
        saveAs(str, `${this.currentReadInfo.fileName || '未命名'}.md`)
      } else {
        this.exportZip()
      }
      this.exportDialog = false
    },
    createTree (data, pfolder) {
      data.forEach(item => {
        pfolder.file(`${item.fileName || '未命名'}.md`, item.fileContent || '')
        if (Array.isArray(item.children) && item.children.length) {
          let folder = pfolder.folder(item.fileName || '未命名')
          this.createTree(item.children, folder)
        }
      })
    },
    exportZip () {
      const zip = new JSZip()
      this.createTree([this.currentReadInfo], zip)
      zip
        .generateAsync({
          type: 'blob'
        })
        .then(blob => {
          saveAs(blob, `${this.currentReadInfo.fileName}.zip`)
          this.exportDialog = false
        })
        .catch(() => {
          this.$message({ message: '导出失败', type: 'error' })
        })
    },
    // 点击面包屑 点击表格
    async lineClick (row, index) {
      let treeData
      switch (this.source) {
        case 'documentation': {
          treeData = this.treeData
          this.$router.push({
            path: `/documentation/${row.id}`
          })
          break
        }
        case 'myCreate': {
          treeData = this.myCreateData
          break
        }
        case 'recycleBin': {
          treeData = this.recycleBinData
          break
        }
        case 'recent': {
          if (!row.id) {
            const { result } = await getFile({
              id: row.fileId,
              del: true,
              pageSize: 100,
              pageNum: 1
            })
            this.recentData[0].children[index] = {
              ...this.recentData[0].children[index],
              ...result.wikiFileModels[0]
            }
            row.id = this.recentData[0].children[index].id
          }
          treeData = this.recentData
        }
      }
      this.formatNode(treeData, row.id)
    },
    // 表格操作
    async lineRecycle (row) {
      this.currentEditorData = row
      await this.recycleFile(row)
    },
    lineRecover (row) {
      this.recoverDialogInfo.fileIds = [row.id]
      this.recoverDialog = true
    },
    lineDelete (row) {
      this.deleteDialogInfo = [row]
      this.deleteDialog = true
    },
    // 批量操作
    handleSelectionChange (val) {
      this.multipleSelection = val
    },
    multipleRecover () {
      this.recoverDialogInfo.fileIds = this.multipleSelection.map(
        item => item.id
      )
      this.recoverDialog = true
    },
    multipleDelete () {
      this.deleteDialogInfo = this.multipleSelection
      this.deleteDialog = true
    },
    clearSelect () {
      this.multipleSelection = []
    },
    getParentId (list, id) {
      for (let i = 0; i < list.length; i++) {
        if (list[i].id === id) {
          return [list[i]]
        }
        if (list[i].children) {
          let node = this.getParentId(list[i].children, id)
          if (node) {
            return node.concat(list[i])
          }
        }
      }
    },
    getId (list, id) {
      for (let i = 0; i < list.length; i++) {
        if (list[i].id === id) {
          return [list[i]]
        }
        if (list[i].children) {
          let node = this.getParentId(list[i].children, id)
          if (node !== undefined) {
            return node
          }
        }
      }
    },
    getNodeId (list, newNodeId = []) {
      const keys = Object.keys(list)
      keys.forEach(i => {
        newNodeId.push(list[i])
        if (list[i].children) {
          this.getNodeId(list[i].children, newNodeId)
        }
      })
      return newNodeId
    },
    resetPage () {
      this.pageSize = 10
      this.pageNum = 1
      this.total = 0
    },
    // 最近浏览
    async openRecent () {
      this.source === 'recent' || this.resetPage()
      this.source = 'recent'
      try {
        await this.getRecent()
      } catch (error) {
        throw new Error(error)
      } finally {
        this.formatNode(this.recentData, '最近浏览')
      }
    },
    // 我创建的
    async openMyCreate () {
      this.source === 'myCreate' || this.resetPage()
      this.source = 'myCreate'
      try {
        this.myCreateData[0].children = await this.getFile({
          createId: '1',
          del: true
        })
      } catch (error) {
        throw new Error(error)
      } finally {
        this.formatNode(this.myCreateData, '我创建的')
      }
    },
    // 回收站
    async openRecycleBin () {
      this.source === 'recycleBin' || this.resetPage()
      this.source = 'recycleBin'
      try {
        this.recycleBinData[0].children = await this.getFile({ del: false })
      } catch (err) {
        throw new Error(err)
      } finally {
        this.formatNode(this.recycleBinData, '回收站')
      }
    },
    // 分享
    share () {
      var domUrl = document.createElement('input')
      domUrl.value = location.href
      domUrl.id = 'creatDom'
      document.body.appendChild(domUrl)
      domUrl.select() // 选择对象
      document.execCommand('Copy') // 执行浏览器复制命令
      let creatDom = document.getElementById('creatDom')
      creatDom.parentNode.removeChild(creatDom)
      this.$message({
        message: '分享链接已成功复制到剪切板',
        type: 'success'
      })
    },
    // 是否当前节点
    isCurrentNode (data) {
      return data.id === this.currentReadInfo.id &&
        this.source === 'documentation'
        ? 'current-node'
        : ''
    },
    closeDialog () {},
    // 关闭编辑弹窗
    closeContentDialog () {
      this.contentDialogInfo = {}
      this.contentDialog = false
    },
    // 提交修改
    async sureSubmit () {
      switch (this.currentHandle) {
        case 'addChildFile': {
          await this.addFile()
          break
        }
        case 'addTopFile': {
          await this.addFile()
          break
        }
        case 'updateFile': {
          await this.updateFile()
        }
      }
    },
    // 文件恢复目录
    recoverTreeData () {
      return [
        {
          label: '知识库',
          id: '0',
          children: this.treeData
        }
      ]
    },
    recoverCurrentNode () {
      return this.$refs.recoverTree.getCurrentNode()
    },
    // 确认恢复
    async sureRecover () {
      const node = this.$refs.recoverTree.getCurrentNode()
      if (node) {
        try {
          await recoverFile({
            fileIds: this.recoverDialogInfo.fileIds,
            fileFolderParentId: node.id
          })
          await this.openRecycleBin()
          let index = node.children ? node.children.length : 0
          let sortData = this.recoverDialogInfo.fileIds.map(item => {
            return { id: item, number: index++ }
          })
          await this.setNumber(sortData)
          await this.getFileTree()
          this.$message({ message: '恢复成功', type: 'success' })
        } catch (error) {
          throw new Error(error)
        } finally {
          this.cancelRecover()
        }
      } else {
        this.$message({ message: '请先选择要恢复到的路径', type: 'error' })
      }
    },
    cancelRecover () {
      this.recoverDialogInfo = {}
      this.recoverDialog = false
    },

    // 删除文件
    async sureDelete (row) {
      let fileIds = []
      let fileNames = []
      this.deleteDialogInfo.forEach(item => {
        fileIds.push(item.id)
        fileNames.push(item.fileName)
      })
      try {
        await deleteFile({ fileIds, remark: `彻底删除《${fileNames.join(',')}》` })
        this.resetPage()
        await this.openRecycleBin()
        await this.getFileTree()
        this.deleteDialog = false
        this.$message({ message: this.$t('ruleConfigure.DeleteSuccessfully'), type: 'success' })
        row && this.openMyCreate()
      } catch (error) {
        throw new Error(error)
      }
    },

    // 添加浏览记录
    addFileHistory (fileName, fileId, createDate, createName) {
      let data = {
        browsingFiles: [{ fileName, fileId, createDate, createName }]
      }
      addFileHistory(data)
    },
    // 获取最近浏览
    async getRecent () {
      const { result } = await getRecent({
        pageSize: this.pageSize,
        pageNum: this.pageNum
      })
      this.total = result.browsingFiles.length
      this.recentData[0].children = result.browsingFiles.splice(
        (this.pageNum - 1) * this.pageSize,
        this.pageSize
      )
    },
    async getFile (data) {
      const { result } = await getFile({
        ...data,
        pageSize: this.pageSize,
        pageNum: this.pageNum
      })
      this.total = result.count
      return result.wikiFileModels
    },
    // 获取文件树数据
    async getFileTree (del = true) {
      const { result } = await getFileTree({ del })
      this.treeData = this.formatTreeData(result)
      this.sortTreeData(this.treeData)
      this.oldTreeData = JSON.parse(JSON.stringify(this.treeData))
    },
    sortTreeData (data) {
      data.sort((a, b) => a - b)
      data.forEach(item => item.children && this.sortTreeData(item.children))
    },
    // 格式化文件树
    formatTreeData (data) {
      if (Array.isArray(data) && data.length) {
        return data.map(item => {
          return {
            ...item,
            label: item.fileName,
            children: this.formatTreeData(item.children)
          }
        })
      } else {
        return []
      }
    },
    // 文件名去重
    deduplication (name, currentData) {
      if (currentData.id) {
        let arr = Array.isArray(currentData.children)
          ? currentData.children
          : []
        return arr.find(item => item.fileName === name)
      } else {
        return this.treeData.find(item => item.fileName === name)
      }
    },
    // 新增文件
    async addFile () {
      if (
        this.deduplication(
          this.contentDialogInfo.fileName,
          this.currentEditorData
        )
      ) {
        this.$message({ message: '文件名已存在，请重新输入', type: 'error' })
        return
      }
      const data = {
        fileName: this.contentDialogInfo.fileName,
        fileContent: this.contentDialogInfo.fileContent,
        fileFolderParentId: this.currentEditorData.id || 0,
        number: this.currentEditorData.id
          ? this.currentEditorData.children
            ? this.currentEditorData.children.length
            : '0'
          : this.treeData.length,
        remark: `新增《${this.contentDialogInfo.fileName}》`
      }
      try {
        await addFile(data)
        this.closeContentDialog()
        await this.getFileTree()
        this.$message({ message: '新增成功', type: 'success' })
        this.defaultExpanded.push(this.currentEditorData.id)
      } catch (error) {
        throw new Error(error)
      }
    },
    // 判断修改是否重名
    isRepeat (name) {
      let data = ''
      if (this.parentNode.length > 1) {
        data = this.parentNode[this.parentNode.length - 2].children.find(
          item => item.fileName === name
        )
      } else {
        data = this.treeData.find(item => item.fileName === name)
      }
      return data
    },
    // 修改文件内容
    async updateFile () {
      if (
        this.isRepeat(this.contentDialogInfo.fileName) &&
        this.contentDialogInfo.fileName !== this.currentReadInfo.fileName
      ) {
        this.$message({ message: '存在同名文件，请重新输入', type: 'error' })
        return
      }
      let data = {
        updateDate: formatTime(new Date()),
        remark: `修改《${this.contentDialogInfo.fileName}》`
      }
      try {
        await updateFile({ ...this.contentDialogInfo, ...data })

        this.currentReadInfo = JSON.parse(
          JSON.stringify(this.contentDialogInfo)
        )
        this.closeContentDialog()
        await this.getFileTree()
        this.$message({ message: this.$t('ruleConfigure.ModifiedSuccessfully'), type: 'success' })
      } catch (err) {
        throw new Error(err)
      }
    },
    // 添加文件
    addTopFile () {
      this.currentEditorData = {}
      this.currentHandle = 'addTopFile'
      this.contentDialog = true
    },
    // 编辑文件
    editFile () {
      this.currentHandle = 'updateFile'
      this.contentDialogInfo = JSON.parse(JSON.stringify(this.currentReadInfo))
      this.contentDialog = true
    },
    // 回收文件
    async sureRecycle (data) {
      try {
        await updateFile({
          ...this.currentEditorData,
          del: false,
          remark: `将《${this.contentDialogInfo.fileName}》放入回收站`
        })
        await this.getFileTree()
        this.moveFile()
        if (
          this.currentReadInfo.id === this.currentEditorData.id &&
          this.source === 'documentation'
        ) {
          this.formatNode(this.treeData, this.treeData[0].id)
        }
        this.recycleDialog = false
        this.$message({ message: this.$t('ruleConfigure.DeleteSuccessfully'), type: 'success' })
      } catch (error) {
        throw new Error(error)
      }
    },
    recycleFile () {
      this.recycleDialog = true
    },
    async deleteCurrentFile () {
      this.currentEditorData = this.currentReadInfo
      await this.recycleFile()
    },
    // 图片上传
    async $imgAdd (pos, $file) {
      // 第一步.将图片上传到服务器.
      imageConversion.compressAccurately($file, 500).then(file => {
        file = new File([file], $file.name, {
          type: file.type,
          lastModified: Date.now()
        }) 
        let formdata = new FormData()
        formdata.append('imageFile', file)
        uploadImg(formdata).then(res => {
          let url = ''
          const { result, message, code } = res
          if(code === 200) {
            url = result.imageUrl
          } else {
            this.$message.error(message)
          }
          const origin = location.origin
          this.$refs.md.$img2Url(
            pos,
            `${origin}/api${basicFramework}/excel/image/detail?url=${url}`
          )
        })
      })
    },
    // 图片删除
    $imgDel (pos) {},
    // 点击文件树
    handleNodeClick (data) {
      this.source = 'documentation'
      if (data && data.id) {
        this.$router.push(`/documentation/${data.id}`)
        this.formatNode(this.treeData, data.id)
        this.addFileHistory(
          data.fileName,
          data.id,
          data.createDate,
          data.createName
        )
      } else {
      }
    },
    beforeHandleFolder (command, node) {
      return {
        command,
        node
      }
    },
    handleFolder (data) {
      const { command, node } = data
      this.currentHandle = command
      this.currentEditorData = node
      switch (command) {
        case 'addChildFile': {
          this.contentDialog = true
          break
        }
        case 'reName': {
          this.dialog = true
          break
        }
        case 'recycleFile': {
          this.recycleFile()
          break
        }
      }
    },
    // 格式化父节点，子节点
    formatNode (treeData, id) {
      let currentNode = this.getId(treeData, id)
      if (!currentNode) {
        return true
      }
      this.parentNode = this.getParentId(treeData, id).reverse()
      this.currentReadInfo = this.parentNode.length
        ? JSON.parse(
          JSON.stringify(this.parentNode[this.parentNode.length - 1])
        )
        : {}
    },
    listenScroll (e) {
      if (this.tocs) {
        this.tocs.forEach((item, index, list) => {
          let scrollTop = e.target.scrollTop
          if (
            index === 0 &&
            scrollTop >= item.node.screenY &&
            scrollTop < list[index + 1].scrollTop
          ) {
            item.isActive = true
          } else if (
            index > 0 &&
            index < list.length - 1 &&
            scrollTop >= item.nodescrollTop &&
            scrollTop < list[index + 1].scrollTop
          ) {
            item.isActive = true
          } else if (
            index === list.length - 1 &&
            scrollTop >= item.node.offsetTop
          ) {
            item.isActive = true
          } else {
            item.isActive = false
          }
        })
      }
    }
  },
  async mounted () {
    await this.getFileTree()
    let id =
      this.$route.params.id || (this.treeData[0] && this.treeData[0].id) || 0
    let query = this.$route.query
    this.formatNode(this.treeData, id)
    this.$router.push({
      path: `/documentation/${id}`,
      query: query ? { ...query } : {}
    })
    this.linkName = query.linkName || ''
    this.defaultExpanded.push(this.currentReadInfo.fileFolderParentId)
    this.treeData.forEach(item => {
      this.defaultExpanded.push(item.id)
    })
  }
}
</script>

<style lang="less" scoped>
.documentation {
  background: #f5f5f5;
  height: 100%;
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
        position: absolute;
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
          border: 1px solid #4971ff;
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
        margin-top: 180px;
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
            visibility: hidden;
            .more-action {
              line-height: 100%;
              padding: 0 5px;
            }
          }
        }
        .current-node {
          background: #f2f4fc;
        }
        .node:hover .handle {
          visibility: visible;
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
      padding: 20px 10px 0 0px;
      height: 100%;
      position: relative;
      .right-header {
        width: 100%;
        padding: 0 20px;
        display: flex;
        justify-content: space-between;
        position: absolute;
        .breadcrumb-button {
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
            span {
            }
          }
        }
        .pagination {
          text-align: right;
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
      height: calc(100% - 30px);
      width: 100;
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
    .fa-mavon-picture-o{
      .op-image{
        .dropdown-item:first-child{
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
</style>
