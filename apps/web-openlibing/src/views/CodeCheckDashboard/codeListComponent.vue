<script>
import { apiClientInstant, selectGetCommitter } from '@/api/api.ts';
import {
  CK_EXCEL_DETAIL,
  CK_EXCEL_PROCESS,
  CK_EXCEL_STATUS,
  CK_FILE_CONTENTS,
  CK_RULE_SUGGESTION,
  CK_SHIELD_AUDIT,
  CK_SHIELD_AUDIT_REVOKE,
  CK_SHIELD_COMMITTER_REF,
  CK_SHIELD_QUERY_URL,
  CK_SHIELD_REFERRAL,
  CK_SHIELD_REVOKE,
  CK_SHIELD_UPDATE_SOLUTION_TIME,
} from '@/api/url.ts';
import MajunDialog from '@/components/majun/MajunDialog.vue';
import { useAppStore } from '@/stores/app.ts';
import { downloadLink } from '@/utils/until.js';
import { QuestionFilled } from '@element-plus/icons-vue';
import { useClipboard } from '@vueuse/core';
import dayjs from 'dayjs';
import { ElMessage, ElMessageBox } from 'element-plus';

import { mapCommitterList } from '#/utils/common.js';

import ChangeAdvice from './ChangeAdvice.vue';
import CodeLine from './CodeLine.vue';
import { operationList, typeMap } from './staticCheck.echarts.config';
import { applyShield } from './staticCheck.js';

const SEVERITY_MAP = [
  {
    level: '0',
    label: 'terminal',
  },
  {
    level: '1',
    label: 'serious',
  },
  {
    level: '2',
    label: 'normal',
  },
  {
    level: '3',
    label: 'hint',
  },
];

const contextDialog = {
  show: false,
  currentFile: '',
  currentFileSelected: '',
  currentCode: [],
  data: {},
  fileList: [],
  allCode: [],
  midLine: 0,
};

const dialogForm = {
  committer: '',
  type: '',
  reason: '',
  suggestion: '',
  committerList: [],
  typeList: typeMap,
  notifyType: '',
  notifyTypeList: [
    { label: '邮件通知', value: 'EMAIL' },
    { label: '平台私信通知', value: 'MESSAGE' },
  ],
  isPath: true,
  data: [],
  time: '',
};

export default {
  name: 'CodeListComponent',
  components: {
    QuestionFilled,
    ChangeAdvice,
    MajunDialog,
    CodeLine,
  },
  props: {
    formInline: {
      type: Object,
      default: () => {
        return {};
      },
    },
    getCodeCheckDetail: {
      type: Object,
      default: () => {
        return {};
      },
    },
    reportVo: {
      type: Object,
      default: () => {
        return {};
      },
    },
    currentTag: {
      type: String,
      default: '',
    },
    defectStatus: {
      type: String,
      default: '',
    },
    isIncrement: {
      type: Boolean,
      default: false,
    },
    isReview: {
      type: Boolean,
      default: false,
    },
    flag: {
      type: String,
      default: '',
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
  setup() {
    const clipboard = useClipboard();
    return {
      appStore: useAppStore(),
      clipboard,
    };
  },
  data() {
    return {
      isSelectAll: false,
      isloading: false,
      exportStatus: false,
      getStatusInterval: null,
      contentLoading: false,
      selects: [],
      adviceShow: false,
      drawer: false,
      changeAdvice: {},
      isChangeAdvice: false,
      mainContentDom: '',
      contextDialog,
      drawerData: [],
      dialogStatusVisible: false,
      dialogForm,
      approvalLink: '',
      copyLoading: false,
      prefetchLoading: false,
      operationList,
      rules: {
        type: [
          {
            required: true,
            message: this.$t('common.pleaseSlect'),
            trigger: 'change',
          },
        ],
        committer: [
          {
            required: true,
            message: this.$t('common.pleaseSlect'),
            trigger: 'change',
          },
        ],
        isPath: [
          {
            required: true,
            message: this.$t('common.pleaseSlect'),
            trigger: 'change',
          },
        ],
        reason: [
          {
            required: true,
            message: this.$t('feedBack.enter'),
            trigger: 'blur',
          },
        ],
        suggestion: [
          {
            required: true,
            message: this.$t('staticCheck.plzEnterComments'),
            trigger: 'blur',
          },
        ],
        time: [
          {
            required: true,
            message: this.$t('common.pleaseSlect'),
            trigger: 'change',
          },
        ],
      },
      operation: '', // 当前操作类型
    };
  },
  computed: {
    // 上下文显示内容格式化
    currentCode() {
      return this.contextDialog.currentCode.map((item) => {
        const dsc = [];
        this.contextDialog.fileList.forEach((file) => {
          if (
            file.path === this.contextDialog.currentFile.path &&
            file.line === this.contextDialog.currentFile.line &&
            file.line === item.num
          ) {
            dsc.push({
              fileId: file.id,
              dsc: file.description,
            });
          }
        });
        return { ...item, dsc };
      });
    },
    notifyTypeOptions() {
      const committer = this.getCommitterByValue(this.dialogForm.committer);
      if (!committer) {
        return [];
      }
      const isUnbound = (item) => {
        const v = item?.unboundEmail ?? item?.unbound_email;
        return v === '1';
      };
      if (committer.gitcodeName) {
        if (isUnbound(committer)) return [];
        return [{ label: '邮件通知', value: 'EMAIL' }];
      }
      if (committer.giteeName) {
        if (isUnbound(committer)) {
          return this.dialogForm.notifyTypeList.filter((x) => x.value === 'MESSAGE');
        }
        return this.dialogForm.notifyTypeList;
      }
      return [];
    },
  },
  watch: {
    flag: {
      handler(newVal) {
        if (newVal) {
          this.getDownloadStatus();
        }
      },
      immediate: true,
    },
    defectStatus: {
      handler(newVal) {
        if (newVal) {
          this.getDownloadStatus();
        }
      },
      immediate: true,
    },
    'dialogForm.committer': {
      handler() {
        this.syncNotifyType();
      },
    },
  },
  mounted() {},
  unmounted() {
    clearInterval(this.getStatusInterval); // 清空计时器
    this.getStatusInterval = null; // 重置计时器 ID
  },
  methods: {
    isCopyLinkOperation(operation) {
      return ['屏蔽', '批量屏蔽', '批量转审', '转审'].includes(operation);
    },
    getShieldUrlParams(applicationType) {
      const detailsId = (this.dialogForm.data || [])
        .map((item) => item.id)
        .filter(Boolean);
      const params = {
        detailsId,
        type: this.isIncrement ? 'inc' : 'full',
        applicationType,
      };
      const uuid = this.$route?.params?.uuid;
      const summaryId = this.$route?.params?.id;
      if (uuid) {
        params.uuid = uuid;
      }
      if (summaryId) {
        params.summaryId = summaryId;
      }
      const defectIds = (this.dialogForm.data || [])
        .map((item) => item.defectId)
        .filter(Boolean);
      if (defectIds.length > 0) {
        params.defectIds = defectIds;
      }
      const filePath = (this.dialogForm.data || [])
        .map((item) => item.filepath)
        .filter(Boolean);
      if (filePath.length > 0) {
        params.filePath = filePath;
      }
      const measure = this.formInline?.measure || this.formInline?.measureType;
      if (measure) {
        params.measure = measure;
      }
      return params;
    },
    async copyToClipboard(text) {
      if (!this.clipboard?.isSupported) {
        return false;
      }
      try {
        await this.clipboard.copy(text);
        return true;
      } catch {
        return false;
      }
    },
    async copyApprovalLink() {
      if (this.copyLoading || !this.isCopyLinkOperation(this.operation)) {
        return;
      }
      if (!this.approvalLink) {
        this.$message({
          type: 'error',
          message: '复制失败',
        });
        return;
      }
      this.copyLoading = true;
      try {
        const success = await this.copyToClipboard(this.approvalLink);
        if (success) {
          this.$message.success('已复制');
        } else {
          this.$message({
            type: 'error',
            message: '复制失败',
          });
        }
      } catch {
        this.$message({
          type: 'error',
          message: '复制失败',
        });
      } finally {
        this.copyLoading = false;
      }
    },
    async prefetchApprovalLink() {
      if (!this.isCopyLinkOperation(this.operation)) {
        return;
      }
      const applicationType = this.operation.includes('转审')
        ? 'REFERRAL'
        : 'SHIELD';
      const params = this.getShieldUrlParams(applicationType);
      if (!params.detailsId?.length) {
        this.approvalLink = '';
        return;
      }
      this.prefetchLoading = true;
      try {
        const res = await apiClientInstant.post(
          CK_SHIELD_QUERY_URL,
          { data: params },
          { disabledLoading: true },
        );
        this.approvalLink = res?.code === 200 && res?.result ? res.result : '';
      } catch {
        this.approvalLink = '';
      } finally {
        this.prefetchLoading = false;
      }
    },
    formatTime(time) {
      return time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '--';
    },
    selectChange(res) {
      this.formInline.codeList.forEach((item) => {
        if (item.id === res.id) {
          item.isSelect = res.isSelect;
          res.isSelect
            ? this.selects.push(res)
            : this.selects.splice(
                this.selects.findIndex((x) => {
                  return x.id === res.id;
                }),
                1,
              );
        }
      });
      this.isSelectAll =
        this.formInline.codeList.length === this.selects.length;
    },
    clearSelect() {
      this.selects = [];
      this.isSelectAll = false;
    },
    getReportVo(data) {
      return this.getCodeCheckDetail && this.getCodeCheckDetail.reportVo
        ? { ...this.getCodeCheckDetail.reportVo }
        : { ...data };
    },
    handleChangeSelect(val) {
      if (val) {
        this.selects = [...this.formInline.codeList].filter(
          (item) =>
            (item.defectStatus !== '0' ||
              this.currentTag !== 'examineHistory') &&
            item.defectStatus !== '4',
        );
        this.formInline.codeList.forEach((k) => {
          (k.defectStatus === '0' && this.currentTag === 'examineHistory') ||
            k.defectStatus === '4' ||
            (k.isSelect = true);
        });
      } else {
        this.selects = [];
        this.formInline.codeList.forEach((k) => {
          k.isSelect = false;
        });
      }
    },
    // 批量操作
    async batchOperation(operation) {
      this.mode = 'batch';
      this.operation = operation;
      this.dialogForm.data = this.selects;
      switch (operation) {
        case '批量修改':
        case '批量审核':
        case '批量屏蔽': {
          this.getReviewer();
          this.dialogStatusVisible = true;
          this.prefetchApprovalLink();
          break;
        }
        case '批量撤销': {
          this.confirmReturn();
          break;
        }
        case '批量撤销历史': {
          this.confirmRevoce();
          break;
        }

        case '批量转审': {
          this.getReferralReviewer();
          this.dialogStatusVisible = true;
          this.prefetchApprovalLink();
          break;
        }
      }
    },

    // 单条操作
    async singleOperation({ operation, id, gitUrl, lineNumber, revision }) {
      this.operation = operation;
      this.mode = 'single';
      this.singleSelect = { id, gitUrl, lineNumber, revision };
      this.dialogForm.data = [this.singleSelect];
      switch (operation) {
        case '修改':
        case '审核':
        case '延期': {
          this.dialogForm.type = this.dialogForm.data[0].revision.shieldType;
          this.dialogForm.time = this.dialogForm.data[0].revision.solutionTime;
        }
        // eslint-disable-next-line no-fallthrough
        case '转审': {
          this.getReferralReviewer();
          this.dialogStatusVisible = true;
          this.prefetchApprovalLink();
          break;
        }
        case '屏蔽': {
          this.getReviewer();
          this.dialogStatusVisible = true;
          this.prefetchApprovalLink();
          break;
        }
        case '撤销': {
          this.confirmReturn(id);
          break;
        }
        case '撤销历史': {
          this.confirmRevoce(id);
          break;
        }
        case '详情': {
          this.drawerData = this.singleSelect.revision;
          this.drawer = true;
        }
      }
    },

    // 撤销申请
    confirmReturn(id) {
      this.$confirm(
        this.$t('staticCheck.revocationTips'),
        this.$t('staticCheck.detail.question.hint'),
        {
          confirmButtonText: this.$t('platformRelease.confirm'),
          cancelButtonText: this.$t('platformRelease.cancel'),
          type: 'warning',
        },
      )
        .then(async () => {
          const type = this.isIncrement ? 'inc' : 'full';
          const detailsId = id ? [id] : this.selects.map((item) => item.id);
          // await cancelShield({ type, detailsId });
          await apiClientInstant.post(CK_SHIELD_REVOKE, {
            data: { type, detailsId },
          });
          this.refresh();
          this.$message({
            type: 'success',
            message: this.$t('staticCheck.RevokeSuccessful'),
          });
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: this.$t('ruleConfigure.Canceled'),
          });
        });
    },
    confirmRevoce(id) {
      const reportVo = this.getReportVo(this.reportVo);
      this.$confirm(
        this.$t('staticCheck.revocationTips'),
        this.$t('staticCheck.detail.question.hint'),
        {
          confirmButtonText: this.$t('platformRelease.confirm'),
          cancelButtonText: this.$t('platformRelease.cancel'),
          type: 'warning',
        },
      )
        .then(async () => {
          const type = this.isIncrement ? 'inc' : 'full';
          const detailsId = id ? [id] : this.selects.map((item) => item.id);
          const { projectName } = reportVo;
          const projectId = this.appStore.projectInfo?.projectId;
          if (!projectId) {
            this.$message({
              type: 'error',
              message: '获取当前项目信息失败，请刷新页面重试',
            });
            return;
          }
          apiClientInstant
            .post(CK_SHIELD_AUDIT_REVOKE, {
              data: { type, detailsId, projectName, projectId },
            })
            .then((res) => {
              if (res.code === 200) {
                this.refresh();
                this.$message({
                  type: 'success',
                  message: this.$t('staticCheck.RevokeSuccessful'),
                });
              } else {
                this.$message({
                  type: 'error',
                  message: res.message,
                });
              }
            });
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: this.$t('ruleConfigure.Canceled'),
          });
        });
    },

    async getReviewer() {
      const reportVo = this.getReportVo(this.reportVo);
      const { repoId } = reportVo;
      const projectId = this.appStore.projectInfo?.projectId;
      if (!projectId) {
        return;
      }
      const { data } = await selectGetCommitter({
        params: {
          projectId,
          repoId,
          productId: this.appStore.projectInfo.productId,
        },
      });
      this.dialogForm.committerList = mapCommitterList(data || []);
    },
    async getReferralReviewer() {
      const reportVo = this.getReportVo(this.reportVo);
      const { repoUrl, repoId } = reportVo;
      const projectId = this.appStore.projectInfo?.projectId;
      if (!projectId) {
        return;
      }
      const { result } = await apiClientInstant.post(CK_SHIELD_COMMITTER_REF, {
        data: {
          projectId,
          repoUrl,
          type: this.isIncrement ? 'inc' : 'full',
          detailsId: this.dialogForm.data.map((item) => item.id),
        },
        params: {
          repoId,
          productId: this.appStore.projectInfo.productId,
        },
      });
      this.dialogForm.committerList = mapCommitterList(result || []);
    },
    // 查询导出状态
    async getDownloadStatus() {
      if (!this.$route?.params?.id || this.appStore.simpleAuth) {
        return;
      }
      try {
        if (this.defectStatus && this.flag) {
          const result = await apiClientInstant
            .get(
              `${CK_EXCEL_STATUS(this.$route.params.id)}?defectStatus=${this.defectStatus}&flag=${this.flag}`,
              {},
              { disabledLoading: true, enabledErrorMsg: false },
            )
            .catch(() => {
              // 目前不显示错误
            });
          if (result?.code === 200) {
            this.exportStatus = true;
            this.isloading = false;

            // 如果有轮询，清除轮询
            if (this.getStatusInterval) {
              clearInterval(this.getStatusInterval);
              this.getStatusInterval = null;
            }
          } else {
            this.exportStatus = false;
          }
        }
      } catch {
        this.$message({
          type: 'error',
          message: 'Get download status failed',
        });
      }
    },
    // 请求导出
    async requestDownload() {
      if (this.isloading || !this.$route?.params?.id) {
        return;
      }
      this.isloading = true;
      try {
        await apiClientInstant.get(
          `${CK_EXCEL_PROCESS(this.$route.params.id)}?defectStatus=${this.defectStatus}&flag=${this.flag}`,
          {},
          { disabledLoading: true },
        );
        this.getStatusInterval = setInterval(() => {
          this.getDownloadStatus();
        }, 5000);
      } catch {
        this.isloading = false;
        this.$message({
          type: 'error',
          message: 'Download failed',
        });
      }
    },
    async downloadFile() {
      ElMessageBox.confirm('是否确定导出？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
        .then(async () => {
          this.isloading = true;
          const repoNameEn = this.getCodeCheckDetail.reportVo.repoNameEn;
          const projectName = this.getCodeCheckDetail.reportVo.projectName;
          const downTime = dayjs().format('YYYYMMDDHHmmss');
          const exportTableName = `${projectName}_${repoNameEn}_codecheck_questions_${downTime}`;
          try {
            const result = await apiClientInstant.get(
              `${CK_EXCEL_DETAIL(this.$route.params.id, exportTableName)}`,
              {
                params: { defectStatus: this.defectStatus, flag: this.flag },
                responseType: 'blob',
                timeout: 1000 * 600,
              },
              { disabledLoading: true },
            );
            const blob = new Blob([result]);
            const url = URL.createObjectURL(blob);
            url && downloadLink(url, `${exportTableName}.xlsx`);
            URL.revokeObjectURL(url);
            this.isloading = false;
          } catch {
            this.isloading = false;
            this.$message({
              type: 'error',
              message: 'Download failed',
            });
          }
        })
        .catch(() => {
          ElMessage({
            type: 'info',
            message: '已取消',
          });
        });
    },
    changeAdviceShow({ ruleName, ruleTages }) {
      this.adviceShow = true;
      this.mainContentDom = this.$refs.mainContent;
      const reportVo = this.getReportVo(this.reportVo);
      const { projectName } = reportVo;
      const projectId = this.appStore.projectInfo?.projectId;
      if (!projectId) {
        this.$message({
          type: 'error',
          message: '获取当前项目信息失败，请刷新页面重试',
        });
        return;
      }
      apiClientInstant
        .post(CK_RULE_SUGGESTION, {
          params: { projectName, projectId },
          data: { ruleName },
        })
        .then((res) => {
          if (res.code === 200) {
            this.isChangeAdvice = true;
            this.changeAdvice = { ...res.result };
          } else {
            this.isChangeAdvice = true;
            this.changeAdvice = {
              desc: `<pre>${ruleTages}</pre>`,
            };
          }
        });
    },
    adviceShowClose() {
      this.adviceShow = false;
    },

    // 打开上下文
    async readContext(data) {
      this.contextDialog.data = data;
      this.contextDialog.fileList = data.codeCheckDetailEvents.map(
        (item, index) => {
          return {
            ...item,
            id: index,
          };
        },
      );

      const currentFile =
        this.contextDialog.fileList.find(
          (item) => Math.trunc(item.line) === Math.trunc(data.lineNumber),
        ) || this.contextDialog.fileList[0];
      currentFile && (await this.switchFile(currentFile, data));
    },

    handleFileSelect() {
      const currentFile = this.contextDialog.fileList.find((item) => {
        return item.id === this.contextDialog.currentFileSelected;
      });
      this.switchFile(currentFile, this.contextDialog.data);
    },

    async switchFile(file, data) {
      this.contextDialog.currentFile = file;
      this.contextDialog.currentFileSelected =
        this.setCurrentFileSelected(file);
      this.contextDialog.midLine = file.line;
      const reportVo = this.getReportVo(data || this.contextDialog.data);
      let { repoUrl, git_branch, gitBranch } = reportVo;
      repoUrl = repoUrl || this.reportVo?.repoUrl;
      const projectId = this.appStore.projectInfo?.projectId || '';
      const { result, code, message } = await apiClientInstant.post(
        CK_FILE_CONTENTS,
        {
          data: {
            projectName: repoUrl && repoUrl.split('/').reverse()[1],
            projectId,
            repoUrl,
            repoName:
              repoUrl && repoUrl.split('/').reverse()[0].replace('.git', ''),
            manifestBranch: git_branch || gitBranch,
            path: file.path,
            summaryId: data.summaryId,
          },
        },
      );
      if (code === 200) {
        this.contextDialog.allCode = Array.isArray(result)
          ? result.map((item, index) => {
              return { num: index + 1, content: item };
            })
          : [];
        this.getOtherCode();
        this.contextDialog.show = true;
      } else {
        this.$message({
          message,
          type: 'error',
        });
      }
    },

    setCurrentFileSelected(file) {
      return file.id;
    },
    getOtherCode(state) {
      const midLine = this.contextDialog.midLine;
      const lineCount = this.contextDialog.allCode.length;
      if (state === 'previous') {
        if (midLine - 10 <= 0) {
          return;
        }
        this.contextDialog.midLine = midLine - 20;
      } else if (state === 'next') {
        if (midLine + 11 >= lineCount) {
          return;
        }
        this.contextDialog.midLine = midLine + 20;
      }

      const start =
        this.contextDialog.midLine - 10 > 0
          ? this.contextDialog.midLine - 10
          : 1;
      const end = Math.min(this.contextDialog.midLine + 11, lineCount);
      this.contextDialog.currentCode = this.contextDialog.allCode.slice(
        start - 1,
        end,
      );
    },

    // 是否当前选中文件
    isCurrentFile(file) {
      return file.id === this.contextDialog.currentFile.id;
    },

    // 是否问题代码行
    isQuestionLine(code) {
      return code.num === this.contextDialog.currentFile.line;
    },
    // 计算代码缩进
    computedIndent(code) {
      const blanks = code.content.match(/^\s+/g);
      if (blanks) {
        return {
          marginLeft: `${blanks.join(/\s/).length * 5}px`,
        };
      }
      return false;
    },
    computedDefectSeverity() {
      const { label } = SEVERITY_MAP.find(
        (x) => x.level === (this.contextDialog.data.defectLevel || 0),
      );
      return label;
    },

    showCodePath(path = '') {
      path = typeof path === 'string' ? path : '';
      return path.split('/').pop();
    },
    // 点击确认，批量推送
    async sureSubmit() {
      this.$refs['el-form'].validate(async (valid) => {
        if (valid) {
          switch (this.operation) {
            case '审核':
            case '批量审核': {
              const data = this.getSubmitParam('examine');
              const { code } = await apiClientInstant.post(CK_SHIELD_AUDIT, {
                data,
                timeout: 1000 * 30,
              });
              if (code === 400) {
                this.$message.error('审核失败');
              }
              break;
            }
            case '屏蔽':
            case '批量屏蔽': {
              const data = this.getSubmitParam('apply');
              await applyShield(data);
              break;
            }
            case '延期': {
              const data = this.getSubmitParam('update');
              await apiClientInstant.post(CK_SHIELD_UPDATE_SOLUTION_TIME, {
                data,
              });
              break;
            }
            case '批量转审':
            case '转审': {
              const data = this.getSubmitParam('switch');
              await apiClientInstant.post(CK_SHIELD_REFERRAL, { data });
              break;
            }
            case '申请屏蔽': {
              const data = this.getSubmitParam('');
              await applyShield(data);
              this.$emit('getShieldCount');
              this.$refs.metrics.refresh();
              this.dialogStatusVisible = false;
              return;
            }
          }
          this.dialogStatusVisible = false;
          this.refresh();
        }
      });
    },
    getSubmitParam(type) {
      switch (type) {
        case 'apply': {
          const reportVo = this.getReportVo(this.reportVo);
          return {
            userId: this.dialogForm.committer,
            user:
              (
                (this.dialogForm.committerList || []).find(
                  (v) => v.userId === this.dialogForm.committer,
                ) || {}
              ).label || '',
            shieldType: this.dialogForm.type,
            reason: this.dialogForm.reason,
            type: this.isIncrement ? 'inc' : 'full',
            detailsId: this.dialogForm.data.map((item) => item.id),
            solutionTime: this.dialogForm.time,
            repoUrl: reportVo.repoUrl,
            notifyType: this.dialogForm.notifyType,
          };
        }
        case 'examine': {
          const reportVo = this.getReportVo(this.reportVo);
          const projectId = this.appStore.projectInfo?.projectId || '';
          return {
            auditResult: this.dialogForm.isPath ? 'pass' : 'fail',
            type: this.isIncrement ? 'inc' : 'full',
            detailsId: this.dialogForm.data.map((item) => item.id),
            projectName: reportVo.projectName,
            projectId,
            auditOpinion: this.dialogForm.suggestion,
            solutionTime: this.dialogForm.time,
          };
        }
        case 'switch': {
          return {
            userId: this.dialogForm.committer,
            user:
              (
                (this.dialogForm.committerList || []).find(
                  (v) => v.userId === this.dialogForm.committer,
                ) || {}
              ).label || '',
            type: this.isIncrement ? 'inc' : 'full',
            detailsId: this.dialogForm.data.map((item) => item.id),
            notifyType: this.dialogForm.notifyType,
          };
        }
        case 'update': {
          return {
            solutionTime: this.dialogForm.time,
            type: this.isIncrement ? 'inc' : 'full',
            detailsId: this.dialogForm.data.map((item) => item.id),
          };
        }
        default: {
          const data = {
            userId: this.dialogForm.committer,
            user:
              (
                (this.dialogForm.committerList || []).find(
                  (v) => v.userId === this.dialogForm.committer,
                ) || {}
              ).label || '',
            type: this.isIncrement ? 'inc' : 'full',
            uuid: this.$route.params.uuid,
            summaryId: this.$route.params.id,
            measureType: 'cmetrics',
            shieldType: this.dialogForm.type,
            reason: this.dialogForm.reason,
            notifyType: this.dialogForm.notifyType,
          };
          if (
            this.radio === 'redundant_code' ||
            this.radio === 'warning_suppression'
          ) {
            data.filepath = this.dialogForm.data.map((item) => item.filepath);
          } else {
            data.defectIds = this.dialogForm.data.map((item) => item.defectId);
          }
          return data;
        }
      }
    },
    cancelSubmit() {
      this.clearForm();
      this.dialogStatusVisible = false;
    },
    // 清除弹窗表单，关闭时重置弹窗内部变量
    clearForm() {
      Object.assign(this.dialogForm, {
        committer: '',
        type: '',
        reason: '',
        suggestion: '',
        committerList: [],
        typeList: typeMap,
        notifyType: '',
        notifyTypeList: [
          { label: '邮件通知', value: 'EMAIL' },
          { label: '平台私信通知', value: 'MESSAGE' },
        ],
        isPath: true,
        data: [],
        time: '',
      });
      this.approvalLink = '';
      this.copyLoading = false;
      this.prefetchLoading = false;
      this.operation = '';
      this.$refs['el-form'] && this.$refs['el-form'].resetFields();
      // 确保通知方式等字段在 resetFields 后仍被清空（避免被表单初始值覆盖）
      this.$nextTick(() => {
        this.dialogForm.notifyType = '';
      });
    },
    refresh() {
      this.$emit('refresh');
    },
    getCommitterByValue(value) {
      return (this.dialogForm.committerList || []).find(
        (item) => (item.userId || item.key) === value,
      );
    },
    syncNotifyType() {
      const options = this.notifyTypeOptions || [];
      const values = options.map((item) => item.value);
      if (!values.length || !values.includes(this.dialogForm.notifyType)) {
        this.dialogForm.notifyType = '';
      }
    },
  },
};
</script>

<template>
  <div
    class="code-line code-line-wrapper"
    :style="{
      display:
        formInline.codeList.length === 0 && !contentLoading ? 'flex' : 'block',
    }"
  >
    <div
      class="batch-operation"
      :style="{ visibility: showBatchOpt ? 'visible' : 'hidden' }"
    >
      <div
        v-if="
          (currentTag !== 'all' || defectStatus === '0') &&
          currentTag !== 'revokeHistory'
        "
        class="check-all"
      >
        <el-checkbox
          v-if="currentTag !== 'delay'"
          v-model="isSelectAll"
          :indeterminate="
            selects.length && formInline.codeList.length !== selects.length
          "
          style="zoom: 120%"
          @change="handleChangeSelect"
        />
        <span>全选本页&nbsp;</span>
        <el-tooltip effect="light" trigger="hover" placement="top">
          <template #content> 单次提交限制最多100条数据 </template>
          <el-icon size="18" color="grey">
            <QuestionFilled />
          </el-icon>
        </el-tooltip>
      </div>
      <i v-else></i>
      <div class="operation-buttons">
        <el-button
          v-if="currentTag === 'all' && defectStatus === '0'"
          :disabled="selects.length === 0"
          type="primary"
          @click="batchOperation('批量屏蔽')"
        >
          {{ $t('staticCheck.BatchBlocking') }}
        </el-button>
        <el-button
          v-if="currentTag === 'myExamine'"
          :disabled="selects.length === 0"
          type="primary"
          @click="batchOperation('批量审核')"
        >
          {{ $t('staticCheck.BatchReview') }}
        </el-button>
        <el-button
          v-if="currentTag === 'myExamine'"
          :disabled="selects.length === 0"
          type="success"
          @click="batchOperation('批量转审')"
        >
          {{ $t('staticCheck.BatchTransferReview') }}
        </el-button>
        <el-button
          v-if="currentTag === 'myAplication'"
          :disabled="selects.length === 0"
          type="primary"
          @click="batchOperation('批量撤销')"
        >
          {{ $t('staticCheck.BatchRevocation') }}
        </el-button>
        <el-button
          v-if="currentTag === 'examineHistory'"
          :disabled="selects.length === 0"
          type="primary"
          @click="batchOperation('批量撤销历史')"
        >
          {{ $t('staticCheck.BatchRevocation') }}
        </el-button>
        <el-button
          v-if="
            !isIncrement &&
            formInline.codeList.length > 0 &&
            !isReview &&
            !exportStatus
          "
          :class="[isloading ? 'not-batch-label' : 'export-data']"
          :disabled="isloading"
          @click="requestDownload"
        >
          {{ $t('common.requestExport') }}
          <i v-if="isloading" class="el-icon-loading"></i>
        </el-button>
        <el-button
          v-if="
            !isIncrement &&
            formInline.codeList.length > 0 &&
            !isReview &&
            exportStatus
          "
          :class="[isloading ? 'not-batch-label' : 'export-data']"
          :disabled="isloading"
          @click="downloadFile"
        >
          {{ isloading ? $t('common.exporting') : $t('common.exportData') }}
          <i v-if="isloading" class="el-icon-loading"></i>
        </el-button>
      </div>
    </div>
    <div v-if="formInline.codeList.length > 0" class="code-content">
      <CodeLine
        v-for="(item, index) in formInline.codeList"
        ref="codeRef"
        :key="item.id + index"
        :id="item.id"
        :sort="index + 1"
        :selsected="item.isSelect"
        :git-url="item.gitUrl"
        :task-id="item.taskId"
        :rule-id="item.ruleId"
        :defect-checker-name="item.defectCheckerName"
        :defect-content="item.defectContent"
        :defect-status="item.defectStatus"
        :revision="item.revision || {}"
        :defect-level="item.defectLevel"
        :nick-name="item.nickName"
        :create-time="item.createTime"
        :line-number="item.lineNumber"
        :fragment="item.fragment"
        :file-name="item.fileName"
        :referrals="item.referrals"
        :reviewer-name="item.reviewerName"
        :active="item.active"
        :collapsed="true"
        :current-tag="currentTag"
        :detail="item"
        :type-map="dialogForm.typeList"
        :is-increment="isIncrement"
        :code-check-detail="getCodeCheckDetail"
        :show-batch-opt="showBatchOpt"
        :show-jump-task="showJumpTask"
        @select-change="selectChange"
        @change-advice="changeAdviceShow"
        @read-context="readContext"
        @operation="singleOperation"
      />
    </div>
    <div v-else-if="!contentLoading" class="no-data">
      <div class="img">
        <img src="@/assets/images/common/no-data.png" alt="no data" />
        <p>{{ $t('common.empty') }}</p>
      </div>
    </div>
  </div>

  <ChangeAdvice
    v-if="isChangeAdvice && adviceShow"
    :change-advice="changeAdvice"
    v-model:advice-show="adviceShow"
    @drawer-close="adviceShowClose"
  />
  <div class="context-dialog">
    <el-dialog
      v-model="contextDialog.show"
      :destroy-on-close="true"
      width="80%"
      :title="$t('staticCheck.ProblemDetails')"
      top="8vh"
    >
      <div class="content">
        <div class="files">
          <p class="title">{{ $t('staticCheck.ProblemPath') }}</p>
          <el-select
            v-model="contextDialog.currentFileSelected"
            class="select"
            filterable
            @change="handleFileSelect"
          >
            <el-option
              v-for="(item, index) in contextDialog.fileList"
              :key="index"
              :label="`${index}:${showCodePath(item.path)}`"
              :value="setCurrentFileSelected(item)"
            />
          </el-select>
          <div class="file-list">
            <div
              v-for="(item, index) in contextDialog.fileList"
              class="file-name"
              :class="{
                'is-current': isCurrentFile(item, index),
              }"
              :key="index"
              :title="`${index}:${showCodePath(item.path)}:${item.line}`"
              @click="switchFile(item)"
            >
              <span class="file-name-content"
                >{{ index }}:{{ showCodePath(item.path) }}:{{ item.line }}</span
              >
              <span
                v-if="~~contextDialog.data.lineNumber === ~~item.line"
                class="file-problem"
                >问题点</span
              >
            </div>
          </div>
        </div>
        <div class="code">
          <p class="title">{{ $t('staticCheck.ProblemPath') }}</p>
          <div class="code-detail">
            <p class="file-name">
              {{ showCodePath(contextDialog.currentFile.path) || '--' }}
            </p>
            <div class="code-file">
              <div class="border"></div>
              <div class="code-line">
                <p class="index">
                  <i
                    class="el-icon-arrow-up button"
                    @click="getOtherCode('previous')"
                  ></i>
                </p>
              </div>
              <div
                v-for="item in currentCode"
                class="code-line"
                :class="{
                  'is-question': isQuestionLine(item),
                }"
                :key="item.num"
              >
                <p class="index">{{ item.num }}</p>
                <div class="code-line-content">
                  <div style="margin-left: 20px; min-width: max-content">
                    <span
                      :class="computedDefectSeverity()"
                      :style="computedIndent(item)"
                      >{{ item.content }}</span
                    >
                  </div>
                  <p
                    v-for="file in item.dsc"
                    :key="file.id"
                    style="color: #f66f6a"
                  >
                    <span class="file-id">{{ file.fileId }}</span>
                    Line{{ item.num }}.{{ file.dsc }}
                  </p>
                </div>
              </div>
              <div class="code-line">
                <p class="index">
                  <i
                    class="el-icon-arrow-down button"
                    @click="getOtherCode('next')"
                  ></i>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
  <div class="majun-drawer">
    <el-drawer
      v-model="drawer"
      :destroy-on-close="true"
      direction="rtl"
      size="600px"
    >
      <div class="drawer">
        <div class="title">{{ $t('staticCheck.ApprovalProcess') }}</div>
        <div>
          <el-timeline>
            <el-timeline-item
              :timestamp="formatTime(drawerData.applyDate)"
              placement="top"
            >
              <el-card>
                <h4>{{ $t('staticCheck.ApplyForBlocking') }}</h4>
                <p>
                  {{ $t('staticCheck.applicationReason') }}：{{
                    drawerData.reason
                  }}
                </p>
                <p>
                  {{ $t('staticCheck.applicant') }}：{{ drawerData.userName }}
                </p>
              </el-card>
            </el-timeline-item>
            <el-timeline-item
              v-for="(item, index) in drawerData.referrals"
              :key="index"
              :timestamp="formatTime(item.dateTime)"
              placement="top"
            >
              <el-card>
                <h4>{{ $t('staticCheck.ApplicationReview') }}</h4>
                <p>{{ $t('staticCheck.applicant') }}：{{ item.userName }}</p>
              </el-card>
            </el-timeline-item>

            <el-timeline-item
              :timestamp="formatTime(drawerData.auditDate)"
              placement="top"
            >
              <el-card>
                <h4>
                  {{
                    drawerData.auditResult === 'pass'
                      ? $t('staticCheck.Approved')
                      : $t('staticCheck.ReviewFailed')
                  }}
                </h4>
                <!-- <h4>{{drawerData['auditResult']|formatStatus({pass: '审核通过',fail: '审核不通过'})}}</h4> -->
                <p>
                  {{ $t('staticCheck.reviewComments') }}：{{
                    drawerData.auditOpinion
                  }}
                </p>
                <p>
                  {{ $t('staticCheck.reviewer') }}：{{
                    drawerData.reviewerName
                  }}
                </p>
              </el-card>
            </el-timeline-item>
          </el-timeline>
        </div>
      </div>
    </el-drawer>
  </div>

  <MajunDialog
    class="code-list-operation-dialog"
    :title="$t(`staticCheck.${operationList[operation]}`)"
    :visible="dialogStatusVisible"
    width="600px"
    @close="cancelSubmit"
  >
    <template #header-extra>
      <el-tag
        v-if="isCopyLinkOperation(operation)"
        type="success"
        effect="dark"
        class="copy-link-tag"
        @click="copyApprovalLink"
      >
        复制审核链接
      </el-tag>
    </template>
    <el-form
      ref="el-form"
      :model="dialogForm"
      :rules="rules"
      label-width="110px"
      label-position="left"
    >
      <el-form-item :label="$t('staticCheck.SelectedItemNumbers')">
        <div>{{ dialogForm.data.length }}</div>
      </el-form-item>
      <el-form-item :label="$t('staticCheck.maskData')">
        <div class="form-item-border">
          <template v-for="(item, index) in dialogForm.data" :key="index">
            <div>
              {{ index + 1 }}、
              <span v-if="item.gitUrl">{{ $t('staticCheck.file') }}:{{ item.gitUrl }}</span>
              <span v-if="item.defectCheckerName">{{ $t('staticCheck.ViolationRegulations') }}:{{
                  item.defectCheckerName
                }}</span>
              <!-- <span v-if="item.filepath">文件:{{ item.filepath }}</span> -->
              <span v-if="item.methodName">{{ $t('codeMetrics.FnName') }}:{{ item.methodName }}</span>
              <span v-if="item.lineNumber">{{ $t('codeMetrics.codeLine') }}:{{ item.lineNumber }}</span>
            </div>
          </template>
        </div>
      </el-form-item>
      <template v-if="operation === '批量审核' || operation === '审核'">
        <el-form-item
          :label="$t('staticCheck.reviewComments')"
          prop="suggestion"
        >
          <el-input
            v-model="dialogForm.suggestion"
            :autosize="{ minRows: 2 }"
            :placeholder="$t('staticCheck.plzEnterComments')"
            type="textarea"
          />
        </el-form-item>
        <el-form-item :label="$t('common.isPass')" prop="isPath">
          <el-radio v-model="dialogForm.isPath" :label="true">
            {{ $t('CVETable.yes') }}
          </el-radio>
          <el-radio v-model="dialogForm.isPath" :label="false">
            {{ $t('CVETable.no') }}
          </el-radio>
        </el-form-item>
      </template>
      <template v-else-if="operation === '批量转审' || operation === '转审'">
        <el-form-item :label="$t('staticCheck.reviewer')" prop="committer">
          <el-select v-model="dialogForm.committer" size="large" filterable>
            <template :key="item.key" v-for="item in dialogForm.committerList">
              <el-tooltip
                :content="item.disableTooltip"
                placement="top"
                :disabled="!item.disableTooltip"
                :hide-after="0"
                transition="none"
              >
                <el-option
                  :label="item.displayName"
                  :value="item.userId || item.key"
                  :disabled="!!item.disableTooltip"
                />
              </el-tooltip>
            </template>
          </el-select>
        </el-form-item>
        <el-form-item
          v-if="notifyTypeOptions.length > 0"
          label="通知方式"
          prop="notifyType"
        >
          <el-select
            v-model="dialogForm.notifyType"
            size="large"
            filterable
            :placeholder="$t('common.pleaseSlect')"
          >
            <el-option
              v-for="item in notifyTypeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </template>
      <template v-else>
        <el-form-item :label="$t('staticCheck.reviewer')" prop="committer">
          <el-select
            v-model="dialogForm.committer"
            size="large"
            filterable
            :placeholder="$t('common.pleaseSlect')"
          >
            <template :key="item.key" v-for="item in dialogForm.committerList">
              <el-tooltip
                :content="item.disableTooltip"
                placement="top"
                :disabled="!item.disableTooltip"
                :hide-after="0"
                transition="none"
              >
                <el-option
                  :label="item.displayName"
                  :value="item.userId || item.key"
                  :disabled="!!item.disableTooltip"
                />
              </el-tooltip>
            </template>
          </el-select>
        </el-form-item>
        <el-form-item
          v-if="notifyTypeOptions.length > 0"
          label="通知方式"
          prop="notifyType"
        >
          <el-select
            v-model="dialogForm.notifyType"
            size="large"
            filterable
            :placeholder="$t('common.pleaseSlect')"
          >
            <el-option
              v-for="item in notifyTypeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('staticCheck.shieldingType')" prop="type">
          <el-select
            v-model="dialogForm.type"
            size="large"
            filterable
            :placeholder="$t('common.pleaseSlect')"
          >
            <el-option
              v-for="item in dialogForm.typeList"
              :key="item.label"
              :label="$t(item.label)"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item
          :label="$t('staticCheck.applicationReason')"
          prop="reason"
        >
          <el-input
            :autosize="{ minRows: 2 }"
            v-model="dialogForm.reason"
            size="large"
            type="textarea"
            maxlength="500"
            :placeholder="$t('feedBack.enter')"
          />
        </el-form-item>
      </template>
    </el-form>
    <div class="dialog-footer" style="text-align: center">
      <el-button type="primary" @click="sureSubmit()">
        {{ $t('platformRelease.confirm') }}
      </el-button>
      <el-button plain @click="cancelSubmit()">
        {{ $t('platformRelease.cancel') }}
      </el-button>
    </div>
  </MajunDialog>
</template>

<style lang="less" scoped>
.code-line {
  height: auto;
  max-height: calc(100% - 100px);
  overflow-y: auto;
  .code-content {
    height: calc(100% - 50px);
    overflow-y: auto;
  }
  .batch-operation {
    margin-top: 10px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    .check-all {
      margin: 0 34px;
      display: flex;
      align-items: center;
      > span {
        display: inline-block;
        padding-left: 15px;
        font-weight: bold;
      }
    }
    .operation-buttons {
      margin-right: 18px;
    }
  }
  .no-data {
    text-align: center;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
}

.code-line-wrapper {
  height: calc(100% - 120px);
  flex-direction: column;
}

.context-dialog {
  .content {
    height: calc(85vh - 120px);
    display: flex;
    .title {
      font-weight: bold;
      font-size: 16px;
      line-height: 40px;
    }
    .files {
      width: 20%;
      height: 100%;
      overflow-y: auto;
      flex-shrink: 0;
      .select {
        width: 100%;
        margin-bottom: 6px;
      }
      .file-list {
        height: calc(100% - 84px);
        overflow-y: auto;
        .file-name {
          padding: 0 15px;
          margin-top: 8px;
          line-height: 40px;
          cursor: pointer;
          border: 1px solid #e3e4e7;
          border-radius: 4px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          .file-name-content {
            flex: 1;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
          .file-problem {
            color: #df6979;
            border: 1px solid #df6979;
            border-radius: 6px;
            line-height: 20px;
            padding: 0 4px;
          }
          &.is-current {
            background: #e9edf9;
          }
          &:hover {
            background: #e9edf9;
            border: 1px solid #4971ff;
          }
        }
      }
      margin-right: 30px;
    }
    .code {
      flex: 1;
      height: 100%;
      overflow: auto;
      .code-detail {
        border: 1px solid #ccc;
        height: calc(100% - 40px);
        display: flex;
        flex-direction: column;
        .file-name {
          border-bottom: 1px solid #ccc;
          padding: 5px 10px;
        }
        .code-file {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: auto;
          position: relative;
          .code-line {
            display: flex;
            line-height: 24px;
            min-width: max-content;
            .index {
              border-right: 1px solid #ccc;
              width: 50px;
              padding-right: 10px;
              text-align: center;
              flex-shrink: 0;
              .button {
                cursor: pointer;
                font-weight: bold;
                position: relative;
                z-index: 10;
                &:hover {
                  color: #4971ff;
                }
              }
            }
            .code-line-content {
              padding: 0 10px;
              white-space: nowrap;
              color: #252b3a;
              min-width: max-content;
              .file-id {
                display: inline-block;
                background: #f66f6a;
                color: white;
                border-radius: 4px;
                width: 28px;
                text-align: center;
                margin: 4px;
              }
            }
            &.is-question {
              .terminal {
                background: #ec8c45;
              }
              .serious {
                background: #ec8c45;
              }
              .normal {
                background: #ec8c45;
              }
              .hint {
                background: #ec8c45;
              }
            }
          }
          .border {
            width: 50px;
            height: 100%;
            position: absolute;
            left: 0;
            border-right: 1px solid #ccc;
          }
        }
      }
    }
  }
}
.majun-drawer {
  .drawer {
    padding: 0 20px;
    .title {
      padding-top: 20px;
      font-size: 20px;
      font-weight: 600;
      padding-bottom: 20px;
    }
  }
}

.code-list-operation-dialog {
  :deep(.form-item-border) {
    min-height: 100px;
    max-height: 200px;
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    overflow: auto;
    padding: 5px 15px;
    line-height: 20px;
  }
}

.copy-link-tag {
  cursor: pointer;
  border-radius: 16px;
  padding: 4px 12px;
  font-size: 12px;
  margin-right: 10px;
}

</style>
