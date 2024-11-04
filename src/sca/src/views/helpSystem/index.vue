<template>
  <div class="help-system-content">
    <div class="show-complete-list">
      <!--左侧的导航列表-->
      <div v-loading="wikiTreeLoading" class="nav-list-left">
        <el-tree
          v-if="!wikiTreeLoading"
          :data="treeData"
          node-key="wikiId"
          :style="wikiTreeContentStyle"
          :props="defaultProps"
          :current-node-key="currentNodeId"
          highlight-current
          :filter-node-method="filterNode"
          :expand-on-click-node="false"
          :default-expanded-keys="defaultExpandKeys"
          @node-click="onSelectWiki"
        >
          <template v-slot="{ node, data }">
<div class="custom-tree-node">
            <span class="imgIcon" />
            <span class="txt">{{ node.label }}</span>
            <el-popover
              v-show="!updateAuthority"
              placement="bottom"
              width="92px"
              trigger="hover"
              popper-class="treeMoreOperate helpTip"
              class="moreOperate"
            >
              <span class="operate">
                <el-button
                  size="mini"
                  type="text"
                  @click.stop="addChildrenNode(data)"
                >
                  创建子词条
                </el-button>
                <br>
                <el-button
                  size="mini"
                  type="text"
                  @click.stop="treeDeletNode(data)"
                >删除</el-button>
              </span>
              <template v-slot:reference>
<i  class="el-icon-more moreIcon" />
</template>
            </el-popover>
          </div>
</template>
        </el-tree>
      </div>
      <div
        v-loading="loadingContent"
        class="show-infor-right"
        :style="wikiContentStyle"
      >
        <div class="header">
          <div class="infor-title">
            <span>{{ inforObj.title }}</span>
          </div>
          <div
            v-show="!updateAuthority"
            class="btns"
            :class="{ 'no-authority': updateAuthority }"
          >
            <el-button
              type="primary"
              :disabled="updateAuthority"
              @click="updateWikiInformation"
            >编辑</el-button>
            <el-button type="text" @click="treeDeletNode({})">
              <img src="@/sca/src/assets/system/delete.png" alt="">
              删除
            </el-button>
          </div>
        </div>
        <div class="infor-content">
          <editor
            v-if="!loadingContent"
            :able-edit="true"
            :min-height="300"
            v-model:value="inforObj.content"
          />
        </div>
      </div>
    </div>
    <el-dialog
      v-if="updateListSts"
      title="文档详情"
      v-model:visible="updateListSts"
      custom-class="helpDialog"
      width="70%"
    >
      <!-- 修改已经写好的帮助文档信息 -->
      <div class="add-new-wiki">
        <div class="add-input">
          <span class="txt">标题名称</span>
          <el-input v-model="createForm.title" placeholder="请输入标题" />
        </div>
        <editor
          :able-edit="false"
          :height="addEditHight"
          v-model:target="wangeditorObj"
          mark-shawn
          v-model:value="createForm.content"
        />
        <div class="dialogBtns">
          <el-button type="primary" @click="submit">确 定</el-button>
          <el-button @click="close">取 消</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import editor from '@/sca/src/components/wangEditor'
import util from '@/sca/src/utils/UtilCompent'
import systemConfigAPI from '@/sca/src/api/systemConfigAPI'
import { mapGetters } from 'pinia'

export default {
  name: 'HelpSystemContent',
  components: {
    editor
  },
  data() {
    return {
      wangeditorObj: {},
      updateListSts: false, // 默认展示已经更改好的信息
      wikiTreeLoading: false,
      loadingContent: false,
      activeId: '',
      defaultExpandKeys: [], // 默认展开的节点key
      updataSts: '',
      addChildren: {},
      createForm: {
        title: '',
        content: ''
      },
      selectActiveNode: {},
      addEditHight: 0,
      inforObj: {
        title: '',
        content: '暂无详情描述信息'
      },
      defaultProps: {
        children: 'children',
        label: 'name'
      },
      currentNodeId: '',
      isHasAuthority: true,
      treeData: []
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'superAdmins']),
    wikiContentStyle() {
      const height = window.innerHeight - 125 + 'px'
      return {
        height: height,
        overflow: 'auto'
      }
    },
    wikiTreeContentStyle() {
      return {}
    },
    updateAuthority() {
      let status = true
      if (!util.isEmptyValue(this.superAdmins)) {
        const items = JSON.parse(this.superAdmins)
        if (!util.isEmptyValue(items.list)) {
          const lists = items.list
          status = !lists.includes(this.userInfo && this.userInfo.login)
        }
      }
      return status
    }
  },
  created() {
    this.init()
  },
  methods: {
    // 初始化
    init(wikiId) {
      this.addEditHight = window.innerHeight - 320

      // 默认显示
      this.queryLeftTreeData(wikiId)
    },

    // 查询左侧的树形的数据
    queryLeftTreeData(wikiId) {
      const params = {}
      this.wikiTreeLoading = true
      systemConfigAPI.queryHelpTree(params).then((res) => {
        this.treeData = (res && res.data) || []

        // 默认显示wiki的信息
        if (!util.isEmptyValue(this.treeData)) {
          // 判断是否有默认的数据出现
          let id = wikiId || this.treeData[0].wikiId
          if (this.$route.query.name) {
            id =
              (
                this.treeFind(
                  this.treeData,
                  (data) => data.name === this.$route.query.name
                ) || {}
              ).wikiId || this.treeData[0].wikiId
          }
          this.activeId = this.treeData[0].projectId
          this.currentNodeId = id
          this.wikiTreeLoading = false
          this.queryWikiInformation(id)
          this.defaultExpandKeys = [this.treeData[0].wikiId]
        }
      })
    },
    treeFind(tree, func) {
      for (const data of tree) {
        if (func(data)) return data
        if (data.children) {
          const res = this.treeFind(data.children, func)
          if (res) return res
        }
      }
      return null
    },

    // 编辑wiki的信息
    updateWikiInformation() {
      if (this.updateAuthority) {
        return
      }
      this.addChildren = {}
      this.createForm.title = this.selectActiveNode.title
      this.createForm.content = this.selectActiveNode.content
      this.updateListSts = true
    },

    // 确认
    submit() {
      this.createForm.content = this.wangeditorObj.txt.html()
      const params = {
        projectId: this.activeId,
        title: this.createForm.title,
        content: this.createForm.content,
        status: '0',
        byUser: this.userInfo && this.userInfo.userName
      }

      // 暂时不支持拖拽更改位置
      // 查看是否是编辑
      if (!util.isEmptyValue(this.addChildren)) {
        params.wikiPid = this.addChildren.wikiId
      } else {
        params.wikiPid = this.selectActiveNode.wikiPid
        params.order = this.selectActiveNode.order
        params.wikiId = this.selectActiveNode.wikiId
      }
      systemConfigAPI.updateHelpTreeWiki(params).then((res) => {
        let message = '编辑成功'
        const id = (res && res.data && res.data.wikiId) || ''
        if (!params.wikiId) {
          message = '创建成功'
        }
        this.meassageTip('success', message)
        this.close()
        this.init(id)
      })
    },
    close() {
      this.updateListSts = false
    },
    addChildrenNode(node) {
      this.createForm.title = ''
      this.createForm.content = ''
      this.addChildren = node
      this.updateListSts = true
    },
    treeDeletNode(node) {
      if (this.updateAuthority) {
        return
      }
      const params = {
        projectId: this.activeId,
        status: '1',
        byUser: this.userInfo && this.userInfo.userName
      }
      if (!util.isEmptyValue(node)) {
        params.title = node.name
        params.wikiId = node.wikiId
        params.wikiPid = node.wikiPid
      } else {
        params.title = this.selectActiveNode.title || '1'
        params.wikiId = this.selectActiveNode.wikiId
        params.wikiPid = this.selectActiveNode.wikiPid
        this.selectActiveNode = {}
      }
      if (params.wikiPid === '0') {
        this.meassageTip('warning', '此节点数据不支持删除')
        return
      }

      // 删除节点需要wikiId 和 status
      systemConfigAPI.updateHelpTreeWiki(params).then((res) => {
        this.meassageTip('success', '删除成功')

        // 删除后需要初始化
        this.init()
      })
    },
    filterNode() {},
    onSelectWiki(node) {
      if (
        !util.isEmptyValue(this.inforObj) &&
        node.wikiId === this.inforObj.wikiId
      ) {
        return
      }

      this.queryWikiInformation(node.wikiId)
    },

    // 通过wiki查询对应的描述详情信息
    queryWikiInformation(wikiId) {
      const params = {
        wikiId: wikiId
      }
      this.loadingContent = true
      systemConfigAPI.queryWikiDetailInformation(params).then((res) => {
        const data = (res && res.data) || {}
        this.inforObj.title = data.title
        this.inforObj.content = data.content || ''
        this.selectActiveNode = data
        this.loadingContent = false
      })
    },
    meassageTip(type, message) {
      this.$message({
        message: message,
        type: type
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.help-system-content {
  width: 100%;
  .add-new-wiki {
    text-align: center;
    width: 100%;
    .add-input {
      padding-bottom: 20px;
      display: flex;
      align-items: center;
      .txt {
        color: #666666;
        margin-right: 15px;
        display: inline-block;
        min-width: 60px;
        text-align: left;
      }
      &:deep .el-input__inner {
        background-color: #ffffff;
        border: 1px solid #cfd5e3;
        border-radius: 4px;
        font-size: 14px;
        color: #000000;
        &::placeholder {
          color: #98a0a7;
        }
      }
    }
  }
  .show-complete-list {
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: space-between;
    .nav-list-left {
      width: 350px;
      height: auto;
      min-height: calc(100vh - 125px);
      background-color: #ffffff;
      border-radius: 12px;
      padding: 20px;
      .custom-tree-node {
        width: 100%;
        display: flex;
        align-items: center;
        .txt {
          width: calc(100% - 60px);
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .imgIcon {
          display: inline-block;
          height: 19px;
          width: 20px;
          background: url("../../assets/system/rootLogo.png") no-repeat;
          flex-shrink: 0;
          margin-right: 10px;
        }
      }
      .el-tree-node__children .el-tree-node {
        height: 40px;
        .custom-tree-node {
          .imgIcon {
            background: url("../../assets/system/leafLogo.png") no-repeat;
          }
        }
      }
      .el-tree-node__expand-iocn.is-leaf {
        color: transparent;
        display: inline-block;
        width: 3px;
        height: 3px;
        border-radius: 50%;
        background: #6c7280;
        padding: 0;
        margin-right: 6px;
        margin-left: 10px;
      }
    }

    .show-infor-right {
      height: auto;
      min-height: calc(100vh - 125px);
      background-color: #fff;
      padding: 20px 19px 20px 28px;
      width: calc(100% - 370px);
      border-radius: 12px;
      .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid #f5f8fa;
        padding-bottom: 18px;
        .infor-title {
          font-size: 24px;
          font-weight: bold;
          color: #000000;
        }
        .btns {
          display: flex;
          align-items: center;
          .el-button {
            border-radius: 4px;
            padding: 9px 12px;
            font-size: 14px;
            &.el-button--text {
              padding: 6px 12px;
              color: #000;
              &:deep span {
                display: flex;
                align-items: center;
                img {
                  margin-right: 5px;
                }
              }
            }
          }
        }
      }
      .infor-content {
        // height: calc(100vh - 105px);
        margin-top: 10px;
      }
    }
  }
}
</style>
<style lang="scss">
.treeMoreOperate {
  width: 92px;
  min-width: auto !important;
  .operate {
    button {
      color: #606266;
      font-size: 14px;
      &:hover {
        color: #4971ff;
      }
    }
  }
}
.help-system-content {
  .el-tree-node__content {
    position: relative;
    height: 40px;
    font-size: 14px;
    margin-bottom: 10px;
    border-radius: 4px;
    color: #333333;
    &:hover {
      .moreOperate {
        visibility: visible;
      }
    }
    .moreOperate {
      position: absolute;
      visibility: hidden;
      right: 10px;
      .moreIcon {
        transform: rotateZ(90deg);
        font-size: 12px;
        color: #4971ff;
      }
    }
    .el-tree-node__expand-iocn {
      color: #333333;
    }
  }
  .is-current > .el-tree-node__content {
    background-color: #fff;
    color: #4971ff;
    .moreOperate {
      visibility: visible;
    }
  }
  .el-tree > .el-tree-node > .el-tree-node__content {
    font-size: 16px;
    height: 36px;
  }
  .w-e-text p,
  .w-e-text h1,
  .w-e-text h2,
  .w-e-text h3,
  .w-e-text h4,
  .w-e-text h5,
  .w-e-text table,
  .w-e-text pre {
    margin: 10px 0;
    line-height: 1.5;
    text-align: left;
  }
  .infor-content {
    #wangEditor {
      & > .w-e-toolbar {
        display: none;
      }
      & > .w-e-text-container {
        border: 0 !important;
        & > .w-e-text {
          overflow-y: auto;
        }
      }
    }
  }
}
// elDialog
.el-dialog.helpDialog {
  display: flex;
  display: -ms-flex; /* 兼容IE */
  flex-direction: column;
  -ms-flex-direction: column; /* 兼容IE */
  margin: 0 !important;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  max-width: calc(100% - 30px);
  border-radius: 8px;
  .el-dialog__header {
    height: 60px;
    display: flex;
    align-items: center;
    padding: 0 24px;
    border-bottom: 1px solid #dededf;
    .el-dialog__title {
      font-size: 16px;
      font-weight: bold;
      color: #191a36;
    }
    .el-dialog__headerbtn {
      font-size: 16px;
    }
  }
  .el-dialog__body {
    padding: 18px 20px;
    max-height: calc(100vh - 80px);
    overflow: auto;
    color: #000000;
    #wangEditor {
      & > .w-e-toolbar {
        background-color: #fff !important;
        height: 50px;
        align-items: center;
        .w-e-menu i {
          color: #000000;
        }
      }
      & > .w-e-text-container {
        border: 1px solid #dfe1e6 !important;
        background-color: #f2f5fc;
      }
    }
    .dialogBtns {
      padding-top: 46px;
      text-align: center;
      .el-button {
        padding: 12px 20px;
        border-radius: 4px;
        font-size: 14px;
        &.cancel {
          margin-left: 12px;
          color: #000000;
        }
      }
    }
  }
}
</style>
