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
        <img src="@/majun/src/assets/images/management/delete.png" alt="" />
        <span>{{ $t('staticCheck.clear') }}</span>
      </div>
    </div>
    <div class="elInput">
      <el-input
        type="text"
        v-model="searchRuleName"
        :placeholder="$t('ruleConfigure.SearchRuleName')"
        suffix-icon="el-icon-search"
        @change="handleKey($event, 'ruleName')"
      ></el-input>
    </div>
    <el-tree
      :data="filterNodes"
      :props="defaultProps"
      :default-expand-all="false"
      :expand-on-click-node="true"
      :default-expanded-keys="defaultExpandKeys"
      :empty-text="$t('common.empty')"
      highlight-current
      node-key="type"
      class="filter-tree"
      ref="tree"
    >
      <div
        ref="leafnode"
        @click.stop="handleNodeClick(node, data, $event)"
        :class="[
          'custom-tree-node',
          {
            active: isNodeActive(node, data),
            isLeaf: node.isLeaf && !data.mode,
            disabled: node.isLeaf && !data.mode && !data.count
          }
        ]"
        slot-scope="{ node, data }"
      >
        <template v-if="!node.parent.data.mode">
          <div class="search">
            <span :title="isI18n(node) ? $t(node.label) : node.label">
              <i
                class="icon-image"
                v-if="node.isLeaf && node.parent.data.showIcon"
                :class="handleBg(data.value)"
              ></i>
              <span>{{ isI18n(node) ? $t(node.label) : node.label }}</span>
            </span>
          </div>
          <div v-if="node.level !== 1 && data.mode !== 2">
            <span style="color:#999999; font-size:12px">{{
              data.count || 0
            }}</span>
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
              <i
                class="icon-image"
                v-if="node.isLeaf && node.parent.data.showIcon"
                :class="handleBg(data.value)"
              ></i>
              <span>{{ isI18n(node) ? $t(node.label) : node.label }}</span>
            </span>
          </div>
        </template>
      </div>
    </el-tree>
  </div>
</template>

<script>
const DEFLAULT_PERCENT_MAX = 18
const DEFLAULT_PERCENT_MIN = 0
const THRESHOLD = 8
export default {
  props: {
    filterNodes: {
      type: Array,
      default: () => {
        return []
      }
    },
    showCheckbox: {
      type: Boolean,
      default: true
    },
    defaultExpandKeys: {
      type: Array,
      default: () => {
        return []
      }
    },
    defaultNodeClass: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  data () {
    return {
      defaultProps: {
        children: 'children',
        label: 'label'
      },
      searchRuleName: '',
      searchTagName: '',
      defaultPercent: DEFLAULT_PERCENT_MAX,
      hightlightNodeClass: this.defaultNodeClass
    }
  },

  components: {},

  computed: {},

  mounted () {},

  methods: {
    resize (percent) {
      this.defaultPercent = percent < THRESHOLD ? DEFLAULT_PERCENT_MIN : percent
      this.shrink = this.defaultPercent < THRESHOLD
    },
    isNodeActive (node, data) {
      const nodeClass = this.computedNodeClass(node, data)
      return data.count && this.hightlightNodeClass.includes(nodeClass)
    },
    handleSearch (data) {
      const { type, search } = data
      this.setSearchInput(type, search)
    },
    computedNodeClass (node, data) {
      const { parent } = node
      return `${parent.data.type}-|-${data.type}`
    },
    computedHightNode (nodeType) {
      let nodeTypeList = nodeType.split('-|-')
      let isLevel = this.hightlightNodeClass.some(item => {
        return item.split('-|-')[0] === nodeTypeList[0]
      })
      if (isLevel) {
        this.hightlightNodeClass = this.hightlightNodeClass.filter(item => {
          return item.split('-|-')[0] !== nodeTypeList[0]
        })
        this.hightlightNodeClass.push(nodeType)
      } else {
        this.hightlightNodeClass.push(nodeType)
      }
    },
    multiSelectNode (nodeType) {
      let tempHightClass = null
      let nodeTypeList = nodeType.split('-|-')
      tempHightClass = this.hightlightNodeClass.filter(item => {
        return !item.includes(nodeTypeList[0])
      })
      this.hightlightNodeClass = [...tempHightClass, nodeType]
    },
    isI18n (node) {
      if (node.level === 1 || (node.data.pType && node.data.pType !== 1)) {
        return true
      }
      return false
    },
    handleNodeClick (node, data) {
      if (node.isLeaf && data.disabled) {
        return
      }
      if (node.isLeaf && data.count) {
        const nodeClass = this.computedNodeClass(node, data)
        const index = this.hightlightNodeClass.findIndex(x => x === nodeClass)
        if (index === -1) {
          window.event.ctrlKey
            ? this.multiSelectNode(nodeClass)
            : this.computedHightNode(nodeClass)
        } else {
          this.hightlightNodeClass = this.hightlightNodeClass.filter(
            item => item !== nodeClass
          )
        }
        this.$emit('handleSelectNode', this.hightlightNodeClass)
      } else {
        node.expanded = !node.expanded
        setTimeout(() => {
          if (this.$refs[data.type] && this.$refs[data.type].$el) {
            const parent = this.$refs[data.type].$el
            const inputDOM = parent && parent.children[0]
            inputDOM && inputDOM.focus()
          }
        }, 0)
      }
    },
    handleBg (value) {
      let className = ''
      value === '0' ? (className = 'critical') : ''
      value === '1' ? (className = 'major') : ''
      value === '2' ? (className = 'minor') : ''
      value === '3' ? (className = 'suggestion') : ''
      return className
    },
    handleKey (value, searchType) {
      let searchKey = {
        label: searchType,
        value
      }
      this.$emit('handleSearch', searchKey)
    },
    // 重置
    clear () {
      this.hightlightNodeClass = []
      this.searchTagName = ''
      this.searchRuleName = ''
      this.$emit('handleSelectNode', this.hightlightNodeClass)
    }
  }
}
</script>
