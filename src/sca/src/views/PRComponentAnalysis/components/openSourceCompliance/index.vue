<template>
  <div class="openSource-container front">
    <div class="repo-list">
      <span class="selectLabel">社区</span>
      <el-select
        v-model="chooseCommunityValue"
        class="select"
        size="medium"
        placeholder="请选择社区"
        @change="changeSelectCommunity()"
      >
        <el-option
          v-for="item in communityOpts"
          :key="item.community"
          :label="item.nameCommunity"
          :value="item.community"
        />
      </el-select>

      <span class="selectLabel">代码仓</span>
      <el-select
        v-model="chooseGitUrlValue"
        class="select"
        size="medium"
        clearable
        placeholder="请选择代码仓"
        filterable
        @change="changeSelectGitUrl(false, true)"
        @clear="changeSelectCommunity"
      >
        <el-option
          v-for="item in gitUrlOpts"
          :key="item.id"
          :label="item.repository"
          :value="item.id"
        />
      </el-select>
    </div>
    <div v-if="current === 'list'" class="table">
      <div class="title">
        <scaTitleIcon />
        <div class="titleTxt">开源片段引用合规看板</div>
        <div class="counts">
          <div class="item">
            <img src="@/sca/src/assets/scan/风险总数.png" alt="" />
            <span class="item-label"> PR总数：</span>
            <span>{{ totalPrNum }}</span>
          </div>
          <div class="item">
            <img src="@/sca/src/assets/scan/待处理.png" alt="" />
            <span class="item-label">PR通过总数：</span>
            <span>{{ totalPrPassNum }}</span>
          </div>
          <div class="item">
            <img src="@/sca/src/assets/scan/待处理.png" alt="" />
            <span class="item-label">PR未通过总数：</span>
            <span>{{ totalPrNoPassNum }}</span>
          </div>
        </div>
      </div>
      <PRtableComponent
        v-loading="loading"
        :columns="columns"
        :data-list="dataList"
        :pagination="{
          currentPage,
          pageSize,
          total
        }"
        @pageChange="pageChange"
        @getDetail="getDetail"
        @goPath="goPath"
      />
    </div>
    <div v-if="current === 'detail'" class="list">
      <open-source-detail
        :choose-git-object="chooseGitObject"
        :choose-prop="checkedProp"
        @returnBoard="returnBoard"
      />
    </div>
  </div>
</template>

<script>
import PRtableComponent from '../PRtableComponent.vue'
import openSourceDetail from './openSourceDetail.vue'
import softWareCompent from '@/sca/src/api/softWareCompent'
import util from '@/sca/src/utils/UtilCompent'
import { mapGetters } from 'pinia'
import { openSourceColumns } from '../analysisTable.config.js'
import mixinReqs from '@/sca/src/minixs/mixinReqs'
import { windowOpenNewTab } from '@/sca/src/utils/open.js'

export default {
  name: 'PRopenSourceCompliance',
  components: {
    PRtableComponent,
    openSourceDetail
  },
  mixins: [mixinReqs],
  data() {
    return {
      chooseCommunityValue: '',
      chooseGitUrlValue: '',
      communityOpts: [],
      gitUrlOpts: [],
      columns: openSourceColumns,
      dataList: [],
      currentPage: 1,
      pageSize: 10,
      total: 0,
      totalPrNum: 0,
      totalPrNoPassNum: 0,
      totalPrPassNum: 0,
      current: 'list',
      chooseGitObject: {},
      checkedProp: '',
      loading: false
    }
  },
  computed: {
    ...mapGetters(['isThirdPart', 'versionName'])
  },
  watch: {},
  created() {
    this.init()
  },
  mounted() {},
  methods: {
    init() {
      if (this.isThirdPart) {
        this.queryBranchInfors()
      } else {
        this.getCommunityTreeData()
      }
    },

    // 由于嵌套社区名称链接获取不可更改
    queryBranchInfors() {
      let community = ''
      if (this.versionName) {
        community = this.versionName
      } else {
        community = this.$route.query.community
        this.$store.dispatch('user/setversionName', community)
      }

      this.getCommunityTreeData()
    },
    getCommunityTreeData() {
      const params = {
        repositoryType: 'person'
      }
      softWareCompent.getCommunityTreeData(params).then(res => {
        this.communityOpts = res.data || []
        this.reslutCommunityConts()
        this.getCurrentTab()
      })
    },

    getCurrentTab() {
      if (this.chooseCommunityValue && this.chooseGitUrlValue) {
        this.getChooseRepository(this.chooseCommunityValue, this.chooseGitUrlValue)
      } else {
        this.current = 'list'
      }
    },

    // 解决返回值显示社区代码仓信息
    reslutCommunityConts() {
      // 社区有数据则需要默认显示第一条数据
      if (util.isEmptyValue(this.communityOpts)) {
        this.defaultInitChoose()
        return
      }

      // 判断是否链接上有有效的参数数据
      const req = this.parseReq()
      if (util.isEmptyValue(req) || this.isThirdPart) {
        this.defaultInitChoose()
        return
      }

      // 匹配数据
      const checked =
        this.communityOpts.find(
          item => item.community.toLowerCase() === this.req.chooseCommitId.toLowerCase()
        ) || {}
      if (util.isEmptyValue(checked)) {
        this.defaultInitChoose()
        return
      }

      // 显示匹配的数据
      this.req.chooseCommitId = checked.community
      this.req.chooseGitUrl = ''
      this.chooseCommunityValue = checked.community
      this.gitUrlOpts = checked.repositories

      // 匹配 gitUrl
      const checkedUrl = checked.repositories.find(it => it.id === req.chooseGitUrl)
      if (checkedUrl && !util.isEmptyValue(checkedUrl)) {
        this.req.chooseGitUrl = checkedUrl.id
        this.chooseGitUrlValue = checkedUrl.id
        this.chooseGitObject = checkedUrl
        this.changeSelectGitUrl(true)
        return
      }

      // 判断初始化匹配数据的显示层级
      if (!this.req.chooseGitUrl) {
        this.changeSelectCommunity()
      }
    },

    /**
     * 默认初始化开源社区工程的选择
     */
    defaultInitChoose() {
      const chooseName = this.versionName || ''
      this.chooseCommunityValue = chooseName
      this.req.chooseCommitId = chooseName
      this.req.chooseGitUrl = ''
      this.req.pathName = ''
      this.updateReq('chooseCommitId', 'chooseGitUrl', 'pathName')
      if (!util.isEmptyValue(this.communityOpts)) {
        this.changeSelectCommunity()
      }
    },

    /**
     * 下拉社区信息的改动触发事件
     */
    changeSelectCommunity(type) {
      this.chooseGitUrlValue = ''
      this.chooseGitObject = {}
      this.communityOpts.forEach(item => {
        if (item.community === this.chooseCommunityValue) {
          this.gitUrlOpts = item.repositories
        }
      })

      // 查看是否默认填充
      if (
        !type &&
        this.req.chooseCommitId !== this.chooseCommunityValue
      ) {
        this.req.chooseCommitId = this.chooseCommunityValue
        this.req.chooseGitUrl = ''
        this.req.pathName = ''
        this.updateReq('chooseCommitId', 'chooseGitUrl', 'pathName')
      }
      this.$store.dispatch('user/setversionName', this.chooseCommunityValue)

      this.current = 'list'
      this.chooseGitObject = {}
      this.checkedProp = {}
      this.getTableData()
    },

    /**
     * 选择代码仓
     */
    changeSelectGitUrl(status, changeCondit, condition) {
      // 查看风险看板是否存在筛选条件
      if (!status && this.req.chooseGitUrl !== this.chooseGitUrlValue) {
        this.req.chooseGitUrl = this.chooseGitUrlValue
        this.req.pathName = ''

        // 更新链家上的选择信息
        this.updateReq('chooseGitUrl', 'pathName')

        // 查看是否更改筛选项的值
        if (changeCondit) {
          this.req.dataBoradTableList = condition || {}
          this.updateReq('dataBoradTableList')
        }
        this.getChooseRepository(this.req.chooseCommitId, this.chooseGitUrlValue)
      }
    },

    /**
     * 获取对应代码仓的数据
     */
    getChooseRepository(commitId, gitUrl) {
      // 匹配数据
      const checked = this.communityOpts.find(item => item.community === commitId)
      if (!util.isEmptyValue(checked)) {
        if (gitUrl && !util.isEmptyValue(checked.repositories)) {
          const checkedUrl = checked.repositories.find(it => it.id === gitUrl)
          if (!util.isEmptyValue(checkedUrl)) {
            checkedUrl.repoId = checkedUrl.reposId
            this.chooseGitObject = checkedUrl
          }
          this.getDetail({ prop: '', data: checkedUrl })
        }
      } else {
        this.defaultInitChoose()
      }
    },

    getTableData() {
      this.loading = true
      const params = {
        community: this.chooseCommunityValue,
        pageNo: this.currentPage,
        pageSize: this.pageSize
      }
      softWareCompent.getOpenSourceComplianceData(params).then(res => {
        if (res.code === 200) {
          const { totalPrNum, totalPrNoPassNum, totalPrPassNum } = res.data
          const { list, total } = res.data && res.data.list ? res.data.list : { list: [], total: 0 }
          this.dataList = list || []
          this.total = total || 0
          this.totalPrNum = totalPrNum || 0
          this.totalPrNoPassNum = totalPrNoPassNum || 0
          this.totalPrPassNum = totalPrPassNum || 0
        } else {
          this.$message.error(res.message)
        }
        this.loading = false
      })
    },

    pageChange({ page, limit }) {
      this.currentPage = page
      this.pageSize = limit
      this.getTableData()
    },

    goPath({ prop, data }) {
      const url = data.gitURL
      if (url) {
        windowOpenNewTab(url)
      }
    },

    getDetail({ prop, data }) {
      this.chooseGitObject = { ...data }
      const repo = this.gitUrlOpts.find(repo => repo.reposId === data.repoId)
      this.chooseGitUrlValue = repo ? repo.id : ''
      this.checkedProp = prop === 'prPassNum' ? 'success' : prop === 'prNoPassNum' ? 'fail' : ''
      this.current = 'detail'
    },

    returnBoard() {
      this.current = 'list'
      this.chooseGitObject = {}
      this.checkedProp = ''
      this.chooseGitUrlValue = ''
      this.req.chooseGitUrl = ''
      this.req.pathName = ''
      this.updateReq('chooseCommitId', 'chooseGitUrl', 'pathName')
      this.getTableData()
    }
  }
}
</script>

<style lang="scss" scoped>
@import '@/sca/src/styles/mixin.scss';
@import '@/sca/src/styles/variables.scss';

.openSource-container {
  background: #fff;
  border-radius: 12px;
  flex: 1;
  display: flex;
  flex-direction: column;
  @include clearfix;
  height: 100%;
  width: 100%;
  overflow: auto;
  .table {
    padding: 20px;
    .title {
      margin: -10px 0 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;

      .titleTxt {
        flex: 1;
        font-size: 18px;
        font-weight: 700;
        display: flex;
        align-items: end;

        .link-text {
          font-size: 14px;
          font-family: PingFang SC;
          font-weight: 500;
          color: #bbbfc8;
          // line-height: 24px;
          padding-left: 30px;
        }
      }

      .counts {
        display: flex;
        align-items: center;

        .item {
          font-size: 14px;
          margin-right: 50px;
          display: flex;
          align-items: center;

          img {
            padding-right: 6px;
          }

          .item-label {
            color: #bbbfc8;
          }
        }
      }
    }
  }
}
.repo-list {
  padding: 20px;
  border-bottom: 1px solid #e6e6e6;
  .selectLabel {
    color: #666;
    padding-right: 20px;
    font-size: 14px;
  }
  .select {
    margin-right: 40px;
  }
}
</style>
<style lang="scss"></style>
