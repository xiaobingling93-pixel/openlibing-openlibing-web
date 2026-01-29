<template>
  <div class="selfShieldData-container">
    <div class="goback">
      <div v-if="!simpleAuth" class="goback-button" @click="goBack">
        <el-icon>
          <ArrowLeft />
        </el-icon>
      </div>
      <div style="font-size: 16px">
        {{
          isIncrement
            ? $t('controlCenter.Incrementcheck')
            : $t('controlCenter.Dailycheck')
        }}
      </div>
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
          <el-form :model="queryForm" label-width="auto" class="selfForm">
            <el-form-item :label="$t('common.repo')">
              <el-select
                style="width: 100%"
                filterable
                @change="search"
                v-model="queryForm.repoId"
                :placeholder="$t('home.hint.plzSelectRepo')"
              >
                <el-option
                  v-for="item of repoList"
                  :key="item.repoId"
                  :label="item.repoName"
                  :value="item.repoId"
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
            label-width="88px"
            class="selfForm"
          >
            <el-form-item
              v-if="currentTag === 'examineHistory' || currentTag === 'revokeHistory'"
              class="formQueryItem"
              label="本账号角色"
            >
              <el-select
                style="width: 120px;"
                v-model="formInfo.applicant"
                @change="search"
              >
                <el-option label="审核人" :value="false" />
                <el-option label="申请人" :value="true" />
              </el-select>
            </el-form-item>
            <el-form-item
              label="文件路径"
              class="formQueryItem"
            >
              <el-input
                style="width: 300px;"
                v-model="formInfo.fileName"
                @change="search"
                placeholder="完整路径如: xx/src/main/java/com/xx/a.java"
                clearable
              >
              </el-input>
            </el-form-item>
            <el-form-item :label="$t('staticCheck.time')" class="formQueryItem">
              <el-date-picker
                style="width: 240px"
                v-model="dateRange"
                type="daterange"
                :range-separator="$t('daily.to')"
                :start-placeholder="$t('daily.start')"
                :end-placeholder="$t('daily.end')"
                value-format="YYYY-MM-DD HH:mm:ss"
                @change="search"
              >
              </el-date-picker>
            </el-form-item>
          </el-form>
        </div>

        <div class="selfShieldData-code-list" v-show="!listLoading">
          <code-list-component
            ref="codeListComponentSelf"
            :formInline="formInline"
            :currentTag="currentTag"
            :defectStatus="defectStatus"
            :isIncrement="isIncrement"
            :isReview="true"
            :reportVo="reportVoComputed"
            :flag="flag"
            :showBatchOpt="false"
            :showJumpTask="true"
            @refresh="search"
          />
        </div>
        <el-pagination
          :current-page="pageNum"
          :page-sizes="[10, 20, 50, 100]"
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
import { ArrowLeft } from '@element-plus/icons-vue';
import { mapState } from 'pinia';

import codeListComponent from './codeListComponent.vue';
import { apiClientInstant } from '@/api/api.ts';
import { CK_SELF_SHIELD_DATA, CK_SELF_SHIELD_PROJECTS } from '@/api/url.ts';
import { useAppStore } from '#/stores/app.ts';

const tags = [
  {
    label: 'staticCheck.MyApplication',
    value: 'myAplication',
    count: 0,
    applicant: true,
    reviewerStatus: 1,
  },
  {
    label: 'staticCheck.PendingMyApproval',
    value: 'myExamine',
    count: 0,
    applicant: null,
    reviewerStatus: 1,
  },
  {
    label: 'staticCheck.ApprovalHistory',
    value: 'examineHistory',
    count: 0,
    applicant: null,
    reviewerStatus: 2,
  },
  {
    label: 'staticCheck.undoHistory',
    value: 'revokeHistory',
    count: 0,
    applicant: null,
    reviewerStatus: 4,
  },
];

export default {
  name: 'selfShieldData',
  components: {
    ArrowLeft,
    codeListComponent,
  },
  props: {},
  data() {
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
        fileName: '',
      },
      flag: '1',
      currentTag: 'myAplication',
      dateRange: [],
      queryForm: {
        repoId: '',
      },
      repoList: [],
      listLoading: false,
    };
  },
  computed: {
    ...mapState(useAppStore, ['projectInfo', 'simpleAuth']),
    isIncrement() {
      return this.$route.meta?.pathType === 'increment';
    },
    currRepo() {
      if (!this.queryForm.repoId) {
        return null;
      }
      return this.repoList.find(item => item.repoId === this.queryForm.repoId);
    },
    reportVoComputed() {
      return {
        // 参照codeListComponent中的reportVo的实际使用情况手动拼数据
        projectName: this.projectInfo?.projectName || '',
        projectId: this.projectInfo?.projectId || '',
        repoId: this.currRepo?.repoId,
        repoUrl: this.currRepo?.repoUrl,
        repoNameEn: this.currRepo?.repoName,
      }
    }
  },
  watch: {
    projectInfo: {
      handler(nv, ov) {
        if (!nv?.projectId || ov?.projectId === nv.projectId) {
          return;
        }
        this.getRepos(nv);
      },
      deep: true,
      immediate: true,
    },
  },
  methods: {
    getRepos(val) {
      this.queryForm.projectName = val.projectName;
      const data = {
        type: this.isIncrement ? 'inc' : 'full',
        projectName: val.projectName,
        projectId: val.projectId,
      };
      this.listLoading = true;
      apiClientInstant
        .post(CK_SELF_SHIELD_PROJECTS, { data }, {})
        .then((res) => {
          if (Array.isArray(res?.result)) {
            this.repoList = res.result.filter(v => !!v);
            this.queryForm.repoId = res.result[0]?.repoId || '';
            this.search();
          }
        }).finally(() => {
          this.listLoading = false;
        });
    },
    switchTab(flag) {
      this.flag = flag;
      this.search();
    },
    switchTag(item) {
      const { value, applicant, reviewerStatus } = item;
      this.currentTag = value;
      this.formInfo.applicant = !!applicant;
      this.formInfo.reviewerStatus = reviewerStatus;
      this.search();
    },
    getSelfData() {
      const startTime =
        this.dateRange && this.dateRange[0] ? this.dateRange[0] : '';
      const endTime =
        this.dateRange && this.dateRange[1] ? this.dateRange[1] : '';
      const data = {
        pageNum: this.pageNum,
        pageSize: this.pageSize,
        flag: this.flag,
        type: this.isIncrement ? 'inc' : 'full',
        startTime,
        endTime,
        projectName: this.projectInfo?.projectName || '',
        projectId: this.projectInfo?.projectId || '',
        repoName: this.currRepo?.repoName || '',
        repoId: this.currRepo?.repoId || '',
        ...this.formInfo,
        applicant: this.formInfo.applicant === true ? true : null,
      };
      this.formInline.codeList = [];
      this.listLoading = true;
      apiClientInstant.post(CK_SELF_SHIELD_DATA, { data }, {}).then((res) => {
        if (res.code === 200) {
          const { count, defects } = res.result;
          this.formInline.codeList =
            defects && defects.length
              ? defects.map((item) => {
                  item.gitUrl = item.fileName;
                  return { ...item };
                })
              : [];
          this.formInline.total = count;
        }
      }).finally(() => {
        this.listLoading = false;
      });
    },
    search() {
      this.pageNum = 1;
      this.$refs.codeListComponentSelf.clearSelect();
      this.getSelfData();
    },
    handleSizeChange(val) {
      this.pageSize = val;
      this.search();
    },
    handleCurrentChange(val) {
      this.pageNum = val;
      this.getSelfData();
    },
    goBack() {
      const path = this.isIncrement
        ? '/apps/entryCheckNew'
        : '/apps/versionCheckNew';
      this.$router.push(path);
    },
  },
};
</script>

<style lang="less" scoped>
.selfShieldData-container {
  padding: 20px;
  height: calc(100vh - 90px);
  min-width: 1640px;

  .goback {
    display: flex;
    align-items: center;
    padding-bottom: 15px;
    font-weight: 500;
    .goback-button {
      background: white;
      border: 1px solid #ccc;
      width: 26px;
      height: 26px;
      border-radius: 50%;
      margin-right: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      &:hover {
        cursor: pointer;
        font-weight: bold;
        color: #4971ff;
        border-color: #4971ff;
      }
    }
  }
  .selfShieldData-main {
    height: calc(100% - 41px);
    .header-title {
      background-color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 20px;
      border-radius: 6px;
      .tabs {
        display: flex;
        align-items: center;
        .item {
          font-size: 16px;
          height: 58px;
          line-height: 58px;
          color: #000;
          cursor: pointer;
          padding: 0 20px;
          margin-right: 40px;
          border-bottom: 2px solid transparent;
          &:hover {
            color: #4971ff;
          }
          &.active {
            color: #4971ff;
            border-bottom: 2px solid #4971ff;
            font-weight: bold;
          }
        }
      }
    }
    .content-box {
      height: calc(100% - 72px);
      background-color: #ffffff;
      margin-top: 14px;
      border-radius: 6px;
      padding: 20px 20px 4px;
      position: relative;

      .box-top {
        height: 56px;
        width: calc(100% - 40px);
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid #eef0f1;
        padding-bottom: 16px;
        position: absolute;
        top: 20px;
        left: 20px;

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

      .selfShieldData-code-list {
        height: 100%;

        &:before {
          content: '';
          height: 56px;
          width: 100%;
          display: block;
        }
      }

      .el-pagination {
        width: 100%;
        height: 32px;
        margin-top: 8px;
        justify-content: center;
        position: absolute;
        bottom: 8px;
        left: 0;
      }
    }
    .el-form.selfForm {
      display: flex;
      .el-form-item {
        margin-bottom: 0;
        .el-select {
          min-width: 200px;
        }
      }
    }
  }
}
</style>
