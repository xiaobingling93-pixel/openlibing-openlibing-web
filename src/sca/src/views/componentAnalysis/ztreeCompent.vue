<template>
  <div id="areaTree">
    <div class="box-title">
      <a href="#">分析工程列表<i class="fa  fa-refresh" @click="freshArea" /></a>
    </div>
    <el-row style="margin:0 20px;">
      <el-input v-model="searchVal" placeholder="请输入内容" clearable />
    </el-row>
    <div class="tree-box">
      <div class="zTreeDemoBackground">
        <ul id="treeDemo" class="ztree" />
      </div>
    </div>
  </div>
</template>

<script>
import softWareCompentAPI from '@/sca/src/api/softWareCompent'
import 'ztree'
import 'ztree/js/jquery.ztree.exhide.min.js'
import 'ztree/css/zTreeStyle/zTreeStyle.css'
import $ from 'jquery'
import bus from '@/sca/src/utils/eventBus'

export default {
  name: 'ZTree',
  data: function() {
    return {
      setting: {
        view: {
          dblClickExpand: true
        },
        data: {
          simpleData: {
            enable: true,
            idKey: 'id',
            pIdKey: 'pId',
            rootPId: 0
          }
        },
        callback: {
          onClick: this.treeClick
        }
      },
      zNodes: [
        { id: 1, pId: 0, name: '父节点1' },
        { id: 11, pId: 1, name: '子节点1' },
        { id: 12, pId: 1, name: '子节点2' }
      ],
      pageZtreeList: [],
      initveriosnId: '', // 初始化的版本级的id
      searchVal: '',
      hiddenNodes: []
    }
  },
  watch: {
    'searchVal': function(val) {
      const _ztreeObj = $.fn.zTree.getZTreeObj('treeDemo')
      this.searchZtree(_ztreeObj, val)
    }
  },
  mounted() {
    softWareCompentAPI.getSoftWareZtreeData().then(res => {
      this.init(res)
    })
  },
  methods: {

    /**
             * 查找子结点，如果找到，返回true，否则返回false-----ztree查询时使用
             */
    searchChildren(keyword, children) {
      if (children === null || children.length === 0) {
        return false
      }
      for (var i = 0; i < children.length; i++) {
        var node = children[i]
        if (node.name.indexOf(keyword) !== -1) {
          return true
        }

        // 递归查找子结点
        var result = this.searchChildren(keyword, node.children)
        if (result) {
          return true
        }
      }
      return false
    },

    /**
             * 查找当前结点和父结点，如果找到，返回ture，否则返回false
             */
    searchParent(keyword, node) {
      if (node === null) {
        return false
      }
      if (node.name.indexOf(keyword) !== -1) {
        return true
      }

      // 递归查找父结点
      return this.searchParent(keyword, node.getParentNode())
    },
    searchZtree(ztreeObj, ztreeInput) {
      // 显示上次搜索后隐藏的结点
      const _this = this
      ztreeObj.showNodes(this.hiddenNodes)
      function filterFunc(node) {
        const keyword = ztreeInput

        // 如果当前结点，或者其父结点可以找到，或者当前结点的子结点可以找到，则该结点不隐藏
        if (_this.searchParent(keyword, node) || _this.searchChildren(keyword, node.children)) {
          return false
        }
        return true
      }

      // 获取不符合条件的叶子结点
      this.hiddenNodes = ztreeObj.getNodesByFilter(filterFunc)

      // 隐藏不符合条件的叶子结点
      ztreeObj.hideNodes(this.hiddenNodes)
    },
    treeClick(e, treeId, treeNode, kpiType) {
      bus.$emit('updateSelectZtreeProduct', treeNode)
      this.$store.dispatch('softWareSelectInfor/selectObject', treeNode)
    },
    init(ztreeData) {
      const _ztree = ztreeData.data
      const _this = this
      Object.values(_ztree).forEach((item) => {
        if (item.organizationName) {
          const param = {
            name: item.organizationName,
            id: item.organizationId,
            pId: 0,
            status: 'organization'
          }
          if (!_this.initveriosnId) {
            _this.initveriosnId = item.organizationId
            bus.$emit('initveriosnId', _this.initveriosnId)
          }
          _this.pageZtreeList.push(param)
          _this.dealDataList(item.products, item.organizationId)
        }
      })
      const treeObject = $.fn.zTree.init($('#treeDemo'), this.setting, this.pageZtreeList)
      treeObject.expandAll(true)
    },

    dealDataList(item, pId) {
      if (item.length === 0) {
        return
      }
      const _this = this
      item.forEach(_item => {
        const _param = {
          name: name || _item.projectName,
          pId: pId
        }
        let _status = false
        for (const _key in _item) {
          if (_key === 'projects') {
            _status = true
          }
        }
        if (_status) {
          _param.name = _item.productName
          _param.id = _item.productId
          _param.refId = _item.refId
          _param.status = 'product'
          if (_item.projects.length !== 0) {
            _this.dealDataList(_item.projects, _item.productId)
          }
        } else {
          _param.name = _item.projectName
          _param.status = 'project'
          _param.id = _item.projectId
          _param.refId = _item.refId
        }
        this.pageZtreeList.push(_param)
      })
    },
    freshArea: function() {
      $.fn.zTree.init($('#treeDemo'), this.setting, this.zNodes)
    }
  }
}
</script>

<style>
    .ztree *{
        font-size:14px;
    }
    #areaTree{
        border:1px solid #e5e5e5;    margin-bottom: 2px;border-radius: 4px;
        overflow: auto;
        background: #fff;
        margin-top: 10px;
    }
    .box-title{
        border-radius: 3px 3px 0 0;background-color: #f5f5f5;
    }
    .zTreeDemoBackground{
      height: 780px;
      overflow: auto;
    }
    .box-title a{
        color: #000;
        text-decoration: none;font-size:16px;    display: block;
        padding: 20px;cursor: pointer;
        background: #fff;
    }
    .box-title .fa{
        float:right;line-height: 20px;
    }
</style>
