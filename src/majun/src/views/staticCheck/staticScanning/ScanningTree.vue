<template>
  <div class="scanning-tree">
    <div class="left-header">
      <el-input
        :placeholder="$t('staticCheck.scanning.filterPlz')"
        v-model="filterText"
        size="small"
      >
      </el-input>

      <p @click="collapseAll()" v-if="expand">
        {{ $t('staticCheck.scanning.closeAll') }}
      </p>
      <p @click="unFoldAll()" v-else>
        {{ $t('staticCheck.scanning.expendAll') }}
      </p>
    </div>
    <el-tree
      :data="filesTree"
      ref="tree"
      :filter-node-method="filterNode"
      class="file-tree"
      :indent="6"
      highlight-current
      :expand-on-click-node="false"
      @node-click="treeSelect"
      node-key="key"
    >
      <div slot-scope="{ data, node }" class="tree-line" :title="data.label">
        <template v-if="node.isLeaf && data.label !== 'root'">
          <img
            src="@/majun/src/assets/images/staticCheck/tree-file.png"
            style="height:15px;vertical-align:middle;margin-right:4px"
            alt=""
          /><span>{{ data.label }}</span>
        </template>
        <template v-else>
          <img
            src="@/majun/src/assets/images/staticCheck/tree-folder.png"
            style="height:14px;vertical-align:middle;margin-right:4px"
            alt=""
          /><span>{{ data.label }}</span>
        </template>
      </div>
    </el-tree>
  </div>
</template>

<script>
import { getFiles } from '@/majun/src/api/home'
export default {
  props: {
    isIncrement: {
      type: Boolean,
      default: true
    },
    tag: {
      type: String
    }
  },
  watch: {
    filterText (val) {
      this.$refs.tree.filter(val)
    }
  },
  data () {
    return {
      filesTree: [],
      filterText: '',
      expand: false
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    filterNode (value, data) {
      if (!value) return true
      return data.label.indexOf(value) !== -1
    },
    async init (type) {
      this.filesTree = []
      this.filesTree.push({
        children: this.fomartData(await this.getFiles(type)),
        label: 'root',
        key: 'root'
      })
      this.$nextTick(() => {
        this.unFoldAll()
        this.defaultSelect()
      })
    },
    unFoldAll (data) {
      this.expand = true
      data = data || this.filesTree
      data.forEach(el => {

        el.children && el.children.length > 0 && this.unFoldAll(el.children) // 子级递归
      })
    },
    // 全部折叠
    collapseAll (data) {
      this.expand = false
      data = data || this.filesTree
      data.forEach(el => {

        el.children && el.children.length > 0 && this.collapseAll(el.children)
        // 子级递归
      })
    },
    // 获取文件树数据
    async getFiles (type) {
      let data = {
        queryType: type || this.tag
      }
      if (this.isIncrement) {
        data.type = 'inc'
        data.uuid = this.$route.params.uuid
      } else {
        data.type = 'full'
        data.summaryId = this.$route.params.id
      }
      const { result } = await getFiles(data)
      return result ? result.content : []
    },
    // 默认高亮选中节点
    defaultSelect () {
      this.$refs.tree && this.$refs.tree.setCurrentKey(this.filesTree[0].key)
      this.treeSelect(this.$refs.tree && this.$refs.tree.getCurrentNode())
      this.currentNode = this.$refs.tree && this.$refs.tree.getCurrentNode()
    },
    treeSelect (node) {
      this.$ebus.$emit('GET_SCANNING', node)
    },
    // 格式化文件树数据
    fomartData (data) {
      let arr = []
      for (let item of data) {
        if (Array.isArray(item.content) && item.content.length) {
          arr.push({
            label: item.name,
            value: item.url,
            key: item.url,
            children: this.fomartData(item.content)
          })
        } else {
          arr.push({
            label: item.name,
            value: item.url,
            key: item.url
          })
        }
      }
      return arr
    }
  }
}
</script>

<style scoped lang="less">
.scanning-tree {
  padding-top: 20px;
  height: calc(100% - 28px);
  margin-right: -2px;
}
.left-header {
  padding: 0 20px;
  button {
    margin-right: 5px;
  }
  .el-input {
    margin-right: 2px;
  }
  p {
    display: inline-block;
    font-weight: 700;
    margin-left: 5px;
    margin-top: 10px;
    cursor: pointer;
  }
}
.file-tree {
  padding: 0 20px;
  margin-top: 10px;
  font-size: 16px;
  height: calc(100% - 50px);
  overflow-y: auto;
  .tree-line {
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
