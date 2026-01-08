<template>
  <div class="issuePerson-container">
    <div class="top-operations">
      <div class="left">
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
            :placeholder="$t('platformRelease.issuePersonKeyword')"
            clearable
            @change="search"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>
      </div>
      <div class="right">
        <el-button
          link
          @click="exportIssuePersons"
          v-uem-record="{ operationModule: '导出Issue责任人' }"
        >
          <el-icon :size="16" class="mr-5"><Download /></el-icon>
          导出责任人
        </el-button>
      </div>
    </div>
    <div class="right-main">
      <PlatformTable
        :tableData="issuePersonData"
        :columns="issuePersonTableColumns"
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
          label-position="top"
          ref="ltsIssuePersonForm"
          class="form-common"
        >
          <el-form-item
            :label="$t('ruleConfigure.uniqueIdentification')"
            prop="ownerLogin"
          >
            <el-input
              v-model="formInfo.ownerLogin"
              :placeholder="$t('ruleConfigure.uniqueIdentification')"
              :disabled="dialogType === 'update'"
            ></el-input>
          </el-form-item>
          <el-form-item :label="$t('platformRelease.boundary')" prop="domain">
            <el-radio-group v-model="formInfo.domain">
              <el-radio label="内部">{{
                $t('platformRelease.internal')
              }}</el-radio>
              <el-radio label="外部">{{
                $t('platformRelease.external')
              }}</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item :label="$t('platformRelease.field')" prop="department">
            <el-input
              v-model="formInfo.department"
              :placeholder="$t('platformRelease.field')"
            ></el-input>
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
import { issuePersonTableColumns } from '../columns';
import {Download, Search, Setting} from '@element-plus/icons-vue';
import {
  getIssuePersonList,
  addIssuePerson,
  updateIssuePerson,
  deleteIssuePerson, exportIssueOwnerManagerList,
} from '@/api/PlatformRelease/api';
import {download, formatTime} from "@/majun/src/utils/common.js";
import {exportRulesByTable} from "@/api/ruleSetAndInspection/api.js";
import { ElMessage, ElMessageBox } from 'element-plus';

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
      issuePersonData: [],
      keyword: '',
      issuePersonTableColumns,
      showDialog: false,
      dialogType: '',
      dialogTitle: '',
      formInfo: {},
      rules: {
        ownerLogin: [
          {
            required: true,
            message: this.$t('feedBack.enter'),
            trigger: 'blur',
          },
        ],
        domain: [
          {
            required: true,
            message: this.$t('common.pleaseSlect'),
            trigger: 'change',
          },
        ],
        department: [
          {
            required: true,
            message: this.$t('feedBack.enter'),
            trigger: 'blur',
          },
        ],
      },
      dialogTitleList: {
        add: 'platformRelease.addPersonInformation',
        update: 'platformRelease.modifyPersonInformation',
        delete: 'platformRelease.deletePrompt',
        batchDelete: 'platformRelease.deletePrompt',
      },
      selectedData: [],
      deleteInfo: {},
      exporting: false,
    };
  },
  components: {
    Download,
    Setting,
    PlatformTable,
    DeleteConfirmBox,
  },
  mounted() {
    this.getLtsVersionNumList();
  },
  watch: {},
  computed: {},
  created() {},
  methods: {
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
    getLtsVersionNumList() {
      const { currentPage, pageSize } = this.pagination;
      const data = {
        ownerLogin: this.keyword || '',
        currentPage,
        pageSize,
      };
      getIssuePersonList({
        data,
      })
        .then((res) => {
          if (res.code === 200) {
            let { totalNum, owners } = res.result;
            if (owners && owners.length) {
              owners.forEach((item, index) => {
                item.index = index + 1;
              });
            }
            this.pagination.total = totalNum || 0;
            this.issuePersonData = owners;
          } else {
            this.issuePersonData = [];
          }
        })
        .catch(() => {
          this.issuePersonData = [];
        });
    },
    sizeChange(val) {
      this.pagination.currentPage = 1;
      this.pagination.pageSize = val;
      this.getLtsVersionNumList();
    },
    currentPageChange(val) {
      this.pagination.currentPage = val;
      this.getLtsVersionNumList();
    },
    selectionChange(val) {
      this.selectedData = val;
    },
    search() {
      this.pagination.currentPage = 1;
      this.getLtsVersionNumList();
    },
    saveInfo() {
      const dialogType = this.dialogType;
      this.$refs.ltsIssuePersonForm.validate((valid) => {
        if (valid) {
          const { id, ownerLogin, department, domain } = this.formInfo;
          const data =
            dialogType === 'add'
              ? {
                  ownerLogin: ownerLogin.trim(),
                  department,
                  domain,
                }
              : {
                  id,
                  department,
                  domain,
                };
          const funMap = {
            add: addIssuePerson,
            update: updateIssuePerson,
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
      deleteIssuePerson({
        params: {
          id: ids,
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
    async exportIssuePersons() {
      if (this.exporting) return;
      ElMessageBox.confirm('是否确定导出issue责任人列表？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
        .then(async () => {
          try {
            this.exporting = true;
            const tableName = `issue责任人列表${formatTime()}`;
            const result = await exportIssueOwnerManagerList(
              { responseType: 'blob' },
              {},
            );
            const blob = new Blob([result]);
            const url = URL.createObjectURL(blob);
            url && download(url, `${tableName}.xlsx`);
            URL.revokeObjectURL(url);
          } finally {
            this.exporting = false;
          }
        })
        .catch(() => {
          ElMessage({
            type: 'info',
            message: '已取消',
          });
        });
    },
  },
};
</script>
<style lang="less" scoped>
@import '../../updateComponents/common.less';
.mr-5 {
  margin-right: 5px;
}

.top-operations {
  display: flex;
  justify-content: space-between;
  align-items: center;
  .left {
    display: flex;
    align-items: center;
    .search {
      width: 272px;
    }
    .btns {
      .el-button {
        width: @elButtonWidth;
        font-size: @elButtonFontSize;
        border-radius: @elButtonBorderRadius;
        margin-right: 12px;
        margin-left: 0;
      }
    }
  }
}
</style>
