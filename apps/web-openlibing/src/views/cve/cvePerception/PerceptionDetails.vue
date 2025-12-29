<template>
  <div class="tabContent">
    <div class="tableTop">
      <div class="queryList">
        <div class="topBtns">
          <el-button
            type="primary"
            :disabled="!awarenessSelection.length"
            @click="openDialog('stock')"
            v-if="canHandle('loophole_perception_details:stock')"
          >
            {{ $t('cve.stockVulnerabilitySetting') }}
          </el-button>
          <el-button
            type="primary"
            :disabled="!awarenessSelection.length"
            @click="openDialog('abnormal')"
            v-if="canHandle('loophole_perception_details:update')"
          >
            {{ $t('cve.setting') }}
          </el-button>
        </div>
      </div>
      <div class="setting-btns">
        <el-button
          v-if="canHandle('loophole_perception_details:download')"
          text
          class="has-icon"
          @click="downloadAwareness"
        >
          <span class="iconfont icon-daochu"></span>
          {{ $t('common.exportRuleSet') }}
        </el-button>
      </div>
    </div>
    <my-table
      v-loading="awarenessDetailLoading"
      @filter="filter"
      @sort="sortAwareness"
      :dataList="awarenessDetailList"
      :columns="awarenessDetailColumns"
      :pagination="awarenessDetailPagination"
      border
      @sizeChange="awarenessSizeChange"
      @pageChange="awarenessCurrentChange"
      @exportData="downloadAwareness"
      @selectionChange="awarenessSelectionChange"
      @getOptions="(info, qType) => getOptions($refs.table, info, qType)"
      :options="{
        community: formInline.community,
        queryType: 'perceive',
      }"
      ref="table"
      height="calc(100vh - 445px)"
    />

    <my-dialog
      v-model:showDialog="showDialog"
      :showConfirm="false"
      :showCancel="false"
      :title="$t('cve.setting')"
      width="70%"
      @cancelClick="showDialog = false"
      @close="showDialog = false"
    >
      <el-form
        :model="abnormalInfo"
        label-width="auto"
        :rules="ruleList"
        ref="abnormalInfoForm"
        label-position="top"
        class="form-common"
      >
        <el-form-item
          :label="
            dialogType === 'stock'
              ? $t('CVETable.stockReason')
              : $t('cve.abnormalReason')
          "
          prop="reason"
          class="row"
        >
          <el-input
            v-model="abnormalInfo.reason"
            placeholder=""
            type="textarea"
            :rows="5"
          ></el-input>
        </el-form-item>
      </el-form>
      <div class="dialog-btns">
        <el-button type="primary" class="txt-btn" @click="saveInfo">{{
          $t('CVETable.save')
        }}</el-button>
        <el-button type="info" class="txt-btn" @click="showDialog = false">{{
          $t('platformRelease.cancel')
        }}</el-button>
      </div>
    </my-dialog>
  </div>
</template>
<script>
import dayjs from 'dayjs';
import {
  AWARENESS_DETAIL_COLUMNS,
  formatSeriesTime,
  baseCveUrl,
} from '../columns.js';
import myTable from '@/components/myTable.vue';
import myDialog from '@/components/myDialog.vue';
import { exportExcelData } from '../exportMethods';
import { CSV_RULE } from '@/utils/until.js';
import { vulnerabilityView } from '@/views/cve/constant.ts';
import { getOptions } from '../shared.ts';
import { apiClientInstant } from '@/api/api.ts';

function paginationSetting() {
  return {
    currentPage: 1,
    pageSizes: [10, 20, 50, 100],
    pageSize: 10,
    layout: 'sizes, total, prev, pager, next',
    total: 0,
  };
}
export default {
  name: 'PerceptionDetails',
  setup() {
    return {
      getOptions,
    };
  },
  props: {
    formInline: {
      type: Object,
      required: true,
    },
    active: String,
    cveActive: String,
  },
  components: {
    myTable,
    myDialog,
  },
  data() {
    return {
      awarenessDetailList: [],
      awarenessDetailColumns: AWARENESS_DETAIL_COLUMNS,
      awarenessDetailPagination: paginationSetting(),
      awarenessSelection: [],
      showDialog: false,
      abnormalInfo: { reason: '' },
      ruleList: {
        reason: [
          { required: true, message: '必填', trigger: 'blur' },
          CSV_RULE,
        ],
      },
      awarenessDetailLoading: false,
      dialogType: '',
      cveDataFilters: {},
      changeScreen: true,
    };
  },
  watch: {
    formInline: {
      handler: function () {
        if (
          this.active === 'awareness' &&
          this.cveActive === 'awarenessDetail'
        ) {
          this.initData();
        } else {
          this.changeScreen = true;
        }
      },
      deep: true,
    },
    cveActive: function (newVal) {
      if (this.active === 'awareness' && newVal === 'awarenessDetail') {
        if (this.changeScreen) {
          this.initData();
        }
      }
    },
    active: function (newVal) {
      if (newVal === 'awareness' && this.cveActive === 'awarenessDetail') {
        if (this.changeScreen) {
          this.initData();
        }
      }
    },
  },
  methods: {
    initData() {
      this.awarenessDetailPagination.currentPage = 1;
      this.cveDataFilters = {};
      this.getAwareness();
      this.changeScreen = false;
    },
    getAwareness(sort) {
      this.awarenessDetailLoading = true;
      apiClientInstant
        .post(
          `${vulnerabilityView}/cve-repair/details`,
          {
            data: {
              branchesName: this.formInline.version,
              seriesTime: formatSeriesTime(this.formInline.year),
              repositoryType: this.formInline.repository,
              personLabel: this.formInline.maintenance,
              pageNum: this.awarenessDetailPagination.currentPage,
              pageSize: this.awarenessDetailPagination.pageSize,
              organization: this.formInline.community,
              sort: sort,
              queryType: 'perceive',
              userLogin: undefined, // this.filterCreators,
              affectedSoftware: this.filterWares,
              ...this.cveDataFilters,
            },
          },
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            this.awarenessDetailList = res.result.list.map((item) => {
              item.cveNumUrl = `${baseCveUrl}${item.cveNum}`;
              return { ...item };
            });
            this.awarenessDetailPagination.total = res.result.size;
          } else {
            this.awarenessDetailList = [];
            this.$message.error(res.message);
            this.awarenessDetailPagination.total = 0;
          }
          this.awarenessDetailLoading = false;
        })
        .catch(() => {
          this.awarenessDetailLoading = false;
        });
    },
    awarenessCurrentChange(page) {
      this.awarenessDetailPagination.currentPage = page;
      this.getAwareness();
    },
    awarenessSizeChange(size) {
      this.awarenessDetailPagination.pageSize = size;
      this.awarenessDetailPagination.currentPage = 1;
      this.getAwareness();
    },
    awarenessSelectionChange(val) {
      this.awarenessSelection = val;
    },
    sortAwareness({ order }) {
      this.getAwareness(order === 'descending' ? 'publicDesc' : 'publicAsc');
    },
    downloadAwareness() {
      if (this.awarenessDetailList.length) {
        const options = {
          branchesName: this.formInline.version,
          seriesTime: formatSeriesTime(this.formInline.year),
          repositoryType: this.formInline.repository,
          personLabel: this.formInline.maintenance,
          organization: this.formInline.community,
          queryType: 'perceive',
          userLogin: undefined, // this.filterCreators,
          affectedSoftware: this.filterWares,
          ...this.cveDataFilters,
        };
        exportExcelData(
          'cveRepair/export-cve-perceive-data',
          options,
          '漏洞感知详情报表',
        );
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty'),
        });
      }
    },
    filter({ name, data }) {
      this.cveDataFilters[name] = data.map((item) => item.value);
      this.awarenessDetailPagination.currentPage = 1;
      this.getAwareness();
    },
    openDialog(type) {
      if (!this.awarenessSelection.length) {
        this.$message.warning('请选择至少一条数据！');
        return;
      }
      if (this.$refs['abnormalInfoForm']) {
        this.$refs['abnormalInfoForm'].resetFields();
      }
      this.abnormalInfo.reason = '';
      this.showDialog = true;
      this.dialogType = type;
    },
    saveInfo() {
      this.$refs['abnormalInfoForm'].validate((valid) => {
        if (valid) {
          const cveIds = this.awarenessSelection.map((item) => item.id);
          let data = {};
          let url = '';
          if (this.dialogType === 'stock') {
            url = `${vulnerabilityView}/cve-repair/add-lnventory-state/${this.formInline.community}`;
            data = {
              cveIds,
              lnventoryState: '1',
              lnventoryReason: this.abnormalInfo.reason,
              lnventoryCreateTime: dayjs(new Date()).format(
                'YYYY-MM-DD HH:mm:ss',
              ),
            };
          } else {
            url = `${vulnerabilityView}/cve-repair/add-abnormal-state/${this.formInline.community}`;
            data = {
              cveIds,
              abnormalState: '感知异常',
              abnormalReason: this.abnormalInfo.reason,
            };
          }
          apiClientInstant
            .post(url, { data }, { disabledLoading: true })
            .then((res) => {
              if (res.code === 200) {
                this.awarenessDetailPagination.currentPage = 1;
                this.getAwareness();
                this.$message.success('已设置');
                this.showDialog = false;
                this.$emit('refresh');
              } else {
                this.$message.error(res.message);
              }
            })
            .catch((error) => {
              this.$message.error(error.message);
            });
        }
      });
    },
  },
  computed: {},
  mounted() {},
};
</script>
<style scoped lang="less"></style>
