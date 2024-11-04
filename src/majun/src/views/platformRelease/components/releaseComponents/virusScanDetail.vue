<template>
  <div class="VirusScanDetail-container">
    <el-dialog
      v-if="showDialog"
      :visible.sync="showDialog"
      :title="$t('platformRelease.scanResult')"
      width="1100px"
      custom-class="releaseDialog"
      append-to-body
      @close="showDialog = false"
    >
      <div style="padding-bottom: 25px;">
        <PlatformTable
          :tableData="dataList"
          :columns="virusColumns"
          :showPagination="false"
          :hasReleaseAuth="hasReleaseAuth"
        />
      </div>

    </el-dialog>
  </div>
</template>

<script>

import { mapGetters } from 'pinia'
import PlatformTable from '../platformTable'
import { virusScanDetailColumns } from '../columns.js'
import { getPlatformReleaseInfo } from '@/majun/src/api/home'

const virusScanResultColor = {
  fail: 'red',
  success: 'lightGreen'
}

export default {
  name: 'virusScanDetail',
  props: {
    reviewId: {
      type: String,
      default: ''
    },
    hasReleaseAuth: {
      type: Boolean,
      default: false
    }
  },
  watch: {},
  data () {
    return {
      showDialog: false,
      virusColumns: virusScanDetailColumns,
      dataList: []
    }
  },
  components: {
    PlatformTable
  },
  computed: {
    ...mapGetters(['getUser'])
  },
  mounted () {

  },
  methods: {
    getTableData (prop) {
      const url = '/publish/jenkins/queryVirusScanDetails'
      const types = {
        total: 'all',
        pass: 'success',
        fail: 'fail'
      }
      getPlatformReleaseInfo(url, 'post', {}, {
        reviewId: this.reviewId,
        type: types[prop]
      }).then(res => {
        if (res && res.code === 200) {
          res.result.forEach(item => {
            item.virusScanResultColor = virusScanResultColor[item.virusScanResult] || 'white'
          })
          this.dataList = res.result
        } else {
          this.$message.error(res.message)
          this.dataList = []
        }
      }).catch(() => {
        this.dataList = []
      })
    }
  }
}
</script>
<style lang="less" scoped>
.VirusScanDetail-container {

}
</style>
