<template>
  <div class="issue">
    <div class="issue-form">
      <div class="subTitle">
        <div class="icons">
          <span class="blue"></span>
          <span class="black"></span>
        </div>
        {{ $t('common.issueDeleteManagement') }}
      </div>
      <el-form label-width="auto" :model="issueInForm">
        <el-form-item :label="$t('feedBack.serviceName')">
          <el-select
            :placeholder="$t('issueTrack.plsSelectModule')"
            size="small"
            clearable
            v-model="issueInForm.serviceModule"
            @change="getIssueList"
          >
            <el-option
              v-for="item in feedbackModules"
              :key="item.value"
              :label="item.name"
              :value="item.name"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('workbench.questionType')">
          <el-select
            :placeholder="$t('issueTrack.plsSelectQuestionType')"
            size="small"
            clearable
            v-model="issueInForm.problemType"
            @change="getIssueList"
          >
            <el-option
              v-for="item in feedbackTypeList"
              :key="item.value"
              :label="$t(item.label)"
              :value="item.name"
            ></el-option>
          </el-select>
        </el-form-item>
      </el-form>
    </div>
    <div class="issue-table">
      <el-table
        :data="issueList"
        border
        style="width: 100%"
      >
        <template slot="empty">
          <Empty />
        </template>
        <el-table-column
          v-for="(item, index) in colums"
          :key="index"
          :prop="item.prop"
          :label="$t(item.label)"
          :min-width="item.width"
          :show-overflow-tooltip="true"
        >
          <template slot-scope="scope">
            <span>{{ scope.row[scope.column.property] }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('platformRelease.operation')" width="220" fixed="right">
          <template slot-scope="scope">
            <el-button @click="handleClick(scope.row)" type="text" size="small"
              >{{ $t('feedBack.QueryDetails') }}</el-button
            >
            <el-button @click="deleteBill(scope.row)" type="text" size="small"
              >{{ $t('common.deleted') }}</el-button
            >
            <el-button @click="renewBill(scope.row.id)" type="text" size="small"
              >{{ $t('title.restore') }}</el-button
            >
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="issueInForm.pageNum"
          background
          :page-sizes="[10, 20, 50,100]"
          :page-size="issueInForm.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
        >
        </el-pagination>
      </div>
    </div>
    <div class="el-drawer-main" v-if="isOpenDrawer">
      <el-drawer
        :before-close="handleClose"
        :visible.sync="isOpenDrawer"
        :with-header="false"
        size="45%"
        direction="rtl"
        ref="drawer"
      >
        <dev-service-detail :serviceListDetails="serviceListDetails" />
      </el-drawer>
    </div>
    <img-preview
      v-if="imgPreview.show"
      :url="imgPreview.imgUrl"
      :show.sync="imgPreview.show"
    ></img-preview>
  </div>
</template>
<script>
import { delColums } from './column'
import dayjs from 'dayjs'
import { getFeedBackBackground, repealBill, updateFeedbackValidflag } from '@/majun/src/api/home'
import { feedbackTypeList } from '@/majun/src/mock/data'
import MyDialog from '@/majun/src/components/myDialog.vue'
import { mapActions } from 'pinia'
import ImgPreview from '../../../../components/ImgPreview.vue'
import DownLoad from '@/majun/src/views/feedBack/DownLoad.vue'
import Empty from '@/majun/src/components/Empty.vue'
import devServiceDetail from '@/majun/src/views/feedBack/devServiceDetail.vue'
export default {
  props: {},
  data () {
    return {
      issueList: [],
      imgPreview: {
        imgUrl: '',
        show: false
      },
      colums: delColums,
      feedbackTypeList,
      total: 0,
      issueInForm: {
        serviceModule: '',
        problemType: '',
        pageNum: 1,
        pageSize: 10,
        validFlag: 0
      },
      isOpenDrawer: false,
      serviceListDetails: {},
      feedbackModules: []
    }
  },

  components: {
    MyDialog,
    ImgPreview,
    DownLoad,
    Empty,
    devServiceDetail
  },

  computed: {},

  async mounted () {
    this.init()
  },

  methods: {
    async init () {
      this.feedbackModules = await this.getServiceModules()
      this.getIssueList()
    },
    async handleClick (row) {
      const result = await this.getFeedbackById(row.id)
      this.serviceListDetails = { ...result }
      this.createTime = result.createDate
      this.isOpenDrawer = true
    },
    handleClose () {
      this.isOpenDrawer = false
    },
    handleSizeChange (pageSize) {
      this.issueInForm.pageSize = pageSize
      this.issueInForm.pageNum = 1
      this.getIssueList()
    },
    handleCurrentChange (pageNUmer) {
      this.issueInForm.pageNum = pageNUmer
      this.getIssueList()
    },
    // 查询
    async getIssueList () {
      try {
        const data = {
          ...this.issueInForm,
          validFlag: 0,
          managerId: ''
        }
        let { result, count } = await getFeedBackBackground(data)
        this.issueList = []
        result &&
          result.feedbackContents &&
          (this.issueList = result.feedbackContents)
        this.total = result.count || 0
      } catch (error) {
        throw new Error(error.message)
      }
    },
    // 删除
    deleteBill (row) {
      this.$confirm('此操作将永久删除服务单, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        repealBill(row.id, '1')
          .then(res => {
            if (res.code === 200) {
              this.$message({ type: 'success', message: res.message })
              this.getIssueList()
            } else {
              this.$message({ type: 'error', message: res.message })
            }
          })
          .catch(error => {
            this.$message({ type: 'error', message: error.message })
          })
      })
    },
    // 恢复
    async renewBill (id) {
      try {
        let res = await updateFeedbackValidflag({ validFlag: 1 }, id)
        res.code === 200 &&
          this.$message({ type: 'success', message: res.message })
        this.getIssueList()
      } catch (error) {
        throw new Error(error.message)
      }
    }
  }
}
</script>
<style lang="less" scoped>
.issue {
  width: 100%;
  min-height: 100%;
  background: #fff;
  padding: 0 20px 20px 20px;
  box-sizing: border-box;
  .issue-form {
    width: 100%;
    display: flex;
    justify-content: space-between;
    margin-bottom: 16px;
    align-items: center;
    .el-form {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      .el-form-item {
        margin-left:20px;
        &:first-child {
          margin-left: 0;
        }
      }
    }
    .subTitle{
      margin-bottom: 0px;
    }
  }
  .issue-table {
    .check-result {
      display: flex;
      align-items: center;
      img {
        width: 16px;
        height: 16px;
        margin-right: 5px;
      }
    }
  }
  .el-drawer-main {
    width: 100%;
    height: 100%;
    // overflow-y: auto;
    .container {
      width: 100%;
      padding: 20px;
      margin-top: 20px;
      box-sizing: border-box;
      overflow-y: auto;
      .el-divider {
        margin: 5px 0;
      }
      .column {
        font-size: 16px;
        font-weight: 600;
        color: #333;
      }
      .font-color {
        color: #bbb;
      }
      .service-detail {
        .service {
          margin: 15px 0;
          padding: 0px 10px;
          box-sizing: border-box;
          .service-tl-cn {
            margin-top: 10px;
            font-size: 18px;
          }
        }
        .service-submit {
          margin-top: 10px;
          padding: 10px;
          border-top: 1px dashed #ccc;
          border-bottom: 1px dashed #ccc;
        }
        .service-des {
          margin: 5px 0;
          padding: 10px;
          .service-ds-cn {
            margin-top: 10px;
            font-size: 18px;
          }
          /deep/p {
            font-size: 14px;
          }
        }
      }
      .seivice-duty {
        padding: 10px;
        margin-top: 5px;
        box-sizing: border-box;
        border-top: 1px dashed #ccc;
        .el-form {
          display: flex;
          justify-content: flex-start;
          align-items: center;
          margin-top: 10px;
          .el-form-item {
            margin: 0 20px 0 0;
            /deep/.el-form-item__label {
              padding: 0 0 5px 0;
              line-height: 20px;
            }
            &:not(&:last-child) {
              flex: 1;
            }
            &:last-child {
              width: 30px;
            }
            .el-select {
              width: 100%;
            }
            .el-button {
              margin-top: 30px;
            }
          }
        }
      }
      ul {
        list-style: none;
        display: flex;
        li {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          span {
            width: 100%;
            margin: 5px 0;
            padding-left: 5px;
          }
        }
      }
    }
  }
  .pagination {
    text-align: right;
    margin-top: 20px;
  }
}
</style>
