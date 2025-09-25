<template>
  <el-popover
    v-model="visible"
    placement="bottom-end"
    :title="reviewItemInfo.content"
    width="800"
    popper-class="platformTablePopover"
  >
  <div class="platformCommentTable-container">
    <el-table
      :data="tableData"
      border
      style="width: 100%"
    >
      <!-- <el-table-column prop="userId" label="用户账号"></el-table-column> -->
      <el-table-column prop="userName" :label="$t('platformRelease.userName')"></el-table-column>
      <el-table-column prop="userRole" :label="$t('platformRelease.role')" v-if="isMindspore"></el-table-column>
      <el-table-column
        prop="comment"
        :label="$t('platformRelease.reviewComments')"
        min-width="200"
      >
        <template #default="scope">
          <el-input
            type="textarea"
            v-model="scope.row.comment"
            :disabled="user.userId !== scope.row.userId || disabled"
          ></el-input>
        </template>
      </el-table-column>
      <el-table-column
        prop="status"
        :label="$t('platformRelease.assessmentResults')"
        min-width="100"
      >
        <template #default="scope">
          <el-select
            v-model="scope.row.status"
            :disabled="user.userId !== scope.row.userId || disabled"
            clearable
            size="small"
          >
            <template v-for="(option, key,index) in reviewStatusList">
              <el-option
                v-if="index < 4"
                :key="key"
                :label="$t(option)"
                :value="key"
              ></el-option>
          </template>
          </el-select>
        </template>
      </el-table-column>
    </el-table>
    <!-- <div class="addRow" @click="handleAddRow">
      <i class="el-icon-plus"> {{ $t('CVETable.add') }}</i>
    </div> -->
    <div class="btns" v-if="canSubmit">
      <el-button
        type="primary"
        @click="submitComment"
        >{{ $t('CVETable.save') }}</el-button
      >
    </div>
  </div>
    <template #reference>
      <span class="txt">{{ $t(label) }}</span>
    </template>
  </el-popover>
</template>

<script>
import { mapState } from 'pinia'
import { useAppStore } from '@/stores/app'
import { reviewStatusList } from '../columns.js'
import { platformReleaseUpdateReviewComment } from '@/api/PlatformRelease/api'
export default {
  props: {
    data: {
      type: Array,
      default: () => {
        return []
      }
    },
    disabled: {
      type: Boolean,
      default: false
    },
    isMindspore: Boolean,
    hasReleaseAuth: {
      type: Boolean,
      default: false
    },
    reviewFieldInfo: {
      type: Object,
      default: () => {
        return {}
      }
    },
    reviewItemInfo: {
      type: Object,
      default: () => {
        return {}
      }
    },
    label: {
      type: String,
      default: ''
    }
  },
  watch: {
    data () {
      this.formatData()
    }
  },
  data () {
    return {
      visible: false,
      tableData: [],
      reviewStatusList
      // options: [
      //   { label: 'platformRelease.underReview', value: '00' },
      //   { label: 'platformRelease.pass', value: '01' },
      //   { label: 'platformRelease.fail', value: '02' },
      //   { label: 'platformRelease.notInvolving', value: '03' }
      //   // { label: 'platformRelease.mostPassed', value: '04' }
      // ]
    }
  },
  components: {},
  computed: {
    ...mapState(useAppStore, ['user']),
    canSubmit () {
      const data = this.tableData.find(item => item.userId === this.user.userId)
      return !!data && !this.disabled
    }
  },
  mounted () {
    this.formatData()
  },
  methods: {
    formatData () {
      this.tableData = this.data || []
    },
    dataChange (rowInfo) {
      this.$emit('dataChange', this.tableData)
      this.$emit('rowInfoChange', rowInfo)
    },
    submitComment () {
      const reviewCommentModel = this.tableData.find(item => item.userId === this.user.userId)
      const status = reviewStatusList[reviewCommentModel.status] ? this.$t(reviewStatusList[reviewCommentModel.status]) : reviewCommentModel.status
      const { field } = this.reviewFieldInfo
      const reviewHistoryModel = {
        reviewId: reviewCommentModel.reviewId,
        operateType: '',
        status: reviewCommentModel.status,
        content: `${field.fieldName}_${this.reviewItemInfo.content}的评审结果为${status}，评审意见为${reviewCommentModel.comment}`
      }
      const data = {
        reviewCommentModel,
        reviewHistoryModel
      }
      platformReleaseUpdateReviewComment(
        {
          data
        }
      ).then(res => {
        if (res.code === 200 && res.result) {
          this.$emit('reviewItemChange', res.result)
          this.visible = false
        }
      })
    }
  }
}
</script>
<style lang="less">
@import '../common.less';
.platformCommentTable-container {
  .el-table {
    max-height: calc(100vh - 325px);
    overflow: auto;
    th.is-leaf{
      border-bottom: none;
    }
    td {
      border-bottom: 1px solid #eef0f1;
    }
    th > .cell,
    td > .cell {
      min-height: 48px;
      padding: 6px 20px;
      font-size: @elTableFontSize;
      font-weight: 500;
      display: flex;
      align-items: center;
      color: @elTableColor-td;
      span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .el-textarea{
        margin-bottom: 0;
      }
    }
    th > .cell {
      font-weight: bold;
      color: @elTableColor-th;
    }
    &::before {
      height: 0px;
    }
    .el-table__header-wrapper{
      border: 1px solid #eef0f1;
    }
    .el-table__header {
      .has-gutter {
        tr {
          th {
            background-color: #F2F5FC;
          }
        }
      }
    }
    .el-table__body-wrapper{
      border-left: 1px solid #eef0f1;
      border-right: 1px solid #eef0f1;
    }
    .el-table__body {
      tr.el-table__row {
        &:hover {
          td {
            background-color: @elTableBgColor-hover;
          }
        }
      }
    }
  }
  .el-pagination {
    .btn-prev,
    .btn-next {
      background-color: #ffffff;
      height: 30px;
      line-height: 30px;
    }
    .el-pager {
      .number {
        height: 31px;
        // line-height: 30px;
        background-color: #f4f4f5;
        border: 2px solid #f5f6fa;
        border-radius: 4px;
        font-size: 14px;
        font-weight: 500;
        color: #333333;
        &:not(.disabled).active {
          background-color: #4971ff;
          color: #ffffff;
        }
      }
    }
    .el-input__inner {
      border: 2px solid #f5f6fa;
      border-radius: 4px;
      height: 30px;
      line-height: 30px;
      font-size: 14px;
      font-size: 14px;
      font-weight: 500;
      color: #333333;
    }
    .el-select .el-input.is-focus .el-input__inner {
      border-color: transparent;
    }
    .el-pagination__sizes {
      .el-select .el-input {
        width: 120px;
        .el-select__caret {
          color: #333333;
        }
      }
    }
    .el-pagination__sizes .el-input .el-input__inner:hover {
      border-color: transparent;
    }
    .el-pagination__jump {
      color: #333333;
      margin-left: 15px;
    }
  }
  .btns{
    text-align: center;
    margin-top: 20px;
    .el-button {
      padding: 8px 15px;
      border-radius: @elButtonBorderRadius;
    }
  }
}
</style>
