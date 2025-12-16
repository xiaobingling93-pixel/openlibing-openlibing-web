<template>
  <div class="code-fragement" @copy="copyEvent">
    <div class="checkbox" v-if="showBatchOpt">
      <el-checkbox
        :disabled="
          (defectStatus === '0' && currentTag === 'examineHistory') ||
          defectStatus === '4'
        "
        v-if="
          (defectStatus === '0' && currentTag === 'all') ||
          currentTag === 'myAplication' ||
          currentTag === 'myExamine' ||
          currentTag === 'examineHistory'
        "
        v-model="isSelect"
        @change="selectChange"
        style="zoom: 125%"
      ></el-checkbox>
    </div>
    <div class="code-content">
      <div class="gitUrl">
        <img
          src="@/assets/images/staticCheck/file.png"
          style="height: 18px; vertical-align: top; margin-right: 6px"
        />
        <span>{{ sort }}、</span>
        <span>{{ $t('common.filesPath') }}:</span>
        <span style="vertical-align: 0px">{{ gitUrl || '/' }}:</span
        ><span>{{ lineNumber }}</span>
      </div>
      <div class="code-line-container">
        <div :class="['header', border, computedDefectSeverity(true)]">
          <div class="content">
            <div class="title">
              <div class="question">
                {{ $t('common.problemDescription') }}：{{ defectContent }}
              </div>
              <div class="question">
                {{ $t('common.ruledsc') }}：{{ defectCheckerName }}
              </div>
              <template v-if="defectStatus !== '0' || currentTag !== 'all'">
                <div class="operate-info">
                  <div v-if="revision.userName">
                    <span class="desc">{{ $t('staticCheck.applicant') }}：</span
                    ><span>{{ revision.userName }}</span>
                  </div>
                  <div v-if="revision.applyDate">
                    <el-divider direction="vertical"></el-divider>
                    <span class="desc">{{ $t('staticCheck.time') }}：</span>
                    <span>{{ formatTime(revision.applyDate) }}</span>
                  </div>
                  <div v-if="revision.reviewerName">
                    <el-divider direction="vertical"></el-divider>
                    <span class="desc">{{ $t('staticCheck.reviewer') }}：</span>
                    <span>{{ revision.reviewerName }}</span>
                  </div>
                  <div v-if="revision.auditDate">
                    <el-divider direction="vertical"></el-divider>
                    <span class="desc"
                      >{{ $t('staticCheck.auditTime') }}：</span
                    >
                    <span>{{ formatTime(revision.auditDate) }}</span>
                  </div>
                  <div v-if="revision.revokeTime">
                    <el-divider direction="vertical"></el-divider>
                    <span class="desc"
                      >{{ $t('staticCheck.revocationTime') }}：</span
                    >
                    <span>{{ formatTime(revision.revokeTime) }}</span>
                  </div>
                </div>
                <div class="operate-info">
                  <div v-if="revision.userName">
                    <span class="desc"
                      >{{ $t('staticCheck.shieldingType') }}：</span
                    >
                    <span>{{ formatType(revision.shieldType) }}</span>
                  </div>
                </div>
                <div class="operate-info line-desc" v-if="revision.reason">
                  <span class="desc"></span>
                  {{ $t('staticCheck.applicationReason') }}：<span
                    :title="revision.reason"
                  >
                    {{ revision.reason }}
                  </span>
                </div>
                <div
                  class="operate-info line-desc"
                  v-if="revision.auditOpinion"
                >
                  <span class="desc"></span>
                  {{ $t('staticCheck.reviewComments') }}：<span
                    :title="revision.auditOpinion"
                    >{{ revision.auditOpinion }}</span
                  >
                </div>
              </template>
            </div>
            <div class="operate">
              <div>
                <div class="severity">
                  <span class="info-label"
                    >{{ $t('staticCheck.levels') }}：</span
                  >
                  <span :class="[computedDefectSeverity(true), 'icon']"></span>
                  <span>{{ computedDefectSeverity() }}</span>
                </div>
                <div class="status">
                  <span :class="['info-label']">
                    {{ $t('staticCheck.state') }}：</span
                  >
                  <span :class="getComputedStyle()">{{
                    computedDefectStatus()
                  }}</span>
                </div>
              </div>
              <div class="help">
                <div
                  v-if="!isIncrement"
                  :class="{
                    advice: true,
                    context: true,
                    status: true,
                    disabled: !(
                      detail.codeCheckDetailEvents &&
                      String(detail.codeCheckDetailEvents)
                    ),
                  }"
                  @click="readContext(defectCheckerName)"
                >
                  <!-- <i class="icon el-icon-paperclip" style="font-size:14px;"></i> -->
                  <!-- <i class="icon el-icon-edit-outline"></i> -->
                  <span class="icon context-icon"></span>
                  <span>{{ $t('staticCheck.ViewContext') }}</span>
                </div>
                <div class="advice" @click="changeAdvice(defectCheckerName)">
                  <el-icon size="16" style="margin-right: 3px; vertical-align: bottom">
                    <ChatDotRound />
                  </el-icon>
                  <span>{{ $t('staticCheck.changeAdvice.changeAdvice') }}</span>
                </div>
                <div
                  v-if="showJumpTask"
                  class="advice"
                  @click="jumpTaskPage"
                >
                  <el-icon size="16" style="margin-right: 3px; vertical-align: bottom">
                    <HomeFilled />
                  </el-icon>
                  <span>前往任务详情</span>
                </div>
                <!--                目前未调试AI建议，暂时关闭入口-->
                <!--                <div class="ai-advice" @click="queryRuleSuggestion()">-->
                <!--                  <el-icon style="margin-right: 3px; vertical-align: middle;">-->
                <!--                    <Ship />-->
                <!--                  </el-icon>-->
                <!--                  <span>{{ $t('staticCheck.aiRepairSuggestions') }}</span>-->
                <!--                </div>-->
              </div>
              <div class="operation-button">
                <template v-if="defectStatus !== '1'">
                  <el-button
                    size="small"
                    type="primary"
                    @click="operation('屏蔽')"
                    v-if="currentTag === 'all' && defectStatus === '0'"
                    >{{ $t('staticCheck.scanning.shield') }}</el-button
                  >
                  <el-button
                    size="small"
                    type="success"
                    @click="operation('审核')"
                    v-if="currentTag === 'myExamine'"
                    >{{ $t('staticCheck.scanning.examine') }}</el-button
                  >
                  <el-button
                    size="small"
                    type="primary"
                    @click="operation('转审')"
                    v-if="currentTag === 'myExamine'"
                    >{{
                      $t('staticCheck.scanning.TransferForReview')
                    }}</el-button
                  >
                  <el-button
                    size="small"
                    type="primary"
                    @click="operation('撤销')"
                    v-if="currentTag === 'myAplication'"
                    >{{ $t('staticCheck.scanning.revoke') }}</el-button
                  >
                  <el-button
                    size="small"
                    type="primary"
                    @click="operation('撤销历史')"
                    v-if="
                      currentTag === 'examineHistory' && defectStatus === '2'
                    "
                    >{{ $t('staticCheck.scanning.revoke') }}</el-button
                  >
                  <el-button
                    size="small"
                    type="primary"
                    @click="operation('详情')"
                    v-if="currentTag === 'examineHistory'"
                    >{{ $t('staticCheck.scanning.details') }}</el-button
                  >
                </template>
                <!-- <i v-else></i> -->
              </div>
            </div>
          </div>
        </div>
        <div class="detail" v-if="fragment && fragment.length && collapsed">
          <template v-for="(item, index) in fragment" :key="item.line_num">
            <div class="line">
              <div class="code-line ellipsis" :title="item.line_num">
                {{ item.line_num }}
              </div>
              <div class="code-panel">
                <span
                  :style="computedIndent(item)"
                  :class="[computedHightlight(item, index), 'ellipsis']"
                >
                  {{ item.line_content }}
                </span>
              </div>
            </div>
          </template>
        </div>
        <div v-if="defectStatus === '0' && aiSuggestion">
          <div class="header">
            <div class="content">
              <div class="title" style="font-weight: 600">
                {{ $t('staticCheck.aiRepairSuggestions') }}
              </div>
            </div>
          </div>
          <div class="detail" ref="aiNode">
            <i @click="copyCode" class="el-icon-document-copy copy-icon"></i>
            <VueMarkdownIt
              class="mark-down"
              :source="aiSuggestion"
            ></VueMarkdownIt>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import dayjs from 'dayjs';
import { ChatDotRound, HomeFilled, Ship } from '@element-plus/icons-vue';
import { mapState } from 'pinia';
import { VueMarkdownIt } from '@f3ve/vue-markdown-it';
import 'markdown-it-vue/dist/markdown-it-vue.css';

import { useAppStore } from '@/stores/app.ts';
import { SEVERITY_MAP, STATUS_MAP } from './staticCheck.js';
import { filterNodes } from '@/views/CodeCheckDashboard/staticCheck.echarts.config';
import { apiClientInstant } from '@/api/api.ts';
import {
  AI_CODEFIX_LIKE,
  AI_CODEFIX_STREAM,
  CK_RULE_SUGGESTION,
} from '@/api/url.ts';

export default {
  name: 'CodeLine',
  components: {
    VueMarkdownIt,
    ChatDotRound,
    HomeFilled,
    Ship,
  },
  data() {
    return {
      isSelect: false,
      modifyInfo: {},
      activeNames: [],
      modifyLoading: false,
      aiSuggestion: '',
      aiFixReason: '',
      aiSuggestionFlag: false,
    };
  },
  props: {
    typeMap: {
      type: Array,
    },
    detail: {
      type: Object,
    },
    revision: {
      type: Object,
    },
    referrals: {
      type: Object,
    },
    reviewerName: {
      type: String,
      require: true,
    },
    active: {
      type: [String, Boolean],
      require: true,
    },
    sort: {
      type: Number,
      require: true,
      default: 1,
    },
    selsected: {
      type: Boolean,
      require: true,
    },
    collapsed: {
      type: Boolean,
      require: true,
    },
    fragment: {
      type: Array,
      require: true,
    },
    fileName: {
      type: String,
      require: '',
    },
    id: {
      type: String,
      require: true,
    },
    gitUrl: {
      type: String,
      require: true,
    },
    taskId: {
      type: String,
      require: true,
    },
    ruleId: {
      type: String,
      require: true,
    },
    defectContent: {
      type: String,
      require: true,
    },
    defectCheckerName: {
      type: String,
    },
    defectLevel: {
      type: String,
      require: true,
      validator(value) {
        const levelSets = ['0', '1', '2', '3']; // 致命 严重 一般 提示
        return levelSets.includes(value);
      },
    },
    defectStatus: {
      type: String,
      require: true,
      validator(value) {
        const statusSets = ['0', '1', '2', '3', '4']; // 未解决 已解决 已忽略 审核中 已失效
        return statusSets.includes(value);
      },
    },
    nickName: {
      type: String,
      require: true,
    },
    createTime: {
      type: [Date, Number, String],
      require: true,
    },
    lineNumber: {
      type: String,
      require: true,
    },
    currentTag: {
      type: String,
      require: true,
    },
    isIncrement: {
      type: Boolean,
    },
    codeCheckDetail: {
      type: Object,
      default: () => {
        return {};
      },
    },
    showBatchOpt: {
      type: Boolean,
      default: true,
    },
    showJumpTask: {
      type: Boolean,
      default: false,
    },
  },
  computed: {
    ...mapState(useAppStore, ['user', 'projectInfo']),
    border() {
      return this.fragment && this.fragment.length ? '' : 'heard-border';
    },
  },
  mounted() {
    // setTimeout(this.queryRuleSuggestion, 1000);
  },
  methods: {
    formatTime(time) {
      return time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '--';
    },
    copyEvent() {
      let currentNode = window.getSelection().anchorNode;
      if (
        currentNode &&
        this.$refs.aiNode &&
        this.$refs.aiNode.contains(currentNode)
      ) {
        this.likeSuggestion();
      }
    },
    copyCode() {
      const input = document.createElement('textarea');
      const regex = new RegExp('```' + '((.*))' + '```', 's');
      const match = this.aiSuggestion.match(regex);
      let value = match ? match[1] : '';
      value = value.split('\n');
      value.shift();
      value = value.join('\n');
      input.value = value;
      // 将输入框添加到页面中
      document.body.appendChild(input);

      // 选中输入框的内容
      input.select();

      // 执行复制操作
      document.execCommand('copy');

      // 移除临时输入框
      document.body.removeChild(input);
      this.$message({
        message: '复制成功',
        type: 'success',
      });
      this.likeSuggestion();
    },
    likeSuggestion() {
      const data = {
        user_id: this.user?.userId || '',
        task_id: this.taskId || '',
        file_path: this.fileName || '',
        line_number: this.lineNumber || '',
        defect_content: this.defectContent || '',
      };
      // likeAiSuggestion(data).then(res => {
      //   console.log(res); ??????????????????????
      // })
      apiClientInstant.post(
        AI_CODEFIX_LIKE,
        { data },
        { disabledLoading: true },
      );
    },
    formatType(type) {
      let data = this.typeMap.find((item) => ~~item.value === ~~type);
      return data ? data.label : type;
    },
    changeAdvice(ruleName) {
      const { ruleSystemTags, defectContent } = this.detail;
      const sensitiveId = defectContent
        ? defectContent.trim().split(' ')[0]
        : '';
      this.$emit('changeAdvice', {
        ruleName: this.defectCheckerName,
        ruleTages: ruleSystemTags,
        sensitiveId: sensitiveId,
      });
    },
    readContext() {
      if (
        this.detail.codeCheckDetailEvents &&
        String(this.detail.codeCheckDetailEvents)
      ) {
        this.$emit('readContext', this.detail);
      }
    },
    operation(operation) {
      let { id, gitUrl, lineNumber, revision } = this;
      this.$emit('operation', { operation, id, gitUrl, lineNumber, revision });
    },

    selectChange(val) {
      this.$emit('selectChange', {
        isSelect: val,
        id: this.id,
        gitUrl: this.gitUrl,
        lineNumber: this.lineNumber,
      });
    },
    computedHightlight(code) {
      if (this.lineNumber) {
        const defectsCodeLines = this.lineNumber.split(',');
        if (defectsCodeLines.includes(`${code.line_num}`)) {
          return this.computedDefectSeverity(true);
        }
      }
      return false;
    },
    computedIndent(code) {
      const blanks = code.line_content.match(/^\s+/g);
      if (blanks) {
        return {
          marginLeft: `${blanks.join(/\s/).length * 5}px`,
        };
      }
      return false;
    },
    computedDefectSeverity(isClass = false) {
      const { label } = SEVERITY_MAP.find(
        (x) => x.level === (this.defectLevel || 0),
      );
      return isClass ? label : this.$t(`staticCheck.detail.question.${label}`);
    },
    computedDefectStatus(isClass = false) {
      const { label } = STATUS_MAP.find(
        (x) => x.level === (this.defectStatus || 0),
      );
      return isClass ? label : this.$t(`staticCheck.detail.question.${label}`);
    },
    getComputedStyle() {
      const filterData = filterNodes[1].children.find(
        (item) => item.value === (this.defectStatus || 0),
      );
      return filterData ? filterData.textClassName : '';
    },
    queryRuleSuggestion() {
      if (this.aiSuggestionFlag) return;
      this.aiSuggestionFlag = true;
      let fixAuggestion = {};
      const { projectName } = this.codeCheckDetail.reportVo || {};
      const projectId = this.projectInfo?.projectId;
      if (!projectId) {
        this.$message({
          type: 'error',
          message: '获取当前项目信息失败，请刷新页面重试',
        });
        return;
      }
      // getRuleSuggestion(this.defectCheckerName, projectName, true)
      apiClientInstant
        .post(
          CK_RULE_SUGGESTION,
          {
            params: { projectName, projectId },
            data: { ruleName: this.defectCheckerName },
          },
          { disabledLoading: true },
        )
        .then((res) => {
          if (res.code === 200) {
            fixAuggestion = { ...res.result };
          }
        })
        .finally(() => {
          this.getAiSuggestion(fixAuggestion);
        });
    },
    async getAiSuggestion(fixAuggestion) {
      const { mrUrl, git_branch, repoNameEn, repoUrl } =
        this.codeCheckDetail.reportVo || {};
      let code_content = [];
      let line_content = [];
      const defectsCodeLines = this.lineNumber.split(',');
      this.fragment.forEach((ele) => {
        code_content.push(ele.line_content);
        if (defectsCodeLines.includes(ele.line_num)) {
          line_content.push(ele.line_content);
        }
      });
      try {
        this.aiSuggestion = '';
        const queryData = {
          user_id: this.user?.userId || '',
          task_id: this.taskId || '',
          repo_name: repoNameEn || '',
          repo_url: repoUrl || '',
          mr_url: mrUrl || '',
          git_branch: git_branch || '',
          file_path: this.fileName || '',
          code_content: code_content.join('\n') || '',
          line_content: line_content.join('\n') || '',
          line_number: this.lineNumber || '',
          defect_content: this.defectContent || '',
          rule: this.ruleName || '',
          right_example: fixAuggestion.rightExample || '',
          error_example: fixAuggestion.errorExample || '',
          rule_description: fixAuggestion.ruleDesc || '',
          revise_opinion: fixAuggestion.reviseOpinion || '',
        };
        // const response = await queryAiSuggestionStream(queryData);
        const response = await apiClientInstant.post(
          AI_CODEFIX_STREAM,
          { data: queryData },
          { disabledLoading: true },
        );
        if (!response.ok) {
          this.aiSuggestion = '';
          this.$message({
            message: '获取AI建议失败',
            type: 'error',
          });
        }

        const reader = response.body.getReader();
        let result = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          // 将流式返回的数据解码为字符串
          const decoder = new TextDecoder('utf-8');
          const chunk = decoder.decode(value, { stream: true });
          // 解析 JSON 数据
          const lines = chunk.split('\n'); // 按行分割数据
          for (const line of lines) {
            if (line.trim() === '') continue; // 跳过空行
            try {
              const data = JSON.parse(line); // 解析每一行为 JSON
              if (data.content) {
                this.aiSuggestion += data.content; // 将 content 字段的内容拼接到结果中
              }
              if (data.finish_reason) {
                break; // 如果收到 finish_reason，结束循环
              }
            } catch (e) {
              console.warn('Failed to parse JSON:', line);
            }
          }
        }
      } catch (error) {
        console.error('Error fetching stream:', error);
        this.aiSuggestion = '';
        this.$message({
          message: '获取AI建议失败',
          type: 'error',
        });
      } finally {
        this.aiSuggestionFlag = false;
      }
    },
    jumpTaskPage() {
      const pathSegments = [
        `${this.isIncrement ? 'entry' : 'version'}CheckDashCode`,
        this.isIncrement ? this.detail?.taskId : this.detail?.summaryId,
        this.isIncrement ? this.detail?.uuid : this.detail?.taskId,
      ];
      if (pathSegments.some(v => !v)) {
        return;
      }
      this.$router.push({
        path: `/apps/${pathSegments.join('/')}`,
      });
    },
  },
  watch: {
    selsected(val) {
      this.isSelect = val;
    },
  },
};
</script>
<style scoped lang="less">
.code-fragement {
  box-shadow: 0px 5px 20px 0px rgba(73, 113, 255, 0.1);
  border-radius: 12px;
  font-size: 14px;
  display: flex;
  align-items: center;
  padding: 0 16px 10px;
  margin: 0 0 21px 17px;
  .checkbox {
    margin-right: 18px;
  }
  .code-content {
    flex: 1;
    width: 0;
  }
  .gitUrl {
    margin: 10px 0 5px;
    color: #8a8e99;
  }
  .code-line-container {
    min-height: 65px;
    &.collapsed {
      border-bottom: 1px solid transparent;
    }
    /deep/.el-collapse-item__header {
      color: #4971ff;
      img {
        margin-right: 5px;
      }
    }
    .header {
      padding: 10px 20px;
      border: 1px solid #dcdfe6;
      box-sizing: content-box;
      border-radius: 8px;
      background: #f5f5f5;
      .content {
        .context {
          color: #4971ff;
          .context-icon {
            height: 14px;
            width: 14px;
            display: inline-block;
            background-image: url('../../assets/images/home/context.png');
            background-size: 14px 14px;
          }
        }
        .disabled {
          color: #adb0bb;
          cursor: not-allowed !important;
        }
      }
      .operation-button {
        padding-left: 10px;
        white-space: nowrap;
      }
      &.terminal {
        &:hover {
          border: 2px dashed #f06178;
        }
      }
      &.serious {
        &:hover {
          border: 2px dashed #ff9000;
        }
      }
      &.normal {
        &:hover {
          border: 2px dashed #7361e1;
        }
      }
      &.hint {
        &:hover {
          border: 2px dashed #6ecc81;
        }
      }
      .title {
        text-align: left;
        > div {
          margin-bottom: 5px;
        }
        .question {
          color: #000;
          margin-bottom: 10px;
        }
        .desc {
          color: #666;
        }
      }
      .operation-button {
        background-color: #f5f5f5;
      }
      .operate-info {
        display: flex;
        justify-content: flex-start;
        align-items: center;
      }
      .operate {
        display: flex;
        justify-content: flex-start;
        align-items: center;
        .info-label {
          color: #666;
        }
        > div {
          display: flex;
          .severity {
            margin-right: 40px;
            display: flex;
            align-items: center;
            span {
              &.icon {
                display: inline-block;
                width: 6px;
                height: 6px;
                margin-right: 5px;
                border-radius: 50%;
                vertical-align: middle;
                &.terminal {
                  background: #f06178 !important;
                }
                &.serious {
                  background: #ff9000;
                }
                &.normal {
                  background: #7361e1;
                }
                &.hint {
                  background: #e4bb7d;
                }
              }
            }
          }
          .status {
            display: flex;
            align-items: center;
            span {
              &.icon {
                display: inline-block;
                width: 14px;
                height: 14px;
                margin-right: 5px;
                &.handled {
                  background: url('../../assets/images/home/solved.svg');
                }
                &.unhandled {
                  background: url('../../assets/images/home/unhandled.svg');
                }
                &.ignored {
                  background: url('../../assets/images/home/ignored.svg');
                }
                &.examine {
                  background: url('../../assets/images/home/examine.svg');
                }
                &.invalid {
                  background: url('../../assets/images/home/invalid.svg');
                }
              }
            }
            .defectStatus {
              border-radius: 11px;
              padding: 1px 5px;
            }
            .not-solve {
              color: #ff0000;
            }
            .already-solve {
              color: #6ecc81;
            }
            .already-neglect {
              color: #7781f0;
            }
            .ignored {
              color: #7781f0;
            }
            .audit {
              color: #f97c39;
            }
            .invalid {
              color: #9395bb;
            }
          }
        }
        .help {
          flex: 1;
          justify-content: right;
          padding-right: 100px;
          color: #4971ff;
          .advice {
            margin-right: 40px;
            cursor: pointer;
            .icon {
              margin-right: 6px;
            }
          }
          .ai-advice {
            margin-right: 40px;
            cursor: pointer;
            .icon {
              margin-right: 6px;
            }
          }
        }
        .operation-button {
          justify-content: right;
        }
      }
      .line-desc {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .line-num {
        margin: 16px 20px;
        color: #999;
      }
    }
    .detail {
      font-size: 12px;
      overflow-x: auto;
      border: 1px solid #e5e5e5;
      border-top: none;
      position: relative;
      top: -4px;
      padding: 10px 0;
      border-bottom-right-radius: 8px;
      border-bottom-left-radius: 8px;
      .line {
        display: flex;
        .code-line {
          flex-shrink: 0;
          width: 40px;
          height: 24px;
          border-right: 1px solid #dcdfe6;

          color: #8a8e99;
          text-align: center;
          line-height: 24px;
        }
      }
    }
  }
}
</style>
<style lang="less">
.el-dropdown-menu__item {
  color: #000;
}
.el-dropdown-menu__item:focus,
.el-dropdown-menu__item:not(.is-disabled):hover {
  color: #1387ff;
}
.code-fragement {
  .el-dropdown {
    color: #000;
  }
  .detail {
    .code-panel {
      height: 24px;
      line-height: 24px;
      flex: 1;
      padding: 0px;
      padding-left: 20px;
      color: #333;
      > span {
        &.terminal {
          background: #ec8c45;
        }
        &.serious {
          background: #ec8c45;
        }
        &.normal {
          background: #ec8c45;
        }
        &.hint {
          background: #ec8c45;
        }
      }
    }
    .code-panel2 {
      line-height: 24px;
      white-space: pre;
      flex: 1;
      padding: 0px;
      padding-left: 20px;
      color: #333;
    }
    .copy-icon {
      position: absolute;
      right: 20px;
      top: 25px;
      cursor: pointer;
    }
  }
  .cl-error-mark {
    color: #d46c75;
  }
  .mark-down p {
    margin-left: 15px;
  }
}
</style>
