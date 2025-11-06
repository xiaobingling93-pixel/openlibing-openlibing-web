<template>
  <div class="repoSource-container">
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
      <div class="search-list">
        <el-select
          v-model="versionNumSub"
          :placeholder="$t('platformRelease.versionNum')"
          class="search"
          clearable
          @change="search"
        >
          <template #prefix>
            <el-icon><search /></el-icon>
          </template>
          <el-option
            v-for="(item, index) in versions"
            :key="index"
            :label="item.name"
            :value="item.name"
          >
          </el-option>
        </el-select>
        <el-input
          v-model="software"
          :placeholder="$t('platformRelease.softwarePackageName')"
          class="search"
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
        :tableData="repoSourceData"
        :columns="repoSourceColumns"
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
        <DeleteConfirmBox @confirm="confirmDelete" @cancel="cancel" />
      </template>
      <template v-else>
        <el-form
          :model="formInfo"
          label-width="120px"
          :rules="rules"
          ref="ltsIssuePersonForm"
          label-position="top"
          class="form-common"
        >
          <el-form-item
            :label="$t('platformRelease.versionNum')"
            prop="versionNumSub"
          >
            <el-select
              v-model="formInfo.versionNumSub"
              :placeholder="$t('platformRelease.versionNum')"
            >
              <el-option
                v-for="(item, index) in versions"
                :key="index"
                :label="item.name"
                :value="item.name"
              >
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item
            :label="$t('platformRelease.softwarePackageName')"
            prop="software"
          >
            <el-input
              v-model="formInfo.software"
              :placeholder="$t('platformRelease.softwarePackageName')"
            ></el-input>
          </el-form-item>
          <el-form-item
            :label="$t('platformRelease.testRepoType')"
            prop="repoType"
          >
            <el-radio-group v-model="formInfo.repoType">
              <el-radio label="standard">standard</el-radio>
              <el-radio label="epol">epol</el-radio>
            </el-radio-group>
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
import PlatformTable from '@/views/Publish/platformRelease/updateComponents/platformTable.vue';
import DeleteConfirmBox from '@/views/Publish/platformRelease/updateComponents/deleteConfirmBox.vue';
import { repoSourceColumns } from '../columns';
import {
  getVersionList,
  getRepoSourceList,
  addRepoSource,
  updateRepoSource,
  deleteRepoSource,
} from '@/api/PlatformRelease/api';
import { OPENEULER_BASE_URL } from '@/assets/js/config.json';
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

export default {
  props: {
    hasReleaseAuth: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      pagination: defaultPagination(),
      repoSourceData: [],
      software: '',
      versionNumSub: '',
      repoSourceColumns,
      showDialog: false,
      dialogType: '',
      dialogTitle: '',
      formInfo: {},
      rules: {
        software: [
          {
            required: true,
            message: this.$t('feedBack.enter'),
            trigger: 'blur',
          },
        ],
        repoType: [
          {
            required: true,
            message: this.$t('common.pleaseSlect'),
            trigger: 'change',
          },
        ],
        versionNumSub: [
          {
            required: true,
            message: this.$t('feedBack.enter'),
            trigger: 'blur',
          },
        ],
      },
      dialogTitleList: {
        add: 'platformRelease.addRepoSourceConfig',
        update: 'platformRelease.updateRepoSourceConfig',
        delete: 'platformRelease.deletePrompt',
        batchDelete: 'platformRelease.deletePrompt',
      },
      selectedData: [],
      deleteInfo: {},
      versions: [],
    };
  },
  components: {
    PlatformTable,
    DeleteConfirmBox,
  },
  mounted() {
    this.getVersionData();
    this.getTableData();
  },
  watch: {},
  created() {},
  methods: {
    getVersionData() {
      const data = {
        name: '',
        size: '',
        date: '',
        parentDir: OPENEULER_BASE_URL,
      };
      getVersionList({
        data,
      }).then((res) => {
        if (res.code === 200) {
          this.versions = res.result;
        }
      });
    },
    openDialog(type, info, subType) {
      this.dialogType = type;
      this.dialogTitle = this.$t(this.dialogTitleList[type]);
      if (type === 'delete' || type === 'batchDelete') {
        if (subType === 'items' && !info && !this.selectedData.length) {
          this.$message.warning(this.$t('platformRelease.PleaseSelectData'));
          return;
        }
        this.deleteInfo = info ? { ...info.data } : {};
      } else {
        this.formInfo = info
          ? {
              ...info.data,
            }
          : {};
      }
      this.showDialog = true;
    },
    cancel() {
      this.deleteInfo = {};
      this.showDialog = false;
    },
    getTableData() {
      const { currentPage, pageSize } = this.pagination;
      const data = {
        software: this.software || '',
        versionNumSub: this.versionNumSub || '',
        currentPage,
        pageSize,
      };
      getRepoSourceList({
        data,
      })
        .then((res) => {
          if (res.code === 200) {
            let { totalNumber, list } = res.result;
            if (list && list.length) {
              list.forEach((item, index) => {
                item.index = index + 1;
              });
            }
            this.pagination.total = totalNumber || 0;
            this.repoSourceData = list;
          } else {
            this.repoSourceData = [];
          }
        })
        .catch(() => {
          this.repoSourceData = [];
        });
    },
    sizeChange(val) {
      this.pagination.currentPage = 1;
      this.pagination.pageSize = val;
      this.getTableData();
    },
    currentPageChange(val) {
      this.pagination.currentPage = val;
      this.getTableData();
    },
    selectionChange(val) {
      this.selectedData = val;
    },
    search() {
      this.pagination.currentPage = 1;
      this.getTableData();
    },
    saveInfo() {
      const dialogType = this.dialogType;
      this.$refs.ltsIssuePersonForm.validate((valid) => {
        if (valid) {
          const funMap = {
            add: addRepoSource,
            update: updateRepoSource,
          };
          const { id, software, versionNumSub, repoType } = this.formInfo;
          const data =
            dialogType === 'add'
              ? {
                  software: software.trim(),
                  versionNumSub,
                  repoType,
                }
              : {
                  id,
                  software,
                  versionNumSub,
                  repoType,
                };
          funMap[dialogType]({
            data,
          }).then((res) => {
            if (res.code === 200) {
              const msg =
                dialogType === 'add'
                  ? this.$t('ruleConfigure.AddedSuccessfully')
                  : this.$t('ruleConfigure.ModifiedSuccessfully');
              this.$message.success(msg);
              this.formInfo = {};
              this.showDialog = false;
              this.search();
            }
          });
        }
      });
    },
    confirmDelete() {
      let ids = '';
      if (JSON.stringify(this.deleteInfo) !== '{}') {
        ids = this.deleteInfo.id;
      } else {
        ids = this.selectedData.map((item) => item.id).join(',');
      }
      deleteRepoSource({
        params: {
          ids,
        },
      }).then((res) => {
        if (res.code === 200) {
          this.search();
          this.$message.success(this.$t('ruleConfigure.DeleteSuccessfully'));
          this.deleteInfo = {};
          this.showDialog = false;
        }
      });
    },
  },
};
</script>
<style lang="less" scoped>
@import '../common.less';
.search-list {
  display: flex;
  align-items: center;
  .search {
    margin-right: 20px;
  }
}
</style>
