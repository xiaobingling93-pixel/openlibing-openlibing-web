<template>
  <div class="versionNum-container">
    <div class="right-top">
      <div class="btns">
        <el-button
          v-if="hasReleaseAuth"
          type="primary"
          @click="openDialog('add')"
          >{{ $t('platformRelease.add') }}</el-button
        >
        <el-button
          v-if="hasReleaseAuth"
          type="primary"
          @click="openDialog('batchDelete', null, 'items')"
          >{{ $t('platformRelease.deleteItems') }}</el-button
        >
      </div>
      <div class="search">
        <el-input
          v-model="keyword"
          :placeholder="$t('platformRelease.versionNumKeyword')"
          clearable
          @change="search"
        >
          <template #prefix>
            <el-icon><search /></el-icon>
          </template>
        </el-input>
      </div>
    </div>
    <div class="right-main">
      <PlatformTable
        :tableData="versionNumData"
        :columns="versionNumManagementColumns"
        :pagination="pagination"
        :hasReleaseAuth="hasReleaseAuth"
        @sizeChange="sizeChange"
        @currentPageChange="currentPageChange"
        @selectionChange="selectionChange"
        @handleEdit="
          (val) => {
            openDialog('update', val);
          }
        "
        @handleDelete="
          (val) => {
            openDialog('delete', val);
          }
        "
        multiple
      />
    </div>
    <el-dialog
      v-if="showDialog"
      v-model="showDialog"
      :title="dialogTitle"
      :width="
        dialogType === 'delete' || dialogType === 'batchDelete'
          ? '380px'
          : '730px'
      "
      class="dialog-common"
      :close-on-click-modal="false"
      @close="showDialog = false"
    >
      <template v-if="dialogType === 'delete' || dialogType === 'batchDelete'">
        <DeleteConfirmBox @confirm="saveInfo" @cancel="cancel" />
      </template>
      <template v-else>
        <el-form
          :model="formInfo"
          label-width="120px"
          :rules="versionNumRuleList"
          ref="versionNumForm"
          label-position="top"
          class="form-common"
        >
          <el-form-item
            :label="$t('platformRelease.versionNum')"
            prop="versionNumber"
            class="row"
          >
            <el-input
              v-model="formInfo.versionNumber"
              :placeholder="$t('platformRelease.versionNum')"
            ></el-input>
          </el-form-item>
          <el-form-item
            :label="$t('CVETable.milestone')"
            prop="milestoneList"
            class="row"
          >
            <el-select
              v-model="formInfo.milestoneList"
              multiple
              filterable
              remote
              reserve-keyword
              :remote-method="getFilterMilestoneData"
              collapse-tags
              clearable
              data-class="updateMilestoneLazySelect"
              popper-class="updateMilestoneLazySelect"
              v-select-scroll="loadMore"
              @visible-change="visibleChange"
              @change="getMilestoneResult"
            >
              <el-option
                v-for="(milestone, index) in milestoneOptions"
                :key="index"
                :label="milestone.milestoneName"
                :value="milestone.milestoneName"
              >
              </el-option>
              <el-option
                v-if="selectLoading"
                disabled
                :label="$t('common.loading')"
                value="加载中..."
                style="text-align: center; color: #000; cursor: default"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item
            :label="$t('platformRelease.version')"
            prop="versionType"
            class="row"
          >
            <el-select
              v-model="formInfo.versionType"
              clearable
            >
              <el-option
                v-for="(item, prop) in versionConfig"
                :key="prop"
                :label="item"
                :value="prop"
              >
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item :label="$t('platformRelease.executeTag')" prop="hasTag">
            <el-switch
              v-model="formInfo.hasTag"
              active-value="1"
              inactive-value="0"
            ></el-switch>
          </el-form-item>
          <el-form-item
            :label="$t('platformRelease.multiArchitectureRelease')"
            prop="isMultiVersion"
          >
            <el-switch
              v-model="formInfo.isMultiVersion"
              active-value="1"
              inactive-value="0"
            ></el-switch>
          </el-form-item>
        </el-form>
        <div class="dialog-btns">
          <el-button type="primary" @click="saveInfo">{{
            $t('platformRelease.confirm')
          }}</el-button>
          <el-button type="" class="cancel" @click="cancel">{{
            $t('platformRelease.cancel')
          }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import PlatformTable from '../platformTable';
import DeleteConfirmBox from '../deleteConfirmBox';
import { versionNumManagementColumns } from '../columns';
import {
  getReleaseVersion,
  addReleaseVersion,
  updateReleaseVersion,
  deleteReleaseVersion,
  batchDeleteReleaseVersion,
  getRoundMilestoneList,
} from '@/api/PlatformRelease/api';
import { Search } from '@element-plus/icons-vue';

function defaultPagination() {
  return {
    currentPage: 1,
    pageSizes: [10, 20, 50, 100],
    pageSize: 10,
    layout: 'sizes, total, prev, pager, next',
    total: 0,
  };
}

const versionConfig = {
  0: '在维版本',
  1: '即将发布版本',
  2: '在研版本'
};

export default {
  props: {
    projectId: {
      type: String,
      default: '',
    },
    hasReleaseAuth: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      pagination: defaultPagination(),
      versionNumData: [],
      keyword: '',
      versionNumManagementColumns,
      showDialog: false,
      dialogType: '',
      dialogTitle: '',
      formInfo: {},
      versionNumRuleList: {
        versionNumber: [
          { required: true, message: '请输入版本号', trigger: 'blur' },
          { max: 50, message: '长度不超过50', trigger: 'blur' },
          { validator: this.validatePass, trigger: 'blur' },
        ],
        hasTag: [{ required: true, message: this.$t('common.pleaseSlect') }],
        isMultiVersion: [
          { required: true, message: this.$t('common.pleaseSlect') },
        ],
        versionType: [
          { required: true, message: this.$t('common.pleaseSlect') },
        ],
        milestoneList: [
          {
            required: true,
            message: this.$t('common.pleaseSlect'),
            trigger: 'blur',
          },
        ],
      },
      dialogTitleList: {
        add: 'platformRelease.addVersionNum',
        update: 'platformRelease.updateVersionNum',
        delete: 'platformRelease.deletePrompt',
        batchDelete: 'platformRelease.deletePrompt',
      },
      selectedData: [],
      deleteInfo: {},
      milestoneQuery: {
        pageSize: 10,
        currentPage: 1,
        milestoneName: '',
      },
      milestoneTotalNum: 0,
      milestoneOptions: [],
      selectLoading: false,
      milestoneResult: [],
      versionConfig,
    };
  },
  components: {
    PlatformTable,
    DeleteConfirmBox,
  },
  mounted() {
    this.getversionNumList();
  },
  watch: {
    projectId: function () {
      this.getversionNumList();
    },
  },
  computed: {},
  created() {},
  methods: {
    validatePass(rule, value, callback) {
      if (value.trim() === '') {
        callback(new Error('版本号不能为空格'));
      } else {
        callback();
      }
    },
    openDialog(type, info, subType) {
      this.dialogType = type;
      this.dialogTitle = this.$t(this.dialogTitleList[type]);
      if (type === 'delete' || type === 'batchDelete') {
        // 判断批量删除是否勾选数据
        if (subType === 'items' && !info && !this.selectedData.length) {
          this.$message.warning('请选择需删除的数据！');
          return;
        }
        this.deleteInfo = info ? { ...info.data } : {};
      } else {
        this.milestoneResult = info ? info.data.milestoneList : [];
        this.formInfo = info
          ? {
              ...info.data,
              milestoneList: info.data.milestoneList
                ? info.data.milestoneList.map((m) => m.milestoneName)
                : [],
            }
          : {};
      }
      this.showDialog = true;
    },
    cancel() {
      this.deleteInfo = {};
      this.showDialog = false;
    },
    getversionNumList() {
      const { currentPage, pageSize } = this.pagination;
      const param = {
        versionNumber: this.keyword || '',
        currentPage,
        pageSize,
        projectId: this.projectId,
      };
      getReleaseVersion({
        data: param,
      })
        .then((res) => {
          if (res.code === 200) {
            let { totalNumber, releaseVersions } = res.result;
            const yes = this.$t('staticCheck.scanning.yes');
            const no = this.$t('staticCheck.scanning.no');
            if (releaseVersions && releaseVersions.length) {
              releaseVersions.forEach((item, index) => {
                item.index = index + 1;
                item.executeTag = item.hasTag === '1' ? yes : no;
                item.multiArchitectureRelease =
                  item.isMultiVersion === '1' ? yes : no;
                item.versionTypeZh = versionConfig[item.versionType] || '';
              });
            }
            this.pagination.total = totalNumber;
            this.versionNumData = releaseVersions;
          } else {
            this.versionNumData = [];
          }
        })
        .catch(() => {
          this.versionNumData = [];
        });
    },
    sizeChange(val) {
      this.pagination.currentPage = 1;
      this.pagination.pageSize = val;
      this.getversionNumList();
    },
    currentPageChange(val) {
      this.pagination.currentPage = val;
      this.getversionNumList();
    },
    selectionChange(val) {
      this.selectedData = val;
    },
    search() {
      this.pagination.currentPage = 1;
      this.getversionNumList();
    },
    visibleChange(status) {
      if (status) {
        this.getFilterMilestoneData('');
      }
    },
    getRoundMilestoneData() {
      this.selectLoading = true;
      getRoundMilestoneList(
        {
          data: this.milestoneQuery,
        },
        {
          disabledLoading: true,
        },
      ).then((res) => {
        const { code, result } = res;
        if (code === 200) {
          const { totalNumber, list } = result;
          this.milestoneTotalNum = totalNumber;
          this.milestoneOptions = this.milestoneOptions.concat(list);
        }
        this.selectLoading = false;
      });
    },
    getFilterMilestoneData(val) {
      this.milestoneQuery.milestoneName = val;
      this.milestoneTotalNum = 0;
      this.milestoneOptions = [];
      this.milestoneQuery.currentPage = 1;
      this.getRoundMilestoneData();
    },
    loadMore() {
      const { currentPage, pageSize } = this.milestoneQuery;
      if (currentPage * pageSize < this.milestoneTotalNum) {
        this.milestoneQuery.currentPage++;
        this.getRoundMilestoneData();
      }
    },
    getMilestoneResult(milestoneNames) {
      const initArr = this.milestoneResult || [];
      const resArr = [];
      milestoneNames.forEach((name) => {
        const newItem = this.milestoneOptions.find(
          (option) => option.milestoneName === name,
        );
        const oldItem = initArr.find((option) => option.milestoneName === name);
        if (newItem) {
          resArr.push({
            milestoneName: newItem.milestoneName,
          });
        } else if (oldItem) {
          resArr.push({
            milestoneName: oldItem.milestoneName,
          });
        }
      });
      this.milestoneResult = resArr;
    },
    saveInfo() {
      const dialogType = this.dialogType;
      let param = {};
      let data = {};
      if (dialogType === 'delete' || dialogType === 'batchDelete') {
        // 单条数据删除
        if (JSON.stringify(this.deleteInfo) !== '{}') {
          param = {
            ids: this.deleteInfo.id,
            projectId: this.projectId,
          };
        } else {
          // 批量删除
          param = {
            ids: this.selectedData.map((item) => item.id).join(','),
            projectId: this.projectId,
          };
        }
        this.handleDelete(param);
      } else {
        this.$refs['versionNumForm'].validate((valid) => {
          if (valid) {
            data = {
              ...this.formInfo,
              milestoneList: this.milestoneResult,
            };
            data.projectId = this.projectId;
            delete data.executeTag;
            delete data.multiArchitectureRelease;
            this.handleAddOrUpdate(data);
          }
        });
      }
    },
    handleAddOrUpdate(data) {
      const funMap = {
        add: addReleaseVersion,
        update: updateReleaseVersion,
      };
      funMap[this.dialogType]({
        data,
      }).then((res) => {
        if (res.code === 200) {
          const msg =
            this.dialogType === 'add'
              ? this.$t('ruleConfigure.AddedSuccessfully')
              : this.dialogType === 'update'
                ? this.$t('ruleConfigure.ModifiedSuccessfully')
                : '';
          this.$message.success(msg);
          this.formInfo = {};
          this.getversionNumList();
        }
        this.showDialog = false;
      });
    },
    handleDelete(params) {
      const funMap = {
        delete: deleteReleaseVersion,
        batchDelete: batchDeleteReleaseVersion,
      };
      funMap[this.dialogType]({
        params,
      }).then((res) => {
        if (res.code === 200) {
          this.$message.success(this.$t('ruleConfigure.DeleteSuccessfully'));
          this.deleteInfo = {};
          this.getversionNumList();
        }
        this.showDialog = false;
      });
    },
  },
};
</script>
<style lang="less" scoped>
@import '../common.less';
</style>
