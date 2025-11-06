<template>
  <div class="setting">
    <el-popover
      placement="bottom-start"
      width="auto"
      trigger="click"
      :popper-class="!isVertical && 'set-popover'"
      v-model="visited"
    >
      <div class="content" v-if="!isVertical">
        <div class="top">
          <span>{{ $t('title.tableTitle') }}</span>
          <i class="el-icon-close" @click="handlClose"></i>
        </div>
        <div class="tree">
          <el-tree
            :data="columns"
            show-checkbox
            default-expand-all
            node-key="id"
            ref="tree"
            :props="defaultProps"
            @check="handleCheck"
          >
            <template #default="{ node }">
              <span>{{ $t(node.label) }}</span>
            </template>
          </el-tree>
        </div>
        <div class="bottom">
          <el-checkbox
            :indeterminate="isIndeterminate"
            v-model="checkAll"
            @change="handleCheckedAll"
            >{{ $t('cve.selectAll') }}</el-checkbox
          >
          <div>
            <el-button type="primary" size="small" @click="handleConfirm">{{
              $t('platformRelease.confirm')
            }}</el-button>
            <el-button @click="reset" size="small">{{
              $t('title.default')
            }}</el-button>
          </div>
        </div>
      </div>
      <div class="content" v-else>
        <div class="vertical-top">
          <el-checkbox
            :indeterminate="isIndeterminate"
            v-model="checkAll"
            @change="handleCheckedAll"
            >{{ $t('cve.selectAll') }}</el-checkbox
          >
          <div @click="reset">
            <i class="el-icon-refresh"></i>
            <span>恢复默认</span>
          </div>
        </div>
        <el-tree
          :data="columns"
          show-checkbox
          default-expand-all
          node-key="id"
          ref="tree"
          highlight-current
          @check="getCheckedNode"
          :props="defaultProps"
        >
        </el-tree>
      </div>
      <template #reference>
        <div>
          <el-icon size="16">
            <Setting />
          </el-icon>
          列配置
        </div>
      </template>
    </el-popover>
  </div>
</template>

<script>
import { Setting } from '@element-plus/icons-vue';
import { useCodecheckStore } from '@/stores/codecheck.ts';

export default {
  props: {
    columns: Array,
    isVertical: {
      // 是否垂直显示
      type: Boolean,
      default: false,
    },
    mark: {
      // 模块标识符
      type: String,
      require: true,
      default: '',
    },
  },
  setup() {
    return {
      ckStore: useCodecheckStore(),
    };
  },
  data() {
    return {
      isIndeterminate: true,
      checkAll: false,
      defaultProps: {
        children: 'children',
        label: 'label',
      },
      visited: false,
    };
  },

  components: { Setting },
  watch: {
    visited: {
      deep: true,
      handler(value) {
        value && this.initTable();
      },
    },
  },
  computed: {
    columnKey() {
      let defaultKey = [];
      let allKey = [];
      let disabledKey = [];
      let node = [...this.columns];
      while (node.length) {
        let itemNode = node.pop();
        if (itemNode.isDefault) {
          defaultKey.push(itemNode.id);
        }
        if (itemNode.disabled) {
          disabledKey.push(itemNode.id);
        }
        if (itemNode.children && itemNode.children.length) {
          node.push(...itemNode.children);
        }
        allKey.push(itemNode.id);
      }
      return { defaultKey, allKey, disabledKey };
    },
    updatedList() {
      return this.ckStore.getTableHeaderList(this.mark);
    },
  },
  mounted() {
    this.$nextTick(() => {
      this.initTable();
    });
  },
  methods: {
    initTable() {
      let keyList = this.columnKey.defaultKey;
      const disabledKey = this.columnKey.disabledKey;
      if (this.updatedList.length) {
        keyList = this.updatedList.concat(disabledKey);
        keyList = keyList.filter(
          (value, index, self) => self.indexOf(value) === index,
        );
      }
      this.$refs.tree.setCheckedKeys(keyList);
      this.getCheckedNode();
    },
    getCheckedNode() {
      let nodeList = this.$refs.tree.getCheckedNodes(false, true);
      let nodekeyList = this.$refs.tree.getCheckedKeys();
      this.ckStore.addTableHeaderList({ mark: this.mark, data: nodekeyList });
      let result = this.handleTreeNode(nodeList);
      this.$emit('changeColumn', result);
    },
    handleCheckedAll(val) {
      let chechedKey = val ? this.columnKey.allKey : this.columnKey.disabledKey;
      this.$refs.tree.setCheckedKeys(chechedKey);
      this.isIndeterminate =
        chechedKey.length > 0 &&
        chechedKey.length < this.columnKey.allKey.length;
      if (this.isVertical) {
        this.getCheckedNode();
      }
    },
    handleCheck(cru, statusNode) {
      let { checkedKeys } = statusNode;
      this.checkAll = checkedKeys.length === this.columnKey.allKey.length;
      this.isIndeterminate =
        checkedKeys.length > 0 &&
        checkedKeys.length < this.columnKey.allKey.length;
    },
    handleConfirm() {
      this.visited = false;
      this.getCheckedNode();
    },
    reset() {
      this.$refs.tree.setCheckedKeys(this.columnKey.defaultKey);
      this.visited = false;
      this.getCheckedNode();
    },
    handlClose() {
      this.visited = false;
    },
    handleTreeNode(nodeList) {
      let result = [];
      let mapKey = {};
      nodeList.forEach((item) => {
        let id = item.id;
        let pid = item.pid;
        if (!mapKey[id]) {
          mapKey[id] = {
            children: [],
          };
        }
        mapKey[id] = {
          ...item,
          children: mapKey[id].children,
        };
        const treeItem = mapKey[id];
        if (pid === 0) {
          result.push(treeItem);
        } else {
          if (!mapKey[pid]) {
            mapKey[pid] = {
              children: [],
            };
          }
          mapKey[pid].children.push(treeItem);
        }
      });
      return result;
    },
  },
};
</script>
<style lang="less" scoped>
.setting {
  height: 32px;
  text-align: center;
  line-height: 32px;
  font-size: 14px;
  color: #000;
  background: #fff;
  cursor: pointer;
  > div {
    display: flex;
    align-items: center;
    i {
      margin-right: 4px;
    }
  }
}
.vertical-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  > div {
    color: #4971ff;
    cursor: pointer;
  }
}
</style>
<style lang="less">
.set-popover {
  border-radius: 14px;
  padding: 0;
  .content {
    .el-tree {
      display: grid;
      grid-template-columns: repeat(3, 33%);
    }
    .bottom {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid #dadde4;
      padding: 10px 24px;
    }
    .top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px;
      font-weight: bold;
      i:hover {
        color: #4971ff;
        cursor: pointer;
      }
    }
    .tree {
      padding: 10px 24px 10px 0;
      .el-tree-node {
        padding-bottom: 10px;
      }
    }
  }
}
</style>
