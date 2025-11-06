<template>
  <div class="rule-menu-container">
    <div class="filters">
      <div class="center">
        <div class="title">{{ $t('staticCheck.filter') }}</div>
        <!-- <el-tooltip
          class="item"
          effect="dark"
          :content="$t('staticCheck.multipleSelection')"
          placement="top"
        >
          <i class="el-icon-warning-outline"></i>
        </el-tooltip> -->
      </div>
      <div class="clear" @click.stop="clear">
        <img src="@/assets/images/management/delete.png" alt="" />
        <span>{{ $t('staticCheck.clear') }}</span>
      </div>
    </div>
    <div class="elInput">
      <el-input
        type="text"
        v-model="searchRuleName"
        :placeholder="$t('ruleConfigure.enterUniqueIdentifier')"
        :suffix-icon="searchIcon"
        @change="handleKey($event, 'sensitiveId')"
      ></el-input>
    </div>
    <el-tree
      :data="filterNodes"
      :props="defaultProps"
      :default-expand-all="true"
      :expand-on-click-node="true"
      highlight-current
      node-key="type"
      :empty-text="$t('common.empty')"
      class="filter-tree"
      ref="tree"
    >
      <template #default="{ node, data }">
        <div
          ref="leafnode"
          @click.stop="handleNodeClick(node, data, $event)"
          class="custom-tree-node"
          :class="{
            active: isNodeActive(data),
            isLeaf: node.isLeaf && !data.mode,
            disabled: node.isLeaf && !data.mode && !data.count,
          }"
        >
          <template v-if="!node.parent.data.mode">
            <div class="search">
              <span
                :title="$t(node.label)"
                style="color: #000000; font-size: 14px"
              >
                {{ $t(node.label) }}
              </span>
            </div>
            <div v-if="node.level !== 1 && data.mode !== 2">
              <span style="color: #999999; font-size: 12px">
                {{ data.count || 0
                }}{{ data.nodeKey === 'type' ? '条已使用' : '条' }}
              </span>
            </div>
          </template>
          <template v-if="node.parent.data.mode === 2">
            <div class="input" v-if="data.mode === 1">
              <el-input
                v-model="searchTagName"
                :placeholder="$t('ruleConfigure.searchTagNames')"
                suffix-icon="el-icon-search"
                :ref="data.type"
                @change="handleKey($event, 'tagName')"
              >
              </el-input>
            </div>
            <div class="search" v-if="!data.mode">
              <span :title="isI18n(node) ? $t(node.label) : node.label">
                {{ isI18n(node) ? $t(node.label) : node.label }}
              </span>
            </div>
          </template>
        </div>
      </template>
    </el-tree>
  </div>
</template>

<script>
import { Search } from '@element-plus/icons-vue';

const DEFLAULT_PERCENT_MAX = 18;
const DEFLAULT_PERCENT_MIN = 0;
const THRESHOLD = 8;

export default {
  setup() {
    return {
      searchIcon: Search,
    };
  },
  props: {
    filterNodes: {
      type: Array,
      default: () => {
        return [];
      },
    },
    showCheckbox: {
      type: Boolean,
      default: true,
    },
    defaultNodeClass: {
      type: Array,
      default: () => {
        return [];
      },
    },
  },
  data() {
    return {
      defaultProps: {
        children: 'children',
        label: 'label',
      },
      searchRuleName: '',
      searchTagName: '',
      defaultPercent: DEFLAULT_PERCENT_MAX,
      hightlightNodeClass: this.defaultNodeClass,
      activeIds: [],
    };
  },

  components: {},

  computed: {},

  mounted() {},

  methods: {
    resize(percent) {
      this.defaultPercent =
        percent < THRESHOLD ? DEFLAULT_PERCENT_MIN : percent;
      this.shrink = this.defaultPercent < THRESHOLD;
    },
    isNodeActive(data) {
      const { nodeValue, nodeKey } = data;
      return this.activeIds.includes(`${nodeKey}-${nodeValue}`);
    },
    handleSearch(data) {
      const { type, search } = data;
      this.setSearchInput(type, search);
    },
    computedNodeClass(node, data) {
      const { parent } = node;
      return `${parent.data.type}-|-${data.type}`;
    },
    computedHightNode(nodeKey) {
      let nodeTypeList = nodeKey.split('-|-');
      let isLevel = this.hightlightNodeClass.some((item) => {
        return item.split('-|-')[0] === nodeTypeList[0];
      });
      if (isLevel) {
        this.hightlightNodeClass = this.hightlightNodeClass.filter((item) => {
          return item.split('-|-')[0] !== nodeTypeList[0];
        });
        this.hightlightNodeClass.push(nodeKey);
      } else {
        this.hightlightNodeClass.push(nodeKey);
      }
    },
    multiSelectNode(nodeKey) {
      let tempHightClass = null;
      let nodeTypeList = nodeKey.split('-|-');
      tempHightClass = this.hightlightNodeClass.filter((item) => {
        return !item.includes(nodeTypeList[0]);
      });
      this.hightlightNodeClass = [...tempHightClass, nodeKey];
    },
    isI18n(node) {
      if (node.level === 1 || (node.data.pType && node.data.pType !== 1)) {
        return true;
      }
      return false;
    },
    handleNodeClick(node, data) {
      const { isLeaf } = node;
      const { nodeKey, nodeValue, disabled } = data;
      if (isLeaf && disabled) {
        return;
      }
      const str = `${nodeKey}-${nodeValue}`;
      if (isLeaf) {
        if (this.activeIds.includes(str)) {
          const index = this.activeIds.findIndex((item) => item === str);
          this.activeIds.splice(index, 1);
          this.$emit('handleSelectNode', nodeKey, '');
        } else {
          const i = this.activeIds.findIndex((item) => item.includes(nodeKey));
          if (i > -1) {
            this.activeIds.splice(i, 1);
          }
          this.activeIds.push(str);
          this.$emit('handleSelectNode', nodeKey, nodeValue);
        }
      } else {
        node.expanded = !node.expanded;
        setTimeout(() => {
          if (this.$refs[data.type] && this.$refs[data.type].$el) {
            const parent = this.$refs[data.type].$el;
            const inputDOM = parent && parent.children[0];
            inputDOM && inputDOM.focus();
          }
        }, 0);
      }
    },
    handleKey(value, searchType) {
      let searchKey = {
        label: searchType,
        value,
      };
      this.$emit('handleSearch', searchKey);
    },
    // 重置
    clear() {
      this.searchRuleName = '';
      this.activeIds = [];
      this.$emit('handleClear');
    },
  },
};
</script>

<style scoped lang="less">
// 规则菜单 ruleMenu
.rule-menu-container {
  padding-bottom: 20px;
  height: 100%;
  // border: 1px solid #E3E4E7;
  border-radius: 4px;
  // min-width: 200px;
  width: 100%;
  .filters {
    display: flex;
    height: 60px;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    border-bottom: 1px solid #eef0f1;
    padding: 0 10px 0 20px;
    .el-icon-warning {
      color: #b4b4b4;
    }
    .clear,
    .title {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .clear {
      display: flex;
      align-items: center;
      color: #4971ff;
      font-size: 14px;
      cursor: pointer;
      img {
        margin-right: 5px;
      }
    }
    .title {
      margin-right: 5px;
      font-size: 15px;
      color: #333333;
      font-weight: bold;
      &:hover {
        cursor: text;
      }
    }
  }
  .elInput {
    padding: 0 10px 0 20px;
  }
  .el-tree {
    .custom-tree-node {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    :deep(.el-tree-node) {
      color: #333333;
      font-size: 14px;
      font-weight: bold;
    }
  }
  .icon-image {
    display: inline-block;
    margin-right: 5px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }
  .critical {
    background-color: #f06178;
  }
  .major {
    background-color: #f06178;
  }
  .minor {
    background-color: #7361e1;
  }
  .suggestion {
    background-color: #e4bb7d;
  }

  .custom-tree-node {
    padding: 0px 10px;
    height: 40px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 14px;
    &:hover:not(.isLeaf) {
      color: #526ecc;
    }
    &.isLeaf {
      background-color: #fff;
      border-radius: 4px;
      color: #000;
      margin-left: 15px;
      &.active {
        background-color: #f2f4fc;
      }
      &:hover:not(.disabled) {
        background-color: #f2f4fc;
      }
      &.disabled {
        color: #c5c5c5;
        cursor: initial !important;
      }
    }
  }
  .filter-tree {
    padding: 0px 10px;
    height: calc(100% - 115px);
    margin-top: 15px;
    overflow: auto;
    margin-right: 10px;
    .search {
      font-size: 14px;
      width: 100%;
      text-overflow: ellipsis;
      white-space: nowrap;
      overflow: hidden;

      input {
        height: 26px;
        border-radius: 0px;
        font-size: 12px;
      }
      button {
        border-radius: 0px;
      }
      .el-input__suffix {
        height: 26px;
        display: flex;
        justify-content: center;
        align-items: center;
      }
    }
    :deep(.el-tree-node.is-current > .el-tree-node__content) {
      background: transparent;
    }
    :deep(.el-tree-node:focus > .el-tree-node__content) {
      background: transparent;
    }
    :deep(.el-tree-node__content) {
      margin-bottom: 5px;
      height: 40px;
      display: flex;
      align-items: center;
      &:hover {
        .el-tree-node__expand-icon {
          color: #526ecc;
        }
        color: #526ecc;
        background: transparent;
      }
    }
    :deep(.el-tree-node__expand-icon.is-leaf) {
      display: none;
    }
  }
}
</style>
