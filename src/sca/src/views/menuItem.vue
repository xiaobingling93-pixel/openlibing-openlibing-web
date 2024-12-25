<template>
  <div v-loading="!reLoading" class="menu-container">
    <el-row style="height: 45px; line-height: 45px; background-color: #fff">
      <el-col :span="4" style="padding-left: 20px">
        <span>项目名称:{{ activeProjectInfor.projectName }}</span>
      </el-col>
      <el-col :offset="18" :span="2">
        <span class="goback-content" @click="handleSelect">返回</span>
      </el-col>
    </el-row>
    <el-row v-if="reLoading">
      <product-chart :software-echart-data="softwareEchartData" />
      <software-list :software-data-list="softwareDataList" :low-status="lowStatus" />
    </el-row>
  </div>
</template>

<script>
import softWareCompentAPI from '@/sca/src/api/softWareCompent'
import util from '@/sca/src/utils/UtilCompent'
import productChart from '@/sca/src/views/softInformation/compents/productChart'
import softwareList from '@/sca/src/views/softInformation/compents/softwareList'

export default {
  name: 'MenuContainer',
  components: {
    productChart,
    softwareList
  },
  data() {
    return {
      reLoading: false,
      softwareDataList: [],
      softwareEchartData: {},
      getLinkId: '',
      activeProjectInfor: {},
      lowStatus: 'project'
    }
  },
  computed: {},
  mounted() {
    if (this.$route.query && this.$route.query.projectId) {
      this.getLinkId = this.$route.query.projectId
      this.initZtreeObject()
    } else {
      this.$router.push('/')
    }
  },
  methods: {
    handleSelect() {
      this.$router.push('/')
    },
    searchProjectInfor(param) {
      const _this = this
      this.reLoading = false
      this.softwareDataList = []
      softWareCompentAPI.getSoftwareProjectList(param).then(res => {
        _this.softwareDataList = res.data
        softWareCompentAPI.searchProjectEchartInfor(param).then(_res => {
          _this.softwareEchartData = _res.data
          _this.reLoading = true
        })
      })
    },
    initZtreeObject() {
      softWareCompentAPI.getSoftWareZtreeData().then(res => {
        const _this = this
        const _data = res.data
        for (const oneKey in _data) {
          if (!util.isEmptyValue(_data[oneKey].products)) {
            _data[oneKey].products.forEach(_productItem => {
              if (!util.isEmptyValue(_productItem.projects)) {
                _productItem.projects.forEach(_projectsItem => {
                  if (_projectsItem.projectId === _this.getLinkId) {
                    _this.activeProjectInfor = _projectsItem
                    return
                  }
                })
              }
            })
          }
        }
        if (util.isEmptyValue(this.activeProjectInfor)) {
          this.$router.push('/')
        } else {
          this.searchProjectInfor({ id: this.activeProjectInfor.projectId })
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.menu-container {
  margin-bottom: 20px;
  min-height: 500px;
  .goback-content {
    border-bottom-color: transparent;
    float: right !important;
    font-size: 17px;
    cursor: pointer;
    padding-right: 30px;
    color: #409eff;
  }
}
</style>
