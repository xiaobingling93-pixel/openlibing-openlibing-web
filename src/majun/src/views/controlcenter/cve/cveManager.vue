<template>
  <div class="cve-container">
    <el-form
      ref="form"
      :model="formInline"
      class="container-header center topForm"
      label-width="auto"
    >
      <el-form-item :label="$t('home.project')" label-width="auto">
        <el-select
          filterable
          v-model="formInline.community"
          disabled
          clearable
          :placeholder="$t('home.hint.plzSelectPro')"
        >
          <el-option
            v-for="(item, index) in communityList"
            :key="index"
            :label="renameProjectName(item.label)"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('CVETable.date')">
        <el-date-picker
          v-model="formInline.year"
          type="monthrange"
          :picker-options="dateOptions"
          value-format="yyyy-MM"
          :range-separator="$t('cve.to')"
          :start-placeholder="$t('cve.startMonth')"
          :end-placeholder="$t('cve.endMonth')"
        >
        </el-date-picker>
      </el-form-item>
      <el-form-item :label="$t('cve.version')" label-width="auto">
        <el-select
          filterable
          v-model="formInline.version"
          :placeholder="$t('cve.versionTip')"
          clearable
          collapse-tags
          multiple
        >
          <el-option
            v-for="(item, index) in versionList"
            :key="index"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('CVETable.repository')">
        <el-select
          v-model="formInline.repository"
          clearable
          :placeholder="$t('cve.repositoryHolder')"
          collapse-tags
          multiple
        >
          <el-option
            v-for="item in repositories"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('cve.maintenance')">
        <el-select
          v-model="formInline.maintenance"
          clearable
          :placeholder="$t('cve.maintenanceTip')"
          collapse-tags
          multiple
        >
          <el-option
            v-for="item in maintenances"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-form-item>
    </el-form>
    <div class="cve-main">
      <div class="topPart">
        <div class="tabs">
          <div
            v-for="(tab, tabIndex) in tabList"
            :key="tabIndex"
            class="tab"
            :class="{active: activeName === tab}"
            @click="activeName = tab"
          >
            {{ $t('cve.'+ tab ) }}
          </div>
        </div>
        <div class="configBtns">
          <div class="btn" @click="activeName = 'configure'" v-if="!canHandle('loophole_view_config:query')">
            <i class="iconfont icon-shezhi"></i>
            {{ $t('common.configuration') }}
          </div>
          <template v-if="!canHandle('vulnerability_sync:button')">
            <el-tooltip placement="top" popper-class="syncVulnerabilityTooltip">
              <div slot="content">
                <div class="content">
                  {{ $t('cve.SyncTips') }}
                </div>
              </div>
              <!-- <img src="@/majun/src/assets/images/release/question.png" alt="" class="imgIcon"> -->
              <div class="btn" :class="{ disabled: syncVulnerabilityLoading }" @click="syncVulnerabilityRefresh">
                <i
                  class="iconfont icon-shijiantongbu"
                  style="display: inline-block"
                  :class="{ 'infinite-rotation-right': syncVulnerabilityLoading }">
                </i>
                {{ $t('cve.syncVulnerability') }}
              </div>
            </el-tooltip>
            <el-tooltip
              placement="top"
              popper-class="syncVulnerabilityTooltip"
            >
              <template v-if="syncVulnerabilityLoading">
                 <div slot="content">
                  <div class="content">{{ $t('cve.SynchronizingTime') }}</div>
                </div>
                <span class="tipTxt active">{{ $t('cve.Synchronizing') }}</span>
              </template>
              <template v-else>
                <div slot="content">
                  <div class="content">{{ $t("cve.syncTime") }}</div>
                  <div class="content">
                    {{ synchronizeTime }}
                  </div>
                </div>
                <span class="tipTxt">{{ $t('cve.SyncCompleted') }}</span>
              </template>
            </el-tooltip>
          </template>
        </div>
      </div>
      <div class="main-content">
        <div class="content-box" v-show="activeName === 'allView'">
          <cve-allview
            :contentWidth="contentWidth"
            :formInline="formInline"
            :active="activeName"
            @refresh="refresh"
          />
        </div>
        <div class="content-box" v-show="activeName === 'awareness'">
          <cve-perception
            :contentWidth="contentWidth"
            :formInline="formInline"
            :active="activeName"
            @refresh="refresh"
          />
        </div>
        <div class="content-box" v-show="activeName === 'repair'">
          <cve-repair
            :contentWidth="contentWidth"
            :formInline="formInline"
            :active="activeName"
            @refresh="refresh"
          />
        </div>
        <div class="content-box" v-show="activeName === 'configure'">
          <cve-configure
            :contentWidth="contentWidth"
            :formInline="formInline"
            :active="activeName"
            :versionList="versionList"
            :repositories="repositories"
            :maintenances="maintenances"
          />
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import cveAllview from './cveAllview.vue'
import cveConfigure from './cveConfigure.vue'
import cvePerception from './cvePerception.vue'
import cveRepair from './cveRepair.vue'
import cveTerm from './cveTerm.vue'
import request from '@/majun/src/api/interceptor.ts'
import { mapGetters } from 'pinia'
import myDialog from '@/majun/src/components/myDialog.vue'
import axios from '@/majun/src/api/interceptor.ts'
import { getPersonInfo } from '@/majun/src/api/home'
import { vulnerabilityView } from '@/majun/src/api/apiConfig'
import {
  CVE_COLUMNS,
  REPOSITORY_COLUMNS
} from './columns'
import { filterData } from './exportMethods'
import dayjs from 'dayjs'
function paginationSetting () {
  return {
    currentPage: 1,
    pageSizes: [10, 20, 50, 100],
    pageSize: 10,
    layout: 'total, sizes, prev, pager, next, jumper',
    total: 0
  }
}
const formInline = {
  community: '',
  version: '',
  maintenance: '',
  year: [
    dayjs(Date.now())
      .subtract(1, 'year')
      .format('YYYY-MM'),
    dayjs(Date.now()).format('YYYY-MM')
  ],
  repository: '',
  refresh: false
}

export default {
  components: {
    cveRepair,
    cvePerception,
    myDialog,
    cveTerm,
    cveAllview,
    cveConfigure
  },
  data () {
    return {
      tabList: [ 'allView', 'awareness', 'repair' ],
      CVEPagination: paginationSetting(),
      formInline,
      searchRepo: '',
      repositories: [],
      showDialog: false,
      CVEColumns: CVE_COLUMNS,
      CVEList: [],
      fileList: [],
      versionList: [],
      warehouseList: [],
      activeName: 'allView',
      typeOptions: ['EPOL', 'OPEPKG', 'Everything'],
      height: '',
      repoPagination: paginationSetting(),
      repositoryList: [],
      repositoryColumns: REPOSITORY_COLUMNS,
      repositoryPagination: paginationSetting(),
      maintenances: [],
      dateOptions: {
        disabledDate: now => now > Date.now()
      },
      filterWares: [],
      contentWidth: 0,
      softwares: [],
      issueStatus: [],
      levels: [],
      branchFroms: [],
      filterbranchFroms: [],
      branchTos: [],
      filterbranchTos: [],
      slos: [],
      cveDataFilters: {},
      changeScreen: true,
      issuePlanClosedTime: [],
      synchronizeTime: '',
      syncVulnerabilityLoading: false,
      communityList: []
    }
  },
  watch: {
    formInline: {
      handler: function () {
        this.getMaintenanceLabels()
      },
      deep: true
    }
  },
  methods: {
    getSynchronizeTime () {
      const url = `/cve-repair/get-synchronize-time/${this.formInline.community}`
      getPersonInfo(url, 'post').then(res => {
        if (res.code === 200) {
          this.synchronizeTime = res.result
        } else {
          this.synchronizeTime = ''
        }
      })
    },
    syncVulnerabilityRefresh () {
      if (!this.formInline.community) {
        this.$message.warning('未选择社区或此社区未接入漏洞看板！')
        return
      }
      if (this.syncVulnerabilityLoading) return
      this.syncVulnerabilityLoading = true
      this.$notify({
        title: this.$t('cve.info'),
        message: this.$t('cve.SyncStarted'),
        position: 'top-right',
        type: 'info'
      })
      axios({
        url: `${vulnerabilityView}/cve-repair/save-cve-details/${this.formInline.community}`,
        method: 'post'
      }).then(res => {
        if (res.code === 200) {
          setTimeout(() => {
            this.syncVulnerabilityLoading = false
            this.$notify({
              title: this.$t('home.success'),
              message: this.$t('cve.SyncCompletedMsg'),
              position: 'top-right',
              type: 'success'
            })
            this.getSynchronizeTime()
            this.refresh()
          }, 2 * 60 * 1000)
        } else {
          this.$message.error(res.message)
        }
      }).catch(error => {
        this.syncVulnerabilityLoading = false
        this.$message.error(error.message)
      })
    },
    getRepositoryLabel () {
      request({
        url: `${vulnerabilityView}/cve-repair/query-repository-type/${this.formInline.community}`,
        method: 'post',
        headers: { hide: true }
      }).then(res => {
        if (res.code === 200) {
          this.repositories = res.result.repositoryType.map(item => ({
            label: item || '无标签',
            value: item
          }))
        } else {
          this.$message.error(res.message)
        }
      }).catch(() => {
        this.repositories = []
      })
    },
    getMaintenanceLabels () {
      request({
        url: `${vulnerabilityView}/cve-repair/get-person-label`,
        method: 'post',
        data: {
          organization: this.formInline.community
        },
        headers: { hide: true }
      }).then(res => {
        if (res.code === 200) {
          this.maintenances = res.result.data.map(item => ({
            label: item,
            value: item
          }))
        } else {
          this.$message.error(res.message)
        }
      }).catch(() => {
        this.maintenances = []
      })
    },
    uploadLabel ({ file }) {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('organization', this.formInline.community)
      request({
        url: `${vulnerabilityView}/excel/v1/cveRepair/upload`,
        data: formData,
        method: 'post'
      })
        .then(res => {
          if (res.code === 200) {
            this.$message.success({ message: res.message })
            this.getMaintenanceLabels()
          } else {
            this.$message.error(res.message)
          }
        })
    },
    getRepository () {
      request({
        url: `${vulnerabilityView}/cve-recognize/getRepositoryType`,
        data: {
          organization: this.formInline.community,
          name: this.filterWares,
          pageNum: this.repositoryPagination.currentPage,
          pageSize: this.repositoryPagination.pageSize,
          branchTo: this.filterbranchTos,
          branchFrom: this.filterbranchFroms
        },
        method: 'post',
        headers: { hide: true }
      }).then(res => {
        if (res.code === 200) {
          this.repositoryList = res.result.data
          this.repositoryPagination.total = res.result.size
        } else {
          this.$message.error(res.message)
        }
      }).catch(() => {
        this.repositoryList = []
      })
    },
    handleCheckAllChange (val, row) {
      const labels = val ? this.typeOptions : []
      row.isIndeterminate = false
      this.changeType(row, labels)
    },
    repoTypeChange (value, item) {
      const labels = JSON.parse(JSON.stringify(item.repositoryLabels))
      labels.includes(value)
        ? labels.splice(
          labels.findIndex(i => i === value),
          1
        )
        : labels.push(value)
      this.changeType(item, labels)
    },
    itemChange (row, type) {
      this.repoTypeChange(type, row)
    },
    changeType (item, labels) {
      request({
        url: `${vulnerabilityView}/cve-repair/set-repository-type`,
        method: 'post',
        data: {
          repositoryInfo: [{ repositoryName: item.repositoryName, labels }],
          organization: this.formInline.community
        },
        headers: { hide: true }
      }).then((res) => {
        if (res.code === 200) {
          item.repositoryLabels = labels
          this.isSelectAll()
        } else {
          this.$message.error(res.message)
        }
      })
    },
    getWarehouse () {
      request({
        method: 'post',
        url: `${vulnerabilityView}/cve-repair/get-repository`,
        data: {
          organization: this.formInline.community,
          repositoryName: this.searchRepo,
          pageNum: this.repoPagination.currentPage,
          pageSize: this.repoPagination.pageSize
        },
        headers: { hide: true }
      }).then(res => {
        if (res.code === 200) {
          res.result.repositorySet.forEach(item => {
            if (!item.repositoryLabels) {
              item.repositoryLabels = []
            } else {
              item.repositoryLabels = [...new Set(item.repositoryLabels)]
            }
          })
          this.warehouseList = res.result.repositorySet
          this.repoPagination.total = res.result.size
          this.isSelectAll()
        } else {
          this.$message.error(res.message)
        }
      })
    },
    isSelectAll () {
      let [everyCount, epolCount, opepkgCount] = [0, 0, 0]
      this.warehouseList.forEach(item => {
        item.repositoryLabels.includes('Everything') && everyCount++
        item.repositoryLabels.includes('EPOL') && epolCount++
        item.repositoryLabels.includes('OPEPKG') && opepkgCount++
      })
      this.everyAll = everyCount === this.warehouseList.length
      this.opepkgAll = opepkgCount === this.warehouseList.length
      this.epolAll = epolCount === this.warehouseList.length
      this.everyIsIndeterminate =
        everyCount > 0 && everyCount < this.warehouseList.length
      this.opepkgIsIndeterminate =
        opepkgCount > 0 && opepkgCount < this.warehouseList.length
      this.epolIsIndeterminate =
        epolCount > 0 && epolCount < this.warehouseList.length
    },
    allChange (val, type) {
      const list = filterData(
        ['repositoryLabels', 'repositoryName'],
        this.warehouseList
      )
      list.forEach(item => {
        if (val && !item.repositoryLabels.includes(type)) {
          item.repositoryLabels.push(type)
        }
        if (!val) {
          this.arrayRemoveItem(item.repositoryLabels, type)
        }
        item.labels = item.repositoryLabels
      })
      request({
        url: `${vulnerabilityView}/cve-repair/set-repository-type`,
        method: 'post',
        data: {
          repositoryInfo: filterData(['repositoryName', 'labels'], list),
          organization: this.formInline.community
        },
        headers: { hide: true }
      }).then((res) => {
        if (res.code === 200) {
          this.warehouseList = list
          this.isSelectAll()
        } else {
          this.$message.error(res.message)
        }
      })
    },
    getTabPlaneHeight () {
      this.height =
        document.querySelector('.cve-container').clientHeight -
        this.$refs.form.$el.clientHeight
    },
    getVersion () {
      this.versionList = []
      request({
        method: 'post',
        url: `${vulnerabilityView}/cve-repair/get-branches/${this.formInline.community}`,
        headers: { hide: true }
      }).then(res => {
        if (res.code === 200) {
          if (
            Array.isArray(res.result.branchSet) &&
          res.result.branchSet.length
          ) {
            this.versionList = res.result.branchSet.map(item => ({
              label: item,
              value: item
            }))
          }
        } else {
          this.$message.error(res.message)
        }
      }).catch(() => {
        this.versionList = []
      })
    },
    setCommunity (value) {
      this.formInline.community = value[1]
      this.communityList = [{ label: value[1], value: value[1] }]
      if (value[1]) {
        this.init()
      }
    },
    init () {
      this.getVersion()
      this.getRepositoryLabel()
      this.getSynchronizeTime()
    },
    checkCommunity (value) {
      if (value[1] === this.formInline.community) {
        return
      }
      request({
        method: 'post',
        url: `${vulnerabilityView}/cve-repair/check-is-cve/${value[1]}`,
        headers: { hide: true }
      }).then(res => {
        if (res.code === 200 && res.result) {
          this.setCommunity(value)
        } else {
          this.$message.warning('此社区未接入漏洞看板！')
          this.formInline.community = ''
        }
      })
    },
    refresh () {
      this.formInline.refresh = !this.formInline.refresh
    }
  },
  computed: {
    ...mapGetters(['getCommunity', 'getUser'])
  },
  mounted () {
    this.contentWidth =
      document.querySelector('.cve-container').clientWidth - 40
    this.getTabPlaneHeight()
    if (this.getCommunity && this.getCommunity[1] && this.$route.path === '/cloud/cve') {
      this.checkCommunity(this.getCommunity)
    }
  },
  created () {
    this.formInline.community = ''
  }
}
</script>
<style scoped lang="less">
  /deep/.el-form.topForm .el-form-item__label-wrap{
    margin-left: 0 !important;
  }
</style>
