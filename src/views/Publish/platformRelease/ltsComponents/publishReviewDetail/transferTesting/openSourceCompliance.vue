<template>
  <div class="openSourceCompliance-container">
    <div class="openSource-top">
      <div
        v-for="item in config"
        :key="item.prop"
        class="rate-item"
      >
        <div class="rate">
          <div class="num">{{ rateInfo[item.prop].rate }}</div>
          <div class="label">{{ $t(item.label) }}</div>
        </div>
        <div class="progress">
          <el-progress
            :stroke-width="18" 
            :percentage="getPercentage(rateInfo[item.prop].rate)"
            :format="(val) => { return `${rateInfo[item.prop].complete}/${rateInfo[item.prop].total}` }"
            color="#67c23a"
          >
          </el-progress>
          <div class="num-list">
            <div class="num-item">
              <span class="txt">{{ $t('CVETable.total') }}：</span>
              <span>{{ rateInfo[item.prop].total }}</span>
            </div>
            <div class="num-item">
              <span class="txt">{{ $t('staticCheck.detail.question.handled') }}：</span>
              <span>{{ rateInfo[item.prop].complete }}</span>
            </div>
            <div class="num-item">
              <span class="txt">{{ $t('platformRelease.surplus') }}：</span>
              <span>{{ rateInfo[item.prop].incomplete }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="openSource-table">
      <platform-table
        hasBorder
        :tableData="tableData"
        :columns="columns"
        :pagination="pagination"
        @sizeChange="sizeChange"
        @currentPageChange="currentPageChange"
        @goPath="goPath"
        @goSca="goSca"
      />
    </div>
  </div>
</template>

<script>

function defaultPagination () {
  return {
    currentPage: 1,
    pageSizes: [10, 20, 50, 100],
    pageSize: 10,
    layout: 'total, sizes, prev, pager, next, jumper',
    total: 0
  }
}

import PlatformTable from '@/views/Publish/platformRelease/updateComponents/platformTable.vue';
import { openSourceComplianceColumns } from '@/views/Publish/platformRelease/ltsComponents/columns.js';
import {
  getComplianceSum,
  getOpenSourceComplianceData,
  getToken
} from '@/api/PlatformRelease/api';
import { goToNotice } from '@/utils/until.js';
import Cookies from 'js-cookie';

const config = [
  { label: 'platformRelease.warehouseRate', prop: 'repoData' },
  { label: 'platformRelease.alarmRate', prop: 'fileData' },
];
const statusColorConfig = {
  success: 'lightGreen',
  fail: 'red'
}

export default {
  name: 'openSourceCompliance',
  props: {},
  data () {
    return {
      pagination: defaultPagination(),
      tableData: [],
      columns: openSourceComplianceColumns,
      config,
      rateInfo: {
        repoData: {},
        fileData: {}
      },
      token: '',
      csrfToken: ''
    }
  },
  components: {
    PlatformTable
  },
  computed: {},
  async mounted () {
    const { token } = await getToken();
    this.token = token;
    // this.csrfToken = Cookies.get('csrf-token');
    this.csrfToken = Cookies.get('csrf-token-open-li-bing');
    this.getComplianceRate();
    this.getTableData();
  },
  created () {},
  watch: {},
  methods: {
    getPercentage(percent) {
      return percent ? parseFloat(percent.replace('%', '')) : 0
    },
    getComplianceRate() {
      const data = {
        authentication: this.token,
        'csrf-token': this.csrfToken,
        referer: 'https://sca.osinfra.cn/'
      }
      getComplianceSum(
        {
          data
        }
      ).then(res => {
        const { code, result } = res
        if(code === 200) {
          this.rateInfo = { ...result }
        } else {
          this.rateInfo = {
            repoData: {},
            fileData: {}
          }
          this.$message.error(res.message)
        }
      }).catch(error => {
        this.rateInfo = {
          repoData: {},
          fileData: {}
        }
        this.$message.error(error.message)
      })
    },
    getTableData() {
      const data = {
        currentPage: this.pagination.currentPage,
        pageSize: this.pagination.pageSize,
        authentication: this.token,
        'csrf-token': this.csrfToken,
        referer: 'https://sca.osinfra.cn/'
      };
      getOpenSourceComplianceData(
        {
          data
        }
      ).then(res => {
        if(res.code === 200) {
          const { totalNumber, list } = res.result;
          this.pagination.total = totalNumber;
          list.forEach(item => {
            item.statusColor = statusColorConfig[item.scanResult];
          });
          this.tableData = list;
        } else {
          this.$message.error(res.message);
        }
      }).catch(error => {
        this.$message.error(error.message);
      })
    },
    sizeChange(val) {
      this.pagination.pageSize = val;
      this.pagination.currentPage = 1;
      this.getTableData();
    },
    currentPageChange(val) {
      this.pagination.currentPage = val;
      this.getTableData();
    },
    goPath({ data }) {
      let url = data.reposUrl;
      if (url) {
        goToNotice(url);
      }
    },
    goSca() {
      this.$router.push('/personalScandTaskInfor')
    },
  }
}
</script>
<style lang="less" scoped>
.openSourceCompliance-container{
  .openSource-top{
    display: flex;
    justify-content: space-between;
    .rate-item{
      width: calc(50% - 20px);
      height: 115px;
      box-shadow: 0px 3px 8px 0px rgba(140,140,140,0.2);
      border-radius: 8px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 30px;
      .rate{
        .num{
          font-weight: 800;
          font-size: 28px;
          color: #333663;
        }
        .label{
          margin-top: 6px;
          font-size: 14px;
          color: #666666;
        }
      }
      .progress{
        width: 65%;
        .el-progress{
          display: flex;
          align-items: center;
          /deep/.el-progress__text{
            font-size: 14px !important;
            margin-left: 15px;
          }
        }
        .num-list{
          margin-top: 10px;
          display: flex;
          align-items: center;
          .num-item{
            margin-right: 20px;
            color: #333663;
            .txt{
              color: #666666;
            }
          }
        }
      }
    }
  }
  .openSource-table{
    margin-top: 20px;
  }
}
</style>
