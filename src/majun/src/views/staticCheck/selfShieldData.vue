<template>
  <div class="selfShieldData-container">
    <div class="goback">
      <div class="goback-button" @click="goBack">
        <i class="el-icon-arrow-left"></i>
      </div>
      <div>{{ isIncrement ? $t('controlCenter.Incrementcheck') : $t('controlCenter.Dailycheck') }}</div>
    </div>
    <div class="selfShieldData-main">
      <div class="header-title">
        <div class="tabs">
          <div
            class="item"
            :class="{ active: flag === '1' }"
            @click="switchTab('1')"
          >
            {{ $t('common.codeIssues') }}
          </div>
          <div
            class="item"
            :class="{ active: flag === '2' }"
            @click="switchTab('2')"
          >
            {{ $t('common.sensitiveIssues') }}
          </div>
        </div>
        <div class="selects">
          <el-form
            :model="queryForm"
            label-width="auto"
            class="selfForm"
          >
            <el-form-item :label="$t('home.project')">
              <el-select
                filterable
                @change="handleProChanged"
                style="width: 100%"
                v-model="queryForm.projectName"
                :placeholder="$t('home.hint.plzSelectPro')"
              >
                <el-option
                  v-for="(item, key) in projectList"
                  :key="key"
                  :label="renameProjectName(key)"
                  :value="key"
                >
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('common.repo')">
              <el-select
                style="width: 100%"
                filterable
                @change="search"
                v-model="queryForm.repoNameEn"
                :placeholder="$t('home.hint.plzSelectRepo')"
              >
                <el-option
                  v-for="(item, index) of repoList"
                  :key="`${item}/${index}`"
                  :label="item"
                  :value="item"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-form>
        </div>
      </div>
      <div class="content-box">
        <div class="box-top">
          <div class="tags">
            <p
              v-for="item in tags"
              :key="item.value"
              :class="['tag', { 'current-tag': currentTag === item.value }]"
              @click="switchTag(item)"
            >
              {{ $t(item.label) }}
              <span v-if="item.count" :key="index" class="tag-count">{{
                item.count
              }}</span>
            </p>
          </div>
          <el-form
            :model="formInfo"
            label-width="auto"
            class="selfForm"
          >
            <el-form-item
              :label="$t('staticCheck.scanning.fileName')"
              class="formQueryItem"
            >
              <el-input 
                v-model="formInfo.fileName" 
                @change="search" 
                :placeholder="$t('feedBack.enter')"
              >
              </el-input>
            </el-form-item>
            <el-form-item 
              :label="$t('staticCheck.time')"
              class="formQueryItem"
            >
              <el-date-picker
                style="width: 100%"
                v-model="dateRange"
                type="daterange"
                :range-separator="$t('daily.to')"
                :start-placeholder="$t('daily.start')"
                :end-placeholder="$t('daily.end')"
                value-format="yyyy-MM-dd HH:mm:ss"
                @change="search"
              >
              </el-date-picker>
            </el-form-item>
          </el-form>
        </div>
        
        <code-list-component 
          ref="codeListComponentSelf"
          :formInline="formInline"
          :currentTag="currentTag"
          :defectStatus="defectStatus"
          :isIncrement="isIncrement"
          :isReview="true"
          :reportVo="queryForm"
          :flag="flag"
          @refresh="search"
        />
        <el-pagination
          :current-page="pageNum"
          :page-sizes="[20, 50, 100]"
          :page-size="pageSize"
          :total="formInline.total"
          class="pagination"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
      
    </div>
    
  </div>
</template>

<script>
import codeListComponent from './codeListComponent.vue';
import { getSelfShieldData, getSelfShieldProjects } from '@/majun/src/api/home';
import { INCREMENT } from '@/majun/src/utils/ebus';

const tags = [
  { 
    label: 'staticCheck.MyApplication',
    value: 'myAplication',
    count: 0,
    applicant: true,
    reviewerStatus: 1
  },
  { 
    label: 'staticCheck.PendingMyApproval',
    value: 'myExamine',
    count: 0,
    applicant: null,
    reviewerStatus: 1
  },
  { 
    label: 'staticCheck.ApprovalHistory',
    value: 'examineHistory',
    count: 0,
    applicant: null,
    reviewerStatus: 2
  },
]

export default {
  name: 'selfShieldData',
  components: {
    codeListComponent
  },
  props: {},
  data () {
    return {
      formInline: {
        codeList: [],
        total: 0,
      },
      pageNum: 1,
      defectStatus: '',
      pageSize: 20,
      tags,
      formInfo: {
        applicant: true,
        reviewerStatus: 1,
        fileName: ''
      },
      flag: '1',
      currentTag: 'myAplication',
      dateRange: [],
      queryForm: {
        projectName: '',
        repoNameEn: ''
      },
      repoList: [],
      projectList: {}

    }
  },
  computed: {
    isIncrement () {
      return this.$route.meta.pathType === INCREMENT
    },
  },
  methods: {
    getProjects() {
      const data = {
        type: this.isIncrement ? 'inc' : 'full'
      }
      getSelfShieldProjects(data).then(res => {
        if(res.code === 200) {
          this.projectList = res.result
          const keys = Object.keys(res.result)
          if(keys && keys.length) {
            this.queryForm.projectName = keys[0]
            this.handleProChanged(keys[0])
            this.queryForm.repoNameEn = this.repoList[0]
            this.search()
          }
        }
      })
    },
    handleProChanged(val) {
      this.repoList = this.projectList[val]
      this.queryForm.repoNameEn = this.repoList[0]
    },
    switchTab(flag) {
      this.flag = flag
      this.search()
    },
    switchTag(item) {
      const { value, applicant, reviewerStatus } = item
      this.currentTag = value
      this.formInfo.applicant = applicant
      this.formInfo.reviewerStatus = reviewerStatus
      this.search()
    },
    getSelfData() {
      const { projectName, repoNameEn } = this.queryForm
      const startTime =
        this.dateRange && this.dateRange[0] ? this.dateRange[0] : ''
      const endTime =
        this.dateRange && this.dateRange[1] ? this.dateRange[1] : ''
      const data = {
        pageNum: this.pageNum,
        pageSize: this.pageSize,
        flag: this.flag,
        type: this.isIncrement ? 'inc' : 'full',
        startTime,
        endTime,
        projectName,
        repoName: repoNameEn,
        ...this.formInfo
      }
      getSelfShieldData(data).then(res => {
        if(res.code === 200) {
          const { count, defects } = res.result
          this.formInline.codeList = defects && defects.length ? defects.map(item => {
            item.gitUrl= item.fileName
            return { ...item }
          }) : []
          this.formInline.total = count
        } else {
          this.$message.error(res.message)
        }
      })
    },
    search() {
      this.pageNum = 1
      this.$refs.codeListComponentSelf.clearSelect()
      this.getSelfData()
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.search()
    },
    handleCurrentChange(val) {
      this.pageNum = val
      this.getSelfData()
    },
    goBack() {
      const path = this.isIncrement ? '/code/incrementchecks' : '/code/dailychecks'
      this.$router.push(path);
    },
  },
  mounted () {
    this.getProjects()
  }
}
</script>

<style lang="less" scope>
.selfShieldData-container {
  .goback {
    display: flex;
    align-items: center;
    padding-bottom: 15px;
    font-weight: 500;
    .goback-button {
      background: white;
      font-size: 12px;
      font-weight: bold;
      border: 1px solid #ccc;
      width: 26px;
      line-height: 24px;
      text-align: center;
      border-radius: 50%;
      margin-right: 10px;
      > i {
        font-weight: bolder;
      }
      &:hover {
        cursor: pointer;
        font-weight: bold;
        color: #4971ff;
        border-color: #4971ff;
      }
    }
  }
  .selfShieldData-main{
    .header-title{
      background-color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 20px;
      border-radius: 4px;
      .tabs{
        display: flex;
        align-items: center;
        .item{
          font-size: 16px;
          height: 58px;
          line-height: 58px;
          color: #000;
          cursor: pointer;
          padding: 0 20px;
          margin-right: 40px;
          border-bottom: 2px solid transparent;
          &:hover{
            color: #4971ff;
          }
          &.active{
            color: #4971ff;
            border-bottom: 2px solid #4971ff;
            font-weight: bold;
          }
        }
      }
    }
    .content-box{
      background-color: #ffffff;
      margin-top: 20px;
      border-radius: 4px;
      padding: 20px;
      .box-top{
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid #eef0f1;
        padding-bottom: 16px;
        .tags {
          display: flex;
          align-items: center;
          .tag {
            padding: 12px 19px;
            background: #f2f4fc;
            border-radius: 4px;
            margin-right: 12px;
            cursor: pointer;
            font-weight: bold;
            .tag-count {
              display: inline-block;
              text-align: center;
              line-height: 16px;
              font-size: 12px;
              min-width: 16px;
              height: 16px;
              background: red;
              color: white;
              border-radius: 8px;
              padding: 0 2px;
              &:hover {
                color: white;
              }
            }
            &.current-tag {
              color: #4971ff;
            }
          }
        }
      }
      
      .el-pagination{
        text-align: right;
      }
    }
    .el-form.selfForm{
      display: flex;
      .el-form-item{
        margin-bottom: 0px;
        margin-left: 20px;
      }
    }
  }

}
</style>
<style lang="less">
.selfShieldData {
  
}
</style>
