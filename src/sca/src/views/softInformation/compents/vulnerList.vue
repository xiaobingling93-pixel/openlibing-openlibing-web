<template>
  <div class="vulner-list-content">
    <div class="title">
      <div class="icons">
        <span class="black" />
        <span class="blue" />
      </div>
      {{ label }}
    </div>
    <el-table
      :data="tableData"
      height="auto"
      style="width: 100%"
      :header-row-style="{
        border:'1px solid #E2E3E8',
      }"
      :header-cell-style="{
        background: '#F0F3F7',
        height: '48px',
        fontWeight: 'bold',
        color: '#000000',
        border: 'none'
      }"
      :row-style="{
        height: '48px',
      }"
      :cell-style="{
        color: '#000000',
        fontSize: '14px',
        borderColor: '#EEF0F1'
      }"
    >
      <template v-slot:empty>
        <Empty />
      </template>
      <el-table-column
        v-for="item in columns"
        :key="item.prop"
        :prop="item.prop"
        :min-width="item.minWidth"
        show-overflow-tooltip
      >
        <template v-slot:header>
          <span>{{ item.label }}</span>
          <el-tooltip v-if="item.tip" effect="light" placement="bottom">
            <template v-slot:content>
<div  style="line-height: 20px">
              <div v-for="(tip, index) in item.tip" :key="index">{{ tip }}</div>
              <div v-if="item.prop === 'approveStatus'">
                当前准入规则为openEuler社区许可证表清单，具体清单请
                <span style="color: #4971FF;cursor:pointer;" @click="jumpToUrl">点击</span>
              </div>
            </div>
</template>
            <i style="margin-left:5px;color:#9199ab" class="el-icon-question" />
          </el-tooltip>
        </template>
        <template v-slot="scope">
          <span v-if="item.prop === 'severity'">{{ scope.row[item.prop] | switchVulner }}</span>
          <span v-else-if="item.prop === 'reported'">{{ scope.row[item.prop] | switchTime }}</span>
          <span v-else :class="{red: item.hasColor && scope.row[item.prop] === 'yes'}">{{ scope.row[item.prop] || '--' }}</span>
        </template>
      </el-table-column>
    </el-table>
    <sca-pagination
      :hidden="pagesConfig.total < maxSize"
      :modelValue.page="pagesConfig.pageNo"
      :modelValue.limit="maxSize"
      :total="pagesConfig.total"
      @pagination="fetchData"
    />
  </div>
</template>
<script>
import util from '@/sca/src/utils/UtilCompent'
import Empty from '@/sca/src/components/Empty.vue'
import { COMPLIANCE_URL } from '@/sca/src/assets/js/config.json'
import { windowOpenNewTab } from '@/sca/src/utils/open.js'

export default {
  name: 'VulnerListCompent',
  filters: {
    switchVulner(val) {
      const VulnerLevelList = {
        CRITICAL: '致命',
        HIGH: '高',
        MODERATE: '中',
        MEDIUM: '中',
        LOW: '低',
        UNKNOWN: '未知'
      }
      return VulnerLevelList[val] || '--'
    },
    switchTime(val) {
      return !val ? '--' : util.formatDate(val, 'time')
    }
  },
  components: {
    Empty
  },
  props: {
    vulnerLists: {
      type: Array,
      require: true,
      default: () => {
        return []
      }
    },
    columns: {
      type: Array,
      require: true,
      default: () => {
        return []
      }
    },
    name: {
      type: String,
      default: 'vulnerLists' // vulnerLists copyrights licenses
    },
    label: {
      type: String,
      default: ''
    },
    maxSize: {
      type: Number,
      default: 10
    }
  },
  data() {
    return {
      tableData: [],
      pagesConfig: {
        pageNo: 1,
        total: 0
      }
    }
  },
  mounted() {
    this.init()
  },
  methods: {
    init() {
      this.pagesConfig.total = this.vulnerLists.length
      if (!util.isEmptyValue(this.vulnerLists)) {
        this.fetchData()
      }
    },

    // 前台分页
    fetchData(pages) {
      const pageNo = pages && pages.page || 1
      const pageSize = pages && pages.limit || this.maxSize
      this.tableData = this.vulnerLists.slice((pageNo - 1) * pageSize, pageNo * pageSize)
    },
    jumpToUrl() {
      windowOpenNewTab(COMPLIANCE_URL)
    }
  }
}
</script>
<style lang="scss" scoped>
.vulner-list-content{
  .title{
    font-size: 14px;
    font-weight: bold;
    color: #191A35;
    margin-bottom: 16px;
    .icons{
      display: inline-block;
      span{
        display: inline-block;
        height: 10px;
        width: 10px;
        border-radius: 50%;
        &.blue{
          background-color: #BBCAFF;
          margin-left: -8px;
        }
        &.black{
          background-color: #4971FF;
        }
      }
    }
  }
  &:deep .cell .red{
    color: #F06077;
  }
}

</style>
