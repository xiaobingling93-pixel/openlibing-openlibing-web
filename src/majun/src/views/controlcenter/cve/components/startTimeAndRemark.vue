<template>
  <div class="startTimeAndRemark-container">
    <el-form
      :model="formInfo"
      label-width="120px"
      :rules="ruleList"
      ref="repairStartTimeForm"
    >
      <el-form-item
        v-if="type === 'remark'"
        :label="$t('CVETable.overdueRemark')"
        prop="overdueRemark"
      >
        <el-input
          v-model="formInfo.overdueRemark"
          placeholder=""
          type="textarea"
        ></el-input>
      </el-form-item>
      <template v-else>
        <el-form-item :label="$t('CVETable.repairStartTime')" prop="time">
          <el-date-picker
            v-model="formInfo.time"
            type="datetime"
            value-format="yyyy-MM-dd HH:mm:ss"
            format="yyyy-MM-dd HH:mm:ss"
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('cve.modifyReason')" prop="reason">
          <el-input
            v-model="formInfo.reason"
            placeholder=""
            type="textarea"
          ></el-input>
        </el-form-item>
      </template>
    </el-form>
    <div class="dialogBtns">
      <el-button type="primary" class="txt-btn" @click="saveInfo">{{
        $t('CVETable.save')
      }}</el-button>
        <el-button type="info" class="txt-btn" @click="cancle">{{
          $t('platformRelease.cancel')
        }}</el-button>
    </div>
  </div>
</template>
<script>
import { getPersonInfo } from '@/majun/src/api/home'
import { mapGetters } from 'pinia'
import { OPERATION_TYPE } from '../columns.js'
import { CSV_RULE } from '@/majun/src/utils/until.js'
export default {
  props: {
    dataList: {
      type: Array,
      default: () => {
        return []
      }
    },
    type: {
      type: String,
      default: ''
    },
    community: {
      type: String,
      default: ''
    },
    urls: {
      type: Object,
      default: () => {
        return {
          startTime: '/cve-repair/maintenance-cve-repair-start-time',
          remark: '/cve-repair/maintenance-overdue-remark'
        }
      }
    }
  },
  components: {},
  data () {
    return {
      formInfo: {},
      ruleList: {
        time: [{ required: true, message: '必填', trigger: 'change' }],
        reason: [
          { required: true, message: '必填', trigger: 'blur' },
          CSV_RULE
        ],
        overdueRemark: [
          { required: true, message: '必填', trigger: 'blur' },
          CSV_RULE
        ]
      }
    }
  },
  mounted () {

  },
  methods: {
    saveInfo () {
      this.$refs['repairStartTimeForm'].validate(valid => {
        if (valid) {
          const type = this.type
          const cveIds = this.dataList.map(item => item.id)
          const operation = type === 'startTime' ? OPERATION_TYPE.repairStartTime : OPERATION_TYPE.overdueRemark
          const url = this.urls[type]
          const data = type === 'startTime' ? {
            cveIds,
            cveRepairStartTime: this.formInfo.time,
            organization: this.community,
            remark: this.formInfo.reason
          } : {
            cveIds,
            organization: this.community,
            remark: this.formInfo.overdueRemark
          }
          getPersonInfo(url, 'post', data).then(res => {
            if (res.code === 200) {
              this.$message.success('已修改！')
              this.$emit('submitSuccess', { type })
            } else {
              this.$message.error(res.message)
            }
          })
        }
      })
    },
    cancle () {
      this.$refs['repairStartTimeForm'].resetFields()
      this.$emit('cancle')
    }
  },
  computed: {
    ...mapGetters(['getUser'])
  },
  watch: {

  }
}
</script>
<style lang="less" scoped>
.startTimeAndRemark-container {

}
</style>
