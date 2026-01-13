<template>
  <div class="tabContent">
    <div class="tableTop">
      <div class="queryList">
        <div class="topBtns">
          <el-button
            v-if="canHandle('person_liable_data:add')"
            type="primary"
            @click="openDialog(null)"
          >
            {{ $t('CVETable.add') }}
          </el-button>
          <el-button
            v-if="canHandle('unpublished_cve_report:download')"
            type="primary"
            :disabled="!selectedData.length"
            @click="openSelectionDialog"
          >
            {{ $t('staticCheck.BatchModify') }}
          </el-button>
        </div>
      </div>
      <div class="setting-btns">
        <el-button
          v-if="canHandle('person_liable_data:download')"
          text
          class="has-icon"
          @click="downloadExcel"
        >
          <span class="iconfont icon-daochu"></span>
          {{ $t('common.exportRuleSet') }}
        </el-button>
      </div>
    </div>
    <div id="person">
      <my-table
        v-loading="tableLoading"
        :dataList="personList"
        :columns="personColumns"
        @sizeChange="personSizeChange"
        @pageChange="personCurrentChange"
        :pagination="pagination"
        border
        @handleUpdate="
          (val) => {
            openDialog(val);
          }
        "
        @handleDelete="handleDeletePerson"
        @filter="personFilter"
        @getOptions="(info, qType) => getOptions($refs.table, info, qType)"
        @selectionChange="selectionChange"
        :options="{
          community: formInline.community,
          queryType: 'person_label',
        }"
        ref="table"
        height="calc(100vh - 445px)"
      />
    </div>
    <my-dialog
      v-model:showDialog="showDialog"
      :showConfirm="false"
      :showCancel="false"
      :title="dialogTitle"
      width="70%"
      :closeOnClickModal="false"
      @cancelClick="showDialog = false"
      @close="showDialog = false"
    >
      <el-form
        :model="personInfo"
        :rules="ruleList"
        ref="personInfoForm"
        label-position="top"
        class="form-common"
      >
        <template v-for="(item, itemIndex) in personFormItems" :key="itemIndex">
          <el-form-item :label="$t(item.label)" :prop="item.prop">
            <el-input
              v-model="personInfo[item.prop]"
              :placeholder="item.placeholder"
              :type="item.type"
            ></el-input>
          </el-form-item>
        </template>
        <el-form-item
          :label="$t('cve.modifyReason')"
          v-if="dialogType !== 'add'"
          class="row"
        >
          <el-input v-model="personInfo.reason"></el-input>
        </el-form-item>
      </el-form>
      <div class="dialog-btns">
        <template v-if="dialogType === 'batchUpdate'">
          <el-popconfirm
            v-if="!personInfo.personLabels || !personInfo.persons"
            :title="confirmTitle"
            cancel-button-type=""
            @confirm="saveModifyPersonInfo"
          >
            <template #reference>
              <el-button type="primary" class="txt-btn">
                {{ $t('CVETable.save') }}
              </el-button>
            </template>
          </el-popconfirm>
          <el-button
            v-else
            type="primary"
            class="txt-btn"
            @click="saveModifyPersonInfo"
          >
            {{ $t('CVETable.save') }}
          </el-button>
        </template>
        <el-button
          v-else
          type="primary"
          class="txt-btn"
          @click="savePersonInfo"
        >
          {{ $t('CVETable.save') }}
        </el-button>
      </div>
    </my-dialog>
  </div>
</template>
<script>
import myTable from '@/components/myTable.vue';
import myDialog from '@/components/myDialog.vue';
import { exportExcelData } from './exportMethods';
import {
  PERSON_COLUMNS,
  PERSON_FORMITEMS,
  PERSON_BATCH_MODIFY_FORMITEMS,
  formatSeriesTime,
} from './columns';
import { CSV_RULE } from '@/utils/until.js';
import { getOptions } from './shared.ts';
import { apiClientInstant } from '@/api/api.ts';
import { vulnerabilityView } from '@/views/cve/constant.ts';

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
  setup() {
    return {
      getOptions,
    };
  },
  props: ['formInline', 'active', 'cveActive'],
  components: {
    myTable,
    myDialog,
  },
  data() {
    return {
      personList: [],
      personColumns: PERSON_COLUMNS,
      personFormItems: [],
      changeScreen: true,
      pagination: paginationSetting(),
      showDialog: false,
      personInfo: {},
      ruleList: {
        software: [
          { required: true, message: '必填', trigger: 'blur' },
          CSV_RULE,
        ],
        sig: [{ required: true, message: '必填', trigger: 'blur' }, CSV_RULE],
        personLabel: [
          { required: true, message: '必填', trigger: 'blur' },
          CSV_RULE,
        ],
        person: [CSV_RULE],
      },
      dialogType: 'add',
      queryList: {
        software: [],
        sig: [],
        person: [],
        personLabel: [],
        personNotices: [],
      },
      tableLoading: false,
      selectedData: [],
      dialogTitle: '',
    };
  },
  mounted() {},
  computed: {
    confirmTitle() {
      const { personLabels, persons } = this.personInfo;
      if (!personLabels) {
        return '责任团队为空，确认提交？';
      } else if (!persons) {
        return '责任人为空，确认提交？';
      } else {
        return '';
      }
    },
  },
  methods: {
    getPersonData() {
      this.tableLoading = true;
      const url = `/cve-repair/get-maintenance-respons/${this.formInline.community}`;
      const params = {
        seriesTime: formatSeriesTime(this.formInline.year),
        pageNum: this.pagination.currentPage,
        pageSize: this.pagination.pageSize,
        ...this.queryList,
      };
      apiClientInstant
        .post(
          `${vulnerabilityView}${url}`,
          { data: params },
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            this.personList = res.result.list.map((item) => {
              item.personNotice = item.personNotices
                ? item.personNotices.join(';')
                : '';
              return { ...item };
            });
            this.pagination.total = res.result.count;
          } else {
            this.personList = [];
            this.Pagination.total = 0;
            this.$message.error(res.message);
          }
          this.tableLoading = false;
        })
        .catch(() => {
          this.tableLoading = false;
          this.pagination.total = 0;
          this.personList = [];
        });
    },
    initData() {
      if (!this.formInline.community) {
        this.personList = [];
        return;
      }
      this.queryList = {};
      this.pagination.currentPage = 1;
      this.getPersonData();
      this.changeScreen = false;
    },
    formatOption(data) {
      let res = [];
      if (data && data.length) {
        res = data.map((d) => {
          return { label: d, value: d };
        });
      }
      return res;
    },
    personCurrentChange(val) {
      this.pagination.currentPage = val;
      this.getPersonData();
    },
    personSizeChange(val) {
      this.pagination.currentPage = 1;
      this.pagination.pageSize = val;
      this.getPersonData();
    },
    personFilter({ name, data }) {
      this.queryList[name] = data.map((item) => item.value);
      this.pagination.currentPage = 1;
      this.getPersonData();
    },
    downloadExcel() {
      if (this.personList.length) {
        const options = {
          seriesTime: formatSeriesTime(this.formInline.year),
          ...this.queryList,
        };
        exportExcelData(
          `cveRepair/export-maintenance-respons-info/${this.formInline.community}`,
          options,
          '责任人报表',
        );
      } else {
        this.$message({
          type: 'warning',
          message: this.$t('common.empty'),
        });
      }
    },
    openDialog(param) {
      if (this.$refs['personInfoForm']) {
        this.$refs['personInfoForm'].resetFields();
      }
      this.personInfo = param
        ? {
            ...param.row,
          }
        : {};
      this.dialogType = param ? 'update' : 'add';
      const title =
        this.dialogType === 'add'
          ? this.$t('CVETable.add')
          : this.$t('platformRelease.modify');
      this.dialogTitle = `${title} ${this.$t('CVETable.person')}`;
      this.personFormItems = PERSON_FORMITEMS;
      this.showDialog = true;
    },
    openSelectionDialog() {
      if (!this.selectedData || !this.selectedData.length) {
        this.$message.warning(this.$t('platformRelease.PleaseSelectData'));
        return;
      }
      this.personInfo = {
        ids: this.selectedData.map((item) => item.id),
        personLabel: '',
        person: '',
        reason: '',
      };
      this.dialogType = 'batchUpdate';
      this.dialogTitle = this.$t('staticCheck.BatchModify');
      this.personFormItems = PERSON_BATCH_MODIFY_FORMITEMS;
      this.showDialog = true;
    },
    selectionChange(val) {
      this.selectedData = val;
    },
    savePersonInfo() {
      this.$refs['personInfoForm'].validate((valid) => {
        if (valid) {
          const url = `/cve-repair/add-or-update-personLabel/${this.formInline.community}`;
          const { software, sig, personLabel, person, personNotice, reason } =
            this.personInfo;
          const personNotices = personNotice ? personNotice.split(';') : [];
          const data = {
            personNotices,
            software,
            sig,
            personLabel,
            person,
            reason,
          };
          if (this.dialogType === 'update') {
            data.id = this.personInfo.id;
          }
          apiClientInstant
            .post(
              `${vulnerabilityView}${url}`,
              { data },
              { disabledLoading: true },
            )
            .then((res) => {
              if (res.code === 200) {
                const msg =
                  this.dialogType === 'add'
                    ? this.$t('ruleConfigure.AddedSuccessfully')
                    : this.$t('ruleConfigure.ModifiedSuccessfully');
                this.$message.success(msg);
                this.getPersonData();
                this.showDialog = false;
              } else {
                this.$message.error(res.message);
              }
            })
            .catch((error) => {
              this.$message.error(error.message);
            });
        } else {
          return false;
        }
      });
    },
    saveModifyPersonInfo() {
      const { ids, personLabels, persons, reason } = this.personInfo;
      const url = `/cve-repair/update-personLabel/${this.formInline.community}`;
      const data = {
        ids,
        personLabel: personLabels,
        person: persons,
        reason,
      };
      apiClientInstant
        .post(`${vulnerabilityView}${url}`, { data }, { disabledLoading: true })
        .then((res) => {
          if (res.code === 200) {
            this.getPersonData();
            this.$message.success(
              this.$t('ruleConfigure.ModifiedSuccessfully'),
            );
            this.showDialog = false;
          } else {
            this.$message.error(res.message);
          }
        })
        .catch((error) => {
          this.$message.error(error.message);
        });
    },
    handleDeletePerson(param) {
      this.$confirm(
        this.$t('ruleConfigure.confirmDelete'),
        this.$t('ruleConfigure.tipTitle'),
        {
          confirmButtonText: this.$t('platformRelease.confirm'),
          cancelButtonText: this.$t('feedBack.cancel'),
        },
      )
        .then(() => {
          const id = param.row.id;
          const url = `/cve-repair/delete-personLabel/${this.formInline.community}/${id}`;
          apiClientInstant
            .post(`${vulnerabilityView}${url}`, {}, { disabledLoading: true })
            .then((res) => {
              if (res.code === 200) {
                this.$message.success(
                  this.$t('ruleConfigure.DeleteSuccessfully'),
                );
                this.getPersonData();
                this.showDialog = false;
              } else {
                this.$message.error(res.message);
              }
            })
            .catch((error) => {
              this.$message.error(error.message);
            });
        })
        .catch(() => {
          this.$message.info(this.$t('ruleConfigure.Canceled'));
        });
    },
  },
  watch: {
    formInline: {
      handler: function () {
        if (this.active === 'configure' && this.cveActive === 'person') {
          this.initData();
        } else {
          this.changeScreen = true;
        }
      },
      deep: true,
    },
    cveActive: function (newVal) {
      if (this.active === 'configure' && newVal === 'person') {
        if (this.changeScreen) {
          this.initData();
        }
      }
    },
    active: function (newVal) {
      if (newVal === 'configure' && this.cveActive === 'person') {
        if (this.changeScreen) {
          this.initData();
        }
      }
    },
    '$i18n.locale': function () {
      this.initData();
    },
  },
};
</script>
<style lang="less" scoped>
.icon-btn {
  font-size: 14px;
  color: #000000;
  margin-right: 35px;
  cursor: pointer;
  .iconfont {
    font-size: 16px;
    margin-right: 4px;
  }
  &:hover {
    color: #4971ff;
  }
}
</style>

<style lang="less">
.el-popconfirm .el-popconfirm__action {
  margin-top: 15px;
  text-align: center;
}
</style>
