<template>
  <el-dialog
    v-if="showDialog"
    v-model="showDialog"
    :title="
      dialogType === 'add'
        ? $t('platformRelease.addTask')
        : $t('platformRelease.modifyTask')
    "
    width="730px"
    class="dialog-common"
    :close-on-click-modal="false"
    @close="showDialog = false"
  >
    <el-form
      ref="roundForm"
      label-width="auto"
      label-position="top"
      :model="formInfor"
      :rules="rules"
      class="form-common"
    >
      <el-form-item
        :label="$t('platformRelease.roundName')"
        prop="roundName"
        class="row"
      >
        <el-select v-model="formInfor.roundName" transfer="true">
          <el-option
            v-for="(round, index) in roundNameList"
            :key="index"
            :label="round"
            :value="round"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item
        :label="$t('CVETable.milestone')"
        prop="milestoneList"
        class="row"
      >
        <el-select
          v-model="formInfor.milestoneList"
          multiple
          filterable
          remote
          reserve-keyword
          :remote-method="getFilterMilestoneData"
          collapse-tags
          clearable
          data-class="ltsMilestoneLazySelect"
          popper-class="ltsMilestoneLazySelect"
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
        :label="$t('platformRelease.transferTestingField')"
        :required="true"
        class="row"
      >
        <div
          style="
            height: 350px;
            width: 100%;
            border: 1px solid #cfd5e3;
            border-radius: 4px;
            overflow: auto;
            padding: 20px 15px;
          "
        >
          <el-tree
            ref="fieldTree"
            :data="fieldList"
            show-checkbox
            node-key="id"
            :default-expand-all="true"
            :default-checked-keys="checkedKeys"
            :props="defaultProps"
          >
          </el-tree>
        </div>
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
</template>

<script>
import {
  getRoundName,
  getRoundField,
  getRoundMilestoneList,
  addRound,
  updateRound,
} from '@/api/PlatformRelease/api';

export default {
  name: 'reviewOverviewAddTask',
  props: {
    reviewId: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      showDialog: false,
      formInfor: {},
      dialogTitle: '',
      rules: {
        roundName: [
          {
            required: true,
            message: this.$t('common.pleaseSlect'),
            trigger: 'change',
          },
        ],
        milestoneList: [
          {
            required: true,
            message: this.$t('common.pleaseSlect'),
            trigger: 'blur',
          },
        ],
      },
      roundNameList: [],
      fieldList: [],
      defaultProps: {
        children: 'fieldItemList',
        label: 'itemName',
      },
      checkedKeys: [],
      dialogType: '',
      milestoneQuery: {
        pageSize: 10,
        currentPage: 1,
        milestoneName: '',
      },
      milestoneTotalNum: 0,
      milestoneOptions: [],
      selectLoading: false,
      milestoneResult: [],
    };
  },
  components: {},
  computed: {},
  mounted() {},
  created() {},
  watch: {},
  methods: {
    openDialog(round, type) {
      this.dialogType = type;
      this.roundNameList = [];
      this.fieldList = [];
      this.checkedKeys = [];
      this.milestoneResult = round ? round.milestoneList : [];
      this.formInfor = round
        ? {
            ...round,
            milestoneList: round.milestoneList.map((m) => m.milestoneName),
          }
        : {};
      this.getRoundNameList();
      this.getFieldTreeData();
      this.showDialog = true;
    },
    getRoundNameList() {
      getRoundName().then((res) => {
        const { code, result } = res;
        if (code === 200) {
          this.roundNameList = result;
        }
      });
    },
    getFieldTreeData() {
      getRoundField({
        params: {
          roundId: this.formInfor.id || '',
        },
      }).then((res) => {
        const { code, result } = res;
        if (code === 200) {
          if (result && result.length) {
            result.forEach((data) => (data.itemName = data.fieldName));
            this.fieldList = result;
            this.getCheckedFields(result);
          }
        }
      });
    },
    getCheckedFields(data) {
      if (data && data.length && this.dialogType === 'update') {
        data.forEach((d) => {
          const { selectStatus, fieldItemList } = d;
          if (selectStatus && fieldItemList && fieldItemList.length) {
            let flag = true;
            fieldItemList.forEach((item) => {
              flag = flag && item.selectStatus;
              if (item.selectStatus) {
                this.checkedKeys.push(item.id);
              }
            });
            if (flag) {
              this.checkedKeys.push(d.id);
            }
          }
        });
      }
    },
    getFieldListResult(fieldIds) {
      let res = [];
      if (this.fieldList && this.fieldList.length) {
        this.fieldList.forEach((field) => {
          if (fieldIds.includes(field.id)) {
            const data = {
              ...field,
              selectStatus: true,
              fieldItemList: [],
            };
            const list = field.fieldItemList;
            list.forEach((item) => {
              if (fieldIds.includes(item.id)) {
                data.fieldItemList.push({
                  ...item,
                  selectStatus: true,
                });
              }
            });
            delete data.itemName;
            res.push(data);
          }
        });
      }
      return res;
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
      const initArr = this.milestoneResult;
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
      this.$refs.roundForm.validate((valid) => {
        if (valid) {
          const { roundName, id } = this.formInfor;
          const fieldIds = this.$refs.fieldTree.getCheckedKeys();
          const halfFieldIds = this.$refs.fieldTree.getHalfCheckedKeys();
          const fieldList = this.getFieldListResult(
            fieldIds.concat(halfFieldIds),
          );
          const data = {
            roundName,
            reviewId: this.reviewId,
            fieldList,
            milestoneList: this.milestoneResult,
          };
          if (this.dialogType === 'update') {
            data.id = id;
          }
          const funMap = {
            add: addRound,
            update: updateRound,
          };
          funMap[this.dialogType]({
            data,
          }).then((res) => {
            if (res.code === 200) {
              const msg =
                this.dialogType === 'add'
                  ? this.$t('ruleConfigure.AddedSuccessfully')
                  : this.$t('ruleConfigure.ModifiedSuccessfully');
              this.$emit('refresh', res.result || '');
              this.$message.success(msg);
              this.showDialog = false;
            }
          });
        }
      });
    },
    cancel() {
      this.showDialog = false;
      this.formInfor = {};
    },
  },
};
</script>

<style lang="less" scoped>
@import '../../../updateComponents/common.less';
/deep/.el-form-item {
  margin-right: 0 !important;
}
</style>
