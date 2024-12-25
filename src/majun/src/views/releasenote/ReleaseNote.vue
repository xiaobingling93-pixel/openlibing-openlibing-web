<template>
  <div class="release-main">
    <div class="release-header">
      <h1 style="font-size: 25px">Majun平台介绍</h1>
      <el-dropdown @command="handleFolder" v-if="isManage">
        <el-button type="primary" size="small">
          操作<i class="el-icon-arrow-down el-icon--right"></i>
        </el-button>
        <el-dropdown-menu slot="dropdown">
          <el-dropdown-item v-if="!canHandle('repo_manage:add')" command="add"
            >新增</el-dropdown-item
          >
          <el-dropdown-item
            v-if="!canHandle('repo_manage:update')"
            command="update"
            >修改</el-dropdown-item
          >
          <el-dropdown-item
            v-if="!canHandle('repo_manage:delete')"
            command="delete"
            >删除</el-dropdown-item
          >
        </el-dropdown-menu>
      </el-dropdown>
      <i v-else></i>
    </div>
    <div class="content">
      <div class="left">
        <el-tree
          @node-click="handleNodeClick"
          :data="filterNodes"
          :props="defaultProps"
          :default-expand-all="true"
          :expand-on-click-node="true"
          :default-expanded-keys="defaultExpandKeys"
          :default-checked-keys="defaultCheckedKeys"
          highlight-current
          node-key="key"
          class="filter-tree"
          ref="tree"
          indent="10"
        >
          <div class="tree-line" slot-scope="{ data }" :title="data.label">
            {{ data.label }}
          </div>
        </el-tree>
      </div>
      <div class="right" v-if="!privateLink">
        <h1>{{ currentNodeData.versionName }}</h1>
        <h2 v-if="currentNodeData.demandNames.length">新需求：</h2>
        <template v-for="(item, index) in currentNodeData.demandNames">
          <p class="title" :key="index">
            {{ index + 1 }}、{{ item.demandDescription }}
          </p>
          <div
            class="main-content"
            v-html="xssFilter(fomatContent(item.demandContent))"
            :key="index"
          ></div>
          <div :key="index">
            <el-image
              v-for="element of item.imgs"
              :key="element"
              style="width: 90%"
              :src="element"
              :preview-src-list="[element]"
            />
          </div>
        </template>
        <h2 v-if="currentNodeData.repairSuggestions.length">体验优化：</h2>
        <template v-for="(item, index) in currentNodeData.repairSuggestions">
          <p class="title" :key="index">
            {{ index + 1 }}、{{ item.repairSuggestionDescription }}
          </p>
          <div
            class="main-content"
            v-html="xssFilter(fomatContent(item.repairSuggestionContent))"
            :key="index"
          ></div>
          <div :key="index">
            <el-image
              v-for="element of item.imgs"
              :key="element"
              style="width: 90%"
              :src="element"
              :preview-src-list="[element]"
            />
          </div>
        </template>
      </div>
      <div class="right" v-else>
        <h2>私仓保护功能介绍</h2>
        <p style="font-weight:700;font-size:18px;">什么是私仓保护</p>
        <p style="margin:10px;font-size:14px; text-indent:2em;">
          针对社区的企业内开源仓库以及私有仓库设置的访问以及配置等操作的人员管控；
          保护仓库信息及相关检测信息不会外漏，用户可自行设置相关人员角色控制一定的操作，
          同时也使得用户权限管理模块更规范可用......。 点击链接查看详情<a
            :href="privateLink"
            target="_blank" rel="noopener noreferrer"
            >{{ privateLink }}</a
          >
        </p>
      </div>
    </div>
  </div>
</template>

<script>
import { getReleaseNote, deleteReleaseNote, getImage } from '../../api/home'
export default {
  data () {
    return {
      filterNodes: [],
      currentNodeData: { repairSuggestions: [], demandNames: [] },
      defaultCheckedKeys: [],
      privateLink: ''
    }
  },
  computed: {
    isManage () {
      return this.$route.path.includes('management')
    }
  },
  methods: {
    fomatContent (text) {
      if (!text) {
        return text
      }
      let str = text.replace(/[\n]/g, '</p><p>').replace(/\s/g, '&nbsp')
      str = '<p>' + str + '</p>'
      return str
    },
    async handleNodeClick (data, node) {
      if (typeof data.data === 'string') {
        this.privateLink = data.data
      } else {
        this.privateLink = ''
        if (node.isLeaf) {
          data.data.demandNames = await this.fomartImgs(data.data.demandNames)
          data.data.repairSuggestions = await this.fomartImgs(
            data.data.repairSuggestions
          )
          this.currentNodeData = data.data
        }
      }
    },
    async fomartImgs (data) {
      for (let item of data) {
        if (Array.isArray(item.imageUrl)) {
          let imgs = []
          for (let x of item.imageUrl) {
            imgs.push('data:image/png;base64,' + (await this.getImage(x)))
          }
          item.imgs = imgs
        } else {
          item.imgs = ['data:image/png;base64,' + (await this.getImage())]
        }
      }
      return data
    },
    handleFolder (command) {
      switch (command) {
        case 'add':
          this.$router.push('/management/addreleasenote')
          break
        case 'update':
          this.$router.push({
            path: `/management/updatereleasenote/${this.currentNodeData.id}/${this.currentNodeData.versionName}`,
            params: {
              id: this.currentNodeData.id,
              name: this.currentNodeData.versionName
            }
          })
          break
        case 'delete':
          this.deleteRelease()
      }
    },
    deleteRelease () {
      this.$alert(this.$t('ruleConfigure.confirmDelete'), this.$t('ruleConfigure.tipTitle'), {
        confirmButtonText: this.$t('platformRelease.confirm'),
        callback: action => {
          action === 'confirm' &&
            deleteReleaseNote(this.currentNodeData.id).then(() => {
              this.$message({
                message: this.$t('ruleConfigure.DeleteSuccessfully'),
                type: 'success'
              })
              this.init()
            })
        }
      })
    },
    async getImage (url) {
      const { result } = await getImage(url)
      return result ? result.image : ''
    },
    init () {
      getReleaseNote({}).then(res => {
        let arr = Object.keys(res.result).sort((a, b) => b - a)
        this.filterNodes.push({
          label: 'Release Notes',
          children: arr.map(item => {
            let children = res['result'][item].map((element, index) => {
              return {
                label: element.versionName,
                key: element.versionName + index,
                data: element
              }
            })
            return { label: item, children }
          })
        })
        this.filterNodes.push({
          label: '社区私仓保护介绍',
          children: [
            {
              label: '私仓保护功能介绍',
              key: 'private_gitee',
              data: this.$router.resolve({
                path: '/documentation/62764fb5343728049b38568c'
              })
            }
          ]
        })
        this.$nextTick(() => {
          // 默认高亮选中节点
          this.$refs.tree.setCurrentKey(
            this.filterNodes[0].children[0].children[0].key
          )
          this.handleNodeClick(
            this.$refs.tree.getCurrentNode(),
            this.$refs.tree.getNode(this.$refs.tree.getCurrentNode())
          )
        })
      })
    }
  },
  created () {
    this.init()
  }
}
</script>
<style lang="less" scoped>
.tree-line {
  width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.release-main {
  background: #fff;
  height: 100%;
  padding: 20px 50px;
}
.release-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  > h1 {
    font-size: 36px;
    margin: 18px 0;
  }
}
.content {
  display: flex;
  height: calc(100% - 50px);
}
.left {
  font-size: 14px;
  height: calc(100% - 50px);
  overflow: auto;
  border-right: 1px solid gray;
  display: flex;
  justify-content: right;
  .filter-tree {
    width: 260px;
  }
  .tree-line {
    padding-right: 5px;
  }
}
.main-content {
  font-size: 14px;
  line-height: 30px;
  margin-bottom: 10px;
}
.right {
  width: 100%;
  height: calc(100% - 50px);
  overflow: auto;
  padding: 0 20px 0;
  h1 {
    font-size: 28px;
    margin: 0 0 10px;
    font-weight: bold;
  }
  h2 {
    font-size: 21px;
    margin-bottom: 10px;
    font-weight: bold;
  }
  .title {
    font-size: 28px;
    margin-bottom: 10px;
    font-size: 16px;
    font-weight: bold;
    color: #337fe5;
  }
}
</style>
<style lang="less">
.release-main {
  .el-tree--highlight-current
    .el-tree-node.is-current
    > .el-tree-node__content {
    background: #e6f7ff;
    color: #0099f3;
    font-weight: bold;
  }
  .el-tree-node__content {
    height: 40px !important;
  }
}
</style>
