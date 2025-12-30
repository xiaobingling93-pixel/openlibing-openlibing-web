<template>
  <div class="startTimeAndRemark-container">
    <el-form
      :model="formInfo"
      :rules="ruleList"
      ref="repairStartTimeForm"
      label-position="top"
      class="form-common"
    >
      <el-form-item
        v-if="type === 'remark'"
        :label="$t('CVETable.overdueRemark')"
        prop="overdueRemark"
        class="row"
      >
        <el-input
          v-model="formInfo.overdueRemark"
          placeholder=""
          type="textarea"
          :rows="5"
        ></el-input>
      </el-form-item>
      <template v-else>
        <el-form-item :label="$t('CVETable.repairStartTime')" prop="time">
          <el-date-picker
            v-model="formInfo.time"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            format="YYYY-MM-DD HH:mm:ss"
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('cve.modifyReason')" prop="reason" class="row">
          <el-input
            v-model="formInfo.reason"
            placeholder=""
            type="textarea"
            :rows="5"
          ></el-input>
        </el-form-item>
      </template>
    </el-form>
    <div class="dialog-btns">
      <el-button type="primary" class="txt-btn" @click="saveInfo">{{
        $t('CVETable.save')
      }}</el-button>
      <el-button type="" class="txt-btn" @click="cancle">{{
        $t('platformRelease.cancel')
      }}</el-button>
    </div>
  </div>
</template>
<script>
import { CSV_RULE } from '@/utils/until.js';
import { apiClientInstant } from '@/api/api.ts';
import { vulnerabilityView } from '@/views/cve/constant.ts';

export default {
  props: {
    dataList: {
      type: Array,
      default: () => {
        return [];
      },
    },
    type: {
      type: String,
      default: '',
    },
    community: {
      type: String,
      default: '',
    },
    urls: {
      type: Object,
      default: () => {
        return {
          startTime: '/cve-repair/maintenance-cve-repair-start-time',
          remark: '/cve-repair/maintenance-overdue-remark',
        };
      },
    },
  },
  components: {},
  data() {
    return {
      formInfo: {},
      ruleList: {
        time: [{ required: true, message: '必填', trigger: 'change' }],
        reason: [
          { required: true, message: '必填', trigger: 'blur' },
          CSV_RULE,
        ],
        overdueRemark: [
          { required: true, message: '必填', trigger: 'blur' },
          CSV_RULE,
        ],
      },
    };
  },
  mounted() {},
  methods: {
    saveInfo() {
      this.$refs['repairStartTimeForm'].validate((valid) => {
        if (valid) {
          const type = this.type;
          const cveIds = this.dataList.map((item) => item.id);
          // const operation = type === 'startTime' ? OPERATION_TYPE.repairStartTime : OPERATION_TYPE.overdueRemark
          const url = this.urls[type];
          const data =
            type === 'startTime'
              ? {
                  cveIds,
                  cveRepairStartTime: this.formInfo.time,
                  organization: this.community,
                  remark: this.formInfo.reason,
                }
              : {
                  cveIds,
                  organization: this.community,
                  remark: this.formInfo.overdueRemark,
                };
          apiClientInstant
            .post(
              `${vulnerabilityView}${url}`,
              { data },
              { disabledLoading: true },
            )
            .then((res) => {
              if (res.code === 200) {
                this.$message.success('已修改！');
                this.$emit('submitSuccess', { type });
              } else {
                this.$message.error(res.message);
              }
            });
        }
      });
    },
    cancle() {
      this.$refs['repairStartTimeForm'].resetFields();
      this.$emit('cancle');
    },
  },
  computed: {},
  watch: {},
};
</script>
<style lang="less" scoped>
.startTimeAndRemark-container {
}
</style>
