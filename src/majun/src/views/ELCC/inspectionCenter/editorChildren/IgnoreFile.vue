<template>
  <div class="ignore-file">
    <div class="ignore-file-header">
      <div class="title">{{ $t('ruleConfigure.IgnoringFileDetails') }}</div>
      <!-- <el-button type="primary" size="medium" @click="updateIgnoreFiles">
        保存
      </el-button> -->
    </div>
    <div class="file-tree">
      <el-tree
        ref="lazyTree"
        :props="{
          label: 'file_name',
          isLeaf: 'is_leaf'
        }"
        :load="loadNode"
        :default-checked-keys="defaultChickd"
        class="el-tree"
        node-key="file_path"
        lazy
        show-checkbox
        @check="handleCheckChange">
        <div
          slot-scope="{ data }"
          class="leafNode">
          <img
            v-if="data.is_leaf"
            :src="defaultTxtImg"
            alt=""
            class="txtImg" />
          <img
            v-else
            :src="defaultFileImg"
            alt=""
            class="fileImg" />
          <span class="nodeLabel">{{ data.file_name }}</span>
        </div>
      </el-tree>
    </div>
  </div>
</template>

<script>
import { getIgnoreFiles, updateIgnoreFiles } from '@/majun/src/api/Inspection'
export default {
  data () {
    return {
      ignoreFiles: [{ label: '123', isLeaf: true }, {}],
      defaultTxtImg: require('@/majun/src/assets/images/inspection/文件图标.png'),
      defaultFileImg: require('@/majun/src/assets/images/inspection/文件夹.png'),
      defaultChickd: [],
      defaultHalf: []
    }
  },
  computed: {
    taskParmas () {
      return { ...this.$route.params, ...this.$route.query }
    }
  },
  mounted () {
  },
  methods: {
    async loadNode (node, resolve) {
      const { result } = await getIgnoreFiles({
        taskId: this.taskParmas.codecheckTaskId,
        currentPath: node.data ? node.data.file_path : ''
      })
      result.info.forEach((item) => {
        if (item.checkbox_status === 'half') {
          this.defaultHalf.push(item.file_path)
        }
        if (item.checkbox_status === 'all') {
          this.defaultChickd.push(item.file_path)
        }
      })
      resolve(
        result.info.map((item) => ({
          ...item
        }))
      )
      this.defaultHalf.forEach((item) => {
        this.$nextTick(() => {
          this.setHalfCheckedNodes(item)
        })
      })
    },
    setHalfCheckedNodes (key) {
      const node = this.$refs['lazyTree'].getNode(key)
      if (node) {
        // 此处应判断当前节点的checked属性是否为true，是则不必半选
        node.indeterminate = true
      }
    },
    handleCheckChange (data) {
      const checked = this.$refs['lazyTree'].getNode(data.file_path).checked
      updateIgnoreFiles(
        {
          ignore_path_settings: [
            { ...data, checkbox_status: checked ? 'all' : 'unchecked' }
          ]
        },
        this.taskParmas.codecheckTaskId
      )
    }
  }
}
</script>

<style lang="less" scoped>
.ignore-file {
  .ignore-file-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 60px;
    padding: 0 27px;
    border-bottom: 1px solid #cfd5e3;
    .title {
      font-size: 16px;
      font-weight: bold;
    }
  }
  .file-tree {
    .el-tree {
      margin: 20px 30px 0;
    }
  }
}
</style>
<style lang="less">
.ignore-file {
  .el-tree {
    .el-tree-node {
      .el-tree-node__content {
        height: 40px;
        line-height: 40px;
        .el-checkbox {
          margin-right: 10px;
          margin-left: 4px;
          .el-checkbox__inner {
            width: 16px;
            height: 16px;
            // &::after {
            //   height: 7px;
            //   top: 3px;
            //   left: 6px;
            // }
            // &::before {
            //   height: 3px;
            //   top: 6px;
            // }
          }
        }
        .leafNode {
          display: flex;
          align-items: center;
          img {
            margin-right: 8px;
            &.fileImg {
              height: 14px;
            }
            &.txtImg {
              height: 22px;
            }
          }
          span.nodeLabel {
            font-size: 16px;
            margin-left: 5px;
          }
        }
      }
      .el-tree-node__expand-icon.el-icon-caret-right {
        &:before {
          content: '';
          width: 16px;
        }
      }
      .el-tree-node__expand-icon.el-icon-caret-right:not(.is-leaf) {
        transform: rotate(0deg);
        &:before {
          display: inline-block;
          content: '+';
          width: 16px;
          height: 16px;
          background: #ffffff;
          border: 1px solid #5d6683;
          border-radius: 2px;
          text-align: center;
          font-size: 14px;
        }
        &.expanded:before {
          content: '-';
        }
        &.is-leaf:before {
          background: none;
        }
      }
    }
  }
}
</style>
