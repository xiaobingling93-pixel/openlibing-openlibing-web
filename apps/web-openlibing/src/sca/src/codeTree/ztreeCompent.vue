<template>
  <div id="areaTree">
    <div class="box-title">
      <a href="#">构建结果树<i class="fa fa-refresh" @click="freshArea" /></a>
    </div>
    <div class="tree-box">
      <div class="zTreeDemoBackground left">
        <ul id="treeDemo" class="ztree" />
      </div>
    </div>
  </div>
</template>

<script>
import softWareCompentAPI from '@/sca/src/api/softWareCompent';
import 'ztree';
import 'ztree/js/jquery.ztree.exhide.min.js';
import 'ztree/css/zTreeStyle/zTreeStyle.css';
import $ from 'jquery';
import bus from '@/sca/src/utils/eventBus';

export default {
  name: 'ZTree',
  data() {
    return {
      setting: {
        view: {
          dblClickExpand: true,
        },
        data: {
          simpleData: {
            enable: true,
            idKey: 'id',
            pIdKey: 'pId',
            rootPId: 0,
          },
        },
        callback: {
          onClick: this.treeClick,
        },
      },
      zNodes: [
        { id: 1, pId: 0, name: '父节点1' },
        { id: 11, pId: 1, name: '子节点1' },
        { id: 12, pId: 1, name: '子节点2' },
      ],
      pageZtreeList: [],
    };
  },
  mounted() {
    softWareCompentAPI.getSoftWareZtreeData().then((res) => {
      this.init(res);
    });
  },
  methods: {
    treeClick(e, treeId, treeNode, kpiType) {
      bus.$emit('updateSelectZtreeProduct', treeNode);
      this.$store.dispatch('softWareSelectInfor/selectObject', treeNode);
    },

    init(ztreeData) {
      const ztree = ztreeData.data;
      this.pageZtreeList = [];
      ztree.forEach((oneKey) => {
        if (oneKey.organizationName) {
          const node = {
            name: oneKey.organizationName,
            id: oneKey.organizationId,
            pId: 0,
            status: 'organization',
          };
          this.dealDataList(oneKey.products, oneKey.organizationId);
          this.pageZtreeList.push(node);
        }
      });

      const treeObject = $.fn.zTree.init(
        $('#treeDemo'),
        this.setting,
        this.pageZtreeList,
      );
      treeObject.expandAll(true);
    },
    dealDataList(item, pId) {
      if (item.length === 0) {
        return;
      }
      const _this = this;
      item.forEach((_item) => {
        const _param = {
          name: name || _item.projectName,
          pId: pId,
        };
        let _status = false;
        for (const _key in _item) {
          if (_key === 'projects') {
            _status = true;
          }
        }
        if (_status) {
          _param.name = _item.productName;
          _param.id = _item.productId;
          _param.refId = _item.refId;
          _param.status = 'product';
          if (_item.projects.length !== 0) {
            _this.dealDataList(_item.projects, _item.productId);
          }
        } else {
          _param.name = _item.projectName;
          _param.status = 'project';
          _param.id = _item.projectId;
          _param.refId = _item.refId;
        }
        this.pageZtreeList.push(_param);
      });
    },
    freshArea() {
      $.fn.zTree.init($('#treeDemo'), this.setting, this.zNodes);
    },
  },
};
</script>

<style>
.ztree * {
  font-size: 14px;
}
#areaTree {
  border: 1px solid #e5e5e5;
  margin-bottom: 2px;
  border-radius: 4px;
  overflow: hidden;
}
.box-title {
  border-radius: 3px 3px 0 0;
  background-color: #f5f5f5;
}
.box-title a {
  color: #2fa4e7;
  text-decoration: none;
  font-size: 14px;
  display: block;
  padding: 8px 15px;
  cursor: pointer;
}
.box-title .fa {
  float: right;
  line-height: 20px;
}
</style>
