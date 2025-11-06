<template>
  <div class="fieldTable-container">
    <div class="right-main">
      <PlatformTable
        :tableData="fieldData"
        :columns="fieldTableColumns"
        :pagination="pagination"
        :hasReleaseAuth="hasReleaseAuth"
        @sizeChange="sizeChange"
        @currentPageChange="currentPageChange"
        @selectionChange="selectionChange"
        @handleEdit="
          (val) => {
            openDialog(val);
          }
        "
        multiple
      />
    </div>
    <el-dialog
      v-model="showDialog"
      :title="$t('platformRelease.reviewItemUpdate')"
      width="730px"
      class="dialog-common"
      :close-on-click-modal="false"
      @close="showDialog = false"
    >
      <el-form
        :model="formInfo"
        label-width="120px"
        :rules="fieldRules"
        label-position="top"
        ref="fieldForm"
        class="form-common"
      >
        <el-form-item :label="$t('platformRelease.reviewItem')" prop="itemName">
          <el-input
            v-model="formInfo.itemName"
            :placeholder="$t('feedBack.enter')"
            disabled
          ></el-input>
        </el-form-item>
        <el-form-item
          :label="$t('CVETable.responsibleTeam')"
          prop="responsibleTeam"
        >
          <el-input
            v-model="formInfo.responsibleTeam"
            :placeholder="$t('feedBack.enter')"
          ></el-input>
        </el-form-item>
        <el-form-item
          :label="$t('platformRelease.reviewSig')"
          prop="sigIds"
          class="row"
        >
          <el-select
            v-model="formInfo.sigIds"
            transfer="true"
            clearable
            multiple
          >
            <el-option
              v-for="sig in sigList"
              :key="sig.id"
              :label="sig.sigName"
              :value="sig.id"
            >
            </el-option>
          </el-select>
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
    </el-dialog>
  </div>
</template>

<script>
import PlatformTable from '@/views/Publish/platformRelease/updateComponents/platformTable.vue';
import { fieldTableColumns } from '../columns';
import {
  getReviewFieldItems,
  updateReviewFieldItem,
} from '@/api/PlatformRelease/api';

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
  name: 'fieldTable',
  props: {
    data: {
      type: Object,
      default: () => {
        return {};
      },
    },
    sigList: {
      type: Array,
      default: () => {
        return [];
      },
    },
    hasReleaseAuth: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      pagination: defaultPagination(),
      fieldData: [],
      fieldTableColumns,
      showDialog: false,
      formInfo: {},
      fieldRules: {
        itemName: [
          {
            required: true,
            message: this.$t('feedBack.enter'),
            trigger: 'blur',
          },
        ],
        responsibleTeam: [
          {
            required: true,
            message: this.$t('feedBack.enter'),
            trigger: 'blur',
          },
        ],
        sigIds: [
          {
            required: true,
            message: this.$t('common.pleaseSlect'),
            trigger: 'change',
          },
        ],
      },
      selectedData: [],
    };
  },
  components: {
    PlatformTable,
  },
  mounted() {
    this.search();
  },
  watch: {
    data: {
      deep: true,
      handler: function () {
        this.search();
      },
    },
  },
  computed: {},
  created() {},
  methods: {
    openDialog(info) {
      const { data } = info;
      this.formInfo = info
        ? {
            ...data,
            sigIds: data.sigId ? data.sigId.split(',') : [],
          }
        : {};
      this.showDialog = true;
    },
    cancel() {
      this.formInfo = {};
      this.showDialog = false;
    },
    getFieldList() {
      const { currentPage, pageSize } = this.pagination;
      const param = {
        currentPage,
        pageSize,
        fieldId: this.data.id,
      };
      getReviewFieldItems({
        data: param,
      })
        .then((res) => {
          if (res.code === 200) {
            let { totalNumber, items } = res.result;
            this.pagination.total = totalNumber;
            this.fieldData = items;
          } else {
            this.fieldData = [];
          }
        })
        .catch(() => {
          this.fieldData = [];
        });
    },
    sizeChange(val) {
      this.pagination.pageSize = val;
      this.search();
    },
    currentPageChange(val) {
      this.pagination.currentPage = val;
      this.getFieldList();
    },
    selectionChange(val) {
      this.selectedData = val;
    },
    search() {
      this.pagination.currentPage = 1;
      this.getFieldList();
    },
    saveInfo() {
      this.$refs['fieldForm'].validate((valid) => {
        if (valid) {
          const data = {
            ...this.formInfo,
            sigId: this.formInfo.sigIds.join(','),
          };
          delete data.sigIds;
          updateReviewFieldItem({
            data,
          }).then((res) => {
            if (res.code === 200) {
              this.$message.success(
                this.$t('ruleConfigure.ModifiedSuccessfully'),
              );
              this.search();
              this.cancel();
            }
          });
        }
      });
    },
  },
};
</script>
<style lang="less" scoped>
@import '../../updateComponents/common.less';
.fieldTable-container .right-main {
  margin-top: 0 !important;
}
</style>
