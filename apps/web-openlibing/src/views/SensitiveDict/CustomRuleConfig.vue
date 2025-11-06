<template>
  <div class="sens-rule-config-container">
    <div class="sens-rule-config-breadcrumb">
      <el-breadcrumb :separator-icon="ArrowRight">
        <el-breadcrumb-item>
          <span
            class="crumb-link"
            @click.stop="$router.push({ name: 'sensitiveDict' })"
          >
            {{ $t('ruleConfigure.SensitiveWordSet') }}
          </span>
        </el-breadcrumb-item>
        <el-breadcrumb-item>{{
          $t('common.SensitiveConfig')
        }}</el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <div class="config-main">
      <div class="sens-rule-config-head">
        <div class="subTitle">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          {{ $t('ruleConfigure.basicInformation') }}
        </div>
        <el-form
          :model="ruleInForm"
          :rules="rules"
          ref="ruleForm"
          label-width="auto"
          class="demo-ruleForm"
        >
          <el-form-item
            label="项目"
            prop="project"
            :class="[option === 'copy' ? 'copy' : '']"
          >
            <el-select
              v-model="ruleInForm.project"
              placeholder="项目名称"
              :disabled="isDisabled"
              value-key="projectId"
            >
              <el-option
                v-for="item in currentProjectList"
                :label="item.projectName"
                :value="item"
                :key="item.projectId"
              >
              </el-option>
            </el-select>
            <span class="copy-to" v-if="option === 'copy'">
              &nbsp;&nbsp;{{ $t('ruleConfigure.copyTo') }}&nbsp;&nbsp;
            </span>
            <el-select
              v-if="option === 'copy'"
              v-model="copyProject"
              value-key="projectId"
              placeholder="项目名称"
              filterable
              remote
              :remote-method="getProjectList"
            >
              <el-option
                v-for="item in projectList"
                :label="item.projectName"
                :value="item"
                :key="item.projectId"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item
            :label="$t('ruleConfigure.SensitivesName')"
            prop="sensitiveSetName"
            label-width="120px"
          >
            <el-input
              v-model="ruleInForm.sensitiveSetName"
              :disabled="isDisabled && option !== 'copy'"
              placeholder="敏感词集名称不可重复"
              style="width: 240px"
            ></el-input>
          </el-form-item>
          <el-form-item :label="$t('ruleConfigure.base')" prop="defaultSetId">
            <el-select
              v-model="ruleInForm.defaultSetId"
              clearable
              :disabled="isDisabled"
              @change="handleBaseDefault"
            >
              <el-option
                v-for="item in baseList"
                :label="item['sensitive_set_name']"
                :value="item['sensitive_rule_set_id']"
                :key="item['sensitive_rule_set_id']"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-form>
      </div>
      <div class="sens-rule-config-main">
        <div class="subTitle">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          {{ $t('common.SensitiveConfig') }}
        </div>
        <el-container>
          <Splitpanes ref="splitPane" style="width: 100%">
            <Pane size="18" min-size="18">
              <div style="height: 100%; width: 100%">
                <rule-menu
                  :filterNodes="ruleNodes"
                  :showCheckbox="false"
                  :defaultNodeClass="hightlightNodeClass"
                  @handleSelectNode="handleSelectNode"
                  @handleSearch="handleSearch"
                  @handleClear="handleClear"
                  ref="menutree"
                ></rule-menu>
              </div>
            </Pane>
            <Pane>
              <div class="cl-config-cnt">
                <div class="cl-config-table">
                  <el-table
                    ref="sensitiveTable"
                    :data="ruleList"
                    tooltip-effect="dark"
                    style="width: 100%"
                    height="100%"
                    max-height="calc(100vh - 300px)"
                    border
                    @select="handleSelectionChange"
                    @select-all="handleSelectAll"
                  >
                    <template #empty>
                      <Empty />
                    </template>
                    <el-table-column
                      type="selection"
                      width="55"
                      :selectable="isSelection"
                    ></el-table-column>
                    <el-table-column
                      prop="sensitiveId"
                      :label="$t('ruleConfigure.uniqueIdentification')"
                      width="180"
                    ></el-table-column>
                    <el-table-column
                      prop="sensitiveValue"
                      :label="$t('ruleConfigure.SensitiveReg')"
                    >
                    </el-table-column>
                    <el-table-column
                      prop="sensitiveDesc"
                      :label="$t('ruleConfigure.SensitiveDesc')"
                    >
                    </el-table-column>
                    <el-table-column
                      prop="type"
                      :label="$t('cve.type')"
                      width="180"
                    >
                      <template #default="scope">
                        <span>{{ sensitiveTypes[scope.row.type] }}</span>
                      </template>
                    </el-table-column>
                    <el-table-column
                      :label="$t('ruleConfigure.useStatus')"
                      prop="status"
                      width="180px"
                    >
                      <template #default="scope">
                        <div
                          class="center"
                          :class="
                            scope.row.status === '1' ? 'use-bg' : 'not-use-bg'
                          "
                        >
                          <span class="dot"></span>
                          <span class="txt">{{
                            formatStatus(scope.row.status)
                          }}</span>
                        </div>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
                <div class="cl-submit">
                  <el-button
                    type="primary"
                    :disabled="isSave"
                    @click="submitForm"
                  >
                    {{ $t('ruleConfigure.save') }}
                  </el-button>
                  <div
                    class="cl-new-num"
                    v-if="newRule.length || oldRule.length"
                  >
                    <span v-if="newRule.length">
                      {{ $t('ruleConfigure.newOpen') }} {{ newRule.length }}
                      {{ $t('ruleConfigure.twig') }},
                    </span>
                    <span v-if="oldRule.length">
                      {{ $t('ruleConfigure.newClose') }} {{ oldRule.length }}
                      {{ $t('ruleConfigure.twig') }}
                    </span>
                  </div>
                </div>
              </div>
            </Pane>
          </Splitpanes>
        </el-container>
      </div>
    </div>
  </div>
</template>

<script>
import { ElMessageBox } from 'element-plus';
import { mapState } from 'pinia';
import { Splitpanes, Pane } from 'splitpanes';
import { ArrowRight } from '@element-plus/icons-vue';
import RuleMenu from './children/RuleMenu.vue';
import Empty from '@/components/Empty.vue';
import { RuleConfigNodes } from './children/ruleConfig.ts';
import {
  loadMore,
  getSensitiveTypes,
  getSensitiveConfigById,
  getSensitiveSetByProjectName,
  getSensitiveSetsById,
  addOrUpdateSensitiveRuleSet,
} from './children/common.js';
import { useAppStore } from '@/stores/app.ts';
import { searchProject } from '@/api/api.ts';

const sensitiveSetItemDefault = {
  // 规则查询条件
  sensitiveId: '',
  type: '',
  pageNum: 1,
  pageSize: 100,
  status: '',
};

export default {
  setup() {
    return {
      ArrowRight,
      appStore: useAppStore(),
    };
  },
  data() {
    return {
      isShow: false,
      ruleNodes: [],
      hightlightNodeClass: [],
      projectList: [],
      baseList: [],
      ruleList: [],
      selectRule: [],
      tagReport: [],
      ruleDetail: {},
      copyProject: null,
      isDisabled: false, // 这里指ruleInForm.project那个select是disabled
      isSave: true, // dirty check??
      drawer: false,
      isEmpty: true,
      lgEmptyTip: '',
      ruleInForm: {
        // 表单
        sensitiveSetName: '',
        defaultSetId: '',
        project: null,
        ruleSetId: '',
      },
      rules: {
        sensitiveSetName: [
          {
            required: true,
            message: this.$t('ruleConfigure.SensitiveCannotEmpty'),
            trigger: 'blur',
          },
          {
            min: 3,
            message: this.$t('ruleConfigure.greaterThan3'),
            trigger: 'blur',
          },
        ],
        project: [
          {
            required: true,
            message: this.$t('ruleConfigure.CommunityCannotEmpty'),
            trigger: 'change',
          },
        ],
      },
      sensitiveSetItem: { ...sensitiveSetItemDefault },
      ruleTotal: 0,
      allTotal: 0,
      newRule: [],
      oldRule: [],
      sensitiveTypes: {},
      query: {},
      selectedSensitives: [],
      enabledSensitiveIds: [],

      scrollLoading: false,
      isForeign: false,
    };
  },
  components: {
    RuleMenu,
    Splitpanes,
    Pane,
    Empty,
  },

  computed: {
    ...mapState(useAppStore, ['projectInfo']),
    loadEnabled() {
      if (this.scrollLoading) {
        return false;
      }
      const { pageNum, pageSize } = this.sensitiveSetItem;
      const allPage = Math.ceil(this.ruleTotal / pageSize);
      return pageNum < allPage;
    },
    option() {
      return this.$route.params?.option || '';
    },
    ruleSet() {
      return this.baseList.find(
        (item) => item.id === this.ruleInForm.defaultSetId,
      );
    },
    currentProjectList() {
      if (this.isForeign && this.ruleInForm.project) {
        return [
          {
            projectName: this.ruleInForm.project.projectName,
            projectId: this.ruleInForm.project.projectId,
          },
        ];
      }
      const curProjectInfo = this.appStore.projectInfo;
      if (!curProjectInfo) {
        return [];
      }
      return [
        {
          projectName: curProjectInfo.projectName,
          projectId: curProjectInfo.projectId,
        },
      ];
    },
  },
  async mounted() {
    this.$refs.sensitiveTable?.scrollBarRef?.wrapRef?.addEventListener?.(
      'scroll',
      this.sensTableScroll,
    );
  },
  beforeUnmount() {
    this.$refs.sensitiveTable?.scrollBarRef?.wrapRef?.removeEventListener?.(
      'scroll',
      this.sensTableScroll,
    );
  },
  watch: {
    projectInfo: {
      handler: function (nv, ov) {
        if (!nv?.projectId || ov?.projectId === nv.projectId) {
          return;
        }
        if (nv?.projectId && !ov?.projectId) {
          // projectId第一次有值代表初始化，开始页面初始化
          this.init();
        } else if (nv?.projectId || !this.isDisabled) {
          // global projectId变动
          this.ruleInForm.project = this.currentProjectList[0];
          this.clearBaseRuleSet();
        }
      },
      deep: true,
      immediate: true,
    },
  },
  methods: {
    sensTableScroll() {
      const el = this.$refs.sensitiveTable?.scrollBarRef.wrapRef;
      if (!el || this.scrollLoading) {
        return;
      }
      this.$nextTick(() => {
        loadMore(el, () => {
          if (this.loadEnabled) {
            this.sensitiveSetItem.pageNum++;
            this.handleRuleList();
          }
        });
      });
    },
    formatStatus(status) {
      const statusObject = {
        0: this.$t('ruleConfigure.disEnable'),
        1: this.$t('ruleConfigure.enable'),
      };
      return (status || status === 0) && status.toString()
        ? statusObject[status]
        : '--';
    },
    formatQuery() {
      let query = {};
      try {
        query = JSON.parse(
          decodeURIComponent(this.$route.query?.query || '{}'),
        );
      } catch {
        // JSON格式错误=无数据，默认值往下走
      }
      const {
        projectId,
        projectName,
        sensitiveSetName,
        ruleSetId,
        defaultSetId,
      } = query;
      const isProjectForeign =
        projectId && projectId !== this.currentProjectList[0]?.projectId;
      this.ruleInForm.project = isProjectForeign
        ? { projectId, projectName }
        : this.currentProjectList[0];
      this.isForeign = isProjectForeign;
      this.ruleInForm.sensitiveSetName = sensitiveSetName;
      this.ruleInForm.ruleSetId = ruleSetId;
      this.ruleInForm.defaultSetId = defaultSetId;
      this.query = { ...query };
      this.isDisabled = this.query && this.query.isDisabled === '1';
      if (this.option === 'config' || this.option === 'copy') {
        this.ruleInForm.defaultSetId = ruleSetId;
      }
    },
    async init() {
      this.formatQuery();
      if (this.option === 'copy') {
        await this.getProjectList();
      }
      this.sensitiveTypes = await getSensitiveTypes();
      await this.getSensitiveBaseSets();
      await this.getSensitiveConfig();
    },

    async getSensitiveConfig() {
      const { ruleSetId, project } = this.ruleInForm;
      const params = {
        ruleSetId: ruleSetId || '',
        ...project,
      };
      const {
        code,
        message,
        data: result,
      } = await getSensitiveConfigById(params);
      if (code === 200) {
        const { typeCount } = result;
        const data = JSON.parse(JSON.stringify(RuleConfigNodes));
        const keys = Object.keys(typeCount);
        let typeData = [];
        let statusData = data[1].children;
        keys.map((key) => {
          typeData.push({
            label: this.sensitiveTypes[key],
            count: typeCount[key],
            nodeValue: key,
            nodeKey: 'type',
            disabled: false,
          });
        });
        data[0].children = [...typeData];
        statusData.forEach((item) => {
          item.count = result[item.nodeValue];
          item.nodeKey = 'status';
        });
        data[1].children = statusData;
        this.ruleNodes = data;
        this.handleRuleList(true);
      } else {
        this.$message.error(message);
      }
    },

    getSensitiveBaseSets() {
      return getSensitiveSetByProjectName(this.ruleInForm.project).then(
        (res) => {
          const { code, data: result } = res;
          if (code === 200) {
            this.baseList = result;
          }
        },
      );
    },

    clearBaseRuleSet() {
      this.ruleInForm.defaultSetId = '';
      this.baseList = [];
      this.getSensitiveBaseSets();
    },
    isSelection() {
      return !this.isDisabled || this.option !== 'config';
    },
    // 获取社区
    async getProjectList(searchVal) {
      const param = {
        projectName: searchVal || '',
        pageNum: 1,
        pageSize: 100,
      };
      const res = await searchProject({
        params: { ...param },
      }).catch(() => {
        // 后面的逻辑判空
      });
      this.projectList = (res?.data?.list || []).map((v) => ({
        projectId: v.projectId,
        projectName: v.projectName,
      }));
    },
    // 标签和规则名搜索
    async handleSearch(searchKey) {
      const { label, value } = searchKey;
      this.sensitiveSetItem[label] = value;
      this.sensitiveSetItem.pageNum = 1;
      this.ruleList = [];
      this.handleRuleList();
    },
    handleClear() {
      this.sensitiveSetItem = { ...sensitiveSetItemDefault };
      this.ruleList = [];
      this.handleRuleList();
    },
    // 点击节点搜索规则
    async handleSelectNode(prop, value) {
      this.sensitiveSetItem[prop] = value || '';
      this.sensitiveSetItem.pageNum = 1;
      this.ruleList = [];
      this.handleRuleList();
    },

    handleSelectAll(selection) {
      if (
        this.enabledSensitiveIds &&
        this.sensitiveSetItem.status !== 'notEnabled'
      ) {
        this.oldRule = this.ruleList.map((item) => item.sensitiveId);
        selection.length && (this.oldRule = []);
        this.ruleList.forEach((item) => {
          if (this.oldRule.length) {
            item.isEnable = false;
          } else {
            item.isEnable = true;
          }
        });
      } else {
        this.newRule = selection.map((item) => item.sensitiveId);
        this.ruleList.forEach((item) => {
          if (this.newRule.includes(item.sensitiveId)) {
            item.isEnable = !item.isEnable;
          }
        });
      }
      this.handleIsSave(this.enabledSensitiveIds);
    },

    // 计算启用和关闭规则数
    handleSelectionChange(selection, row) {
      let isEnableRule = this.enabledSensitiveIds.includes(row.sensitiveId);
      if (isEnableRule) {
        if (row.isEnable) {
          this.oldRule.push(row.sensitiveId);
        } else {
          this.oldRule = this.oldRule.filter((k) => k !== row.sensitiveId);
        }
      } else {
        if (!row.isEnable) {
          this.newRule.push(row.sensitiveId);
        } else {
          this.newRule = this.newRule.filter((k) => k !== row.sensitiveId);
        }
      }
      this.ruleList.forEach((item) => {
        if (item.sensitiveId === row.sensitiveId) {
          item.isEnable = !item.isEnable;
        }
      });
      this.handleIsSave(this.enabledSensitiveIds);
    },
    handleIsSave(value) {
      if (
        value &&
        value.length &&
        (this.option === 'add' ||
          this.option === 'copy' ||
          this.option === 'edit')
      ) {
        this.isSave = false;
      } else {
        if (this.newRule.length || this.oldRule.length) {
          this.isSave = false;
        } else {
          this.isSave = true;
        }
      }
    },
    // 表格默认选中
    handleRowSelection() {
      this.$nextTick(() => {
        this.ruleList.forEach((item) => {
          this.$refs.sensitiveTable.toggleRowSelection(item, false);
          if (item.isEnable) {
            this.$refs.sensitiveTable.toggleRowSelection(item, true);
          }
        });
        this.handleIsSave(this.ruleList);
      });
    },

    handleBaseDefault() {
      if (this.isDisabled) {
        return;
      }
      let confirmPromise = Promise.resolve(true);
      if (this.newRule.length || this.oldRule.length) {
        confirmPromise = ElMessageBox.confirm(
          '更改基于的词集将丢失未保存的修改，是否继续？',
          '提示',
          {
            type: 'warning',
            cancelButtonText: '取消',
            confirmButtonText: '确认',
          },
        )
          .then(() => true)
          .catch(() => false);
      }
      confirmPromise.then((isNext) => {
        if (!isNext) {
          return;
        }
        this.ruleInForm.ruleSetId = this.ruleInForm.defaultSetId;
        this.ruleList = [];
        this.getSensitiveConfig();
      });
    },

    // 更改规则标识：true-启用，false:未启用
    async handleRuleList(shouldClearHistory) {
      const { sensitiveId, type, pageSize, pageNum, status } =
        this.sensitiveSetItem;
      this.scrollLoading = true;
      const { code, data: result } = await getSensitiveSetsById({
        ruleSetId: this.ruleInForm.ruleSetId,
        sensitiveId,
        type,
        status:
          status === 'notEnabled' ? '0' : status === 'enableCount' ? '1' : '',
        pageSize,
        pageNum,
      });
      this.scrollLoading = false;
      if (code === 200) {
        let { data, count, enabledSensitiveIds } = result;
        this.enabledSensitiveIds = enabledSensitiveIds;
        data = this.getRuleParam(
          enabledSensitiveIds,
          data,
          !!shouldClearHistory,
        );
        this.ruleList = this.ruleList.concat(data);
        this.ruleTotal = count;
        this.handleRowSelection();
      }
    },
    getRuleParam(enabledSensitiveIds, list, shouldClearHistory) {
      let data = [...list];
      if (enabledSensitiveIds && enabledSensitiveIds.length) {
        data.forEach((item) => {
          item.isEnable = !!enabledSensitiveIds.includes(item.sensitiveId);
        });
      }
      if (shouldClearHistory) {
        this.oldRule = [];
        this.newRule = [];
        return data;
      }
      if (this.oldRule.length) {
        this.oldRule.forEach((k) => {
          let isExit = data.findIndex((item) => item.sensitiveId === k);
          if (isExit >= 0) {
            data[isExit].isEnable = false;
          }
        });
      }
      if (this.newRule.length) {
        this.newRule.forEach((k) => {
          let isExit = data.findIndex((item) => item.sensitiveId === k);
          if (isExit >= 0) {
            data[isExit].isEnable = true;
          }
        });
      }
      return data;
    },
    // 表单提交前，数据处理
    handleSubmitData() {
      let sensitiveIds = this.enabledSensitiveIds;
      if (this.oldRule.length) {
        this.oldRule.forEach((id) => {
          const index = sensitiveIds.findIndex((item) => item === id);
          if (index > -1) {
            sensitiveIds.splice(index, 1);
          }
        });
      }
      sensitiveIds = sensitiveIds.concat(this.newRule);
      let data = {
        id: this.ruleInForm.ruleSetId || '',
        sensitiveSetName: this.ruleInForm.sensitiveSetName,
        sensitiveIds,
        defaultSetId: this.ruleInForm.defaultSetId,
      };
      return data;
    },
    handleSubmit(data, isCopyTo) {
      data.projectName = isCopyTo;
      if (this.option === 'add' || this.option === 'copy') {
        delete data.id;
        data.projectId = this.ruleInForm.project.projectId;
      }
      data.remark = this.handleOperateLog();
      this.$refs['ruleForm'].validate((valid) => {
        if (valid) {
          data &&
            addOrUpdateSensitiveRuleSet(data, this.option)
              .then((res) => {
                if (res.code === 200) {
                  this.$message({
                    type: 'success',
                    message: res.message || 'success',
                  });
                  this.ruleList = [];
                  this.newRule = [];
                  this.oldRule = [];
                  this.init(); // 旧init
                } else {
                  this.$message.error(res.message);
                }
              })
              .catch((err) => {
                this.$message({
                  type: 'error',
                  message: err.message + ',请检查规则集名称是否已存在',
                });
              });
        } else {
          return false;
        }
      });
    },
    // 表单提交
    submitForm() {
      const data = this.handleSubmitData();
      const projectName = this.ruleInForm.project.projectName;
      const isCopyTo = this.copyProject?.projectName || projectName;
      if (this.copyProject) {
        this.$confirm(
          `确认将规则集复制到${this.copyProject.projectName}社区?`,
          '提示',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning',
          },
        ).then(() => {
          this.handleSubmit(data, isCopyTo);
        });
      } else {
        this.handleSubmit(data, isCopyTo);
      }
    },
    handleOperateLog() {
      let remark = '';
      if (this.option === 'add') {
        remark = `新增了【${this.ruleInForm.sensitiveSetName}】敏感词集`;
      }
      if (this.option === 'config') {
        let newRuleId =
          this.newRule.length &&
          this.newRule.reduce((pre, cur) => {
            return pre + ',' + cur;
          });
        let closeRuleId =
          this.oldRule.length &&
          this.oldRule.reduce((pre, cur) => {
            return pre + ',' + cur;
          });
        remark = `修改敏感词集【${this.ruleInForm.sensitiveSetName}】,
        新开启:【${newRuleId}】规则,关闭了:【${closeRuleId}】规则`;
      } else if (this.option === 'copy') {
        let newRuleId =
          this.newRule.length &&
          this.newRule.reduce((pre, cur) => pre + ',' + cur);
        let closeRuleId =
          this.oldRule.length &&
          this.oldRule.reduce((pre, cur) => pre + ',' + cur);
        if (this.copyProject) {
          remark = `社区【${this.copyProject.projectName}】
          复制了社区【${this.ruleInForm.project.projectName}】
          的【${this.ruleInForm.sensitiveSetName}】敏感词集,
          并且新开启了:【${newRuleId}】规则,关闭了:【${closeRuleId}】规则`;
        } else {
          remark = `敏感词集复制了【${this.ruleInForm.sensitiveSetName}】敏感词集集,
           并且新开启了:【${newRuleId}】规则,关闭了:【${closeRuleId}】规则`;
        }
      }
      return remark;
    },
  },
};
</script>
<style lang="less" scoped>
@import 'splitpanes/dist/splitpanes.css';
@import '@/assets/css/shared/splitpanes_scoped_fix.less';
@import '@/assets/css/shared/majun/backend_subtitle.less';

:deep(.splitpanes .splitpanes__splitter) {
  min-width: 12px;
  &::before {
    display: block;
    content: '';
    width: 50%;
    height: 100%;
    border-right: 1px solid #eee;
  }
}

//规则集配置页面
.sens-rule-config-container {
  height: 100%;
  width: 100%;
  padding: 20px;
  .config-main {
    width: 100%;
    height: calc(100% - 40px);
    background-color: #ffffff;
    border-radius: 4px;
    padding: 20px 20px 0 20px;
    margin-top: 10px;
  }
  .sens-rule-config-breadcrumb {
    padding-bottom: 10px;
  }
  .crumb-link {
    font-weight: bold;
    cursor: pointer;
    &:hover {
      color: var(--el-color-primary);
    }
  }

  .sens-rule-config-head {
    .el-form {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      flex-wrap: wrap;
      .el-form-item {
        margin-right: 16px;
        margin-bottom: 20px;
      }
    }
  }

  .sens-rule-config-main {
    box-sizing: border-box;
    height: calc(100% - 90px);
    border-top: 2px dashed #cfd5e3;
    padding-top: 20px;
    padding-bottom: 20px;
    .el-tabs {
      height: 100%;
      :deep(.el-tabs__header) {
        padding: 0;
      }
      :deep(.el-tabs__content) {
        height: calc(100% - 55px);
        overflow-y: auto;
        .el-tab-pane:last-child {
          height: 100%;
        }
      }
    }
    .el-container {
      height: 100%;
      padding-bottom: 20px;
      .el-scrollbar__view {
        height: 100%;
      }
      .el-aside {
        width: 100% !important;
        height: 100%;
      }
      .splitter-pane.vertical.splitter-paneL {
        border: 1px solid #e3e4e7;
        border-radius: 4px;
      }
      .cl-config-cnt {
        width: 100%;
        height: 100%;
        position: relative;
        .cl-config-table {
          padding: 0 0 20px 4px;
          height: calc(100% - 49px);
          overflow: auto;
          box-sizing: border-box;
        }

        .cl-submit {
          display: flex;
          justify-content: center;
          align-items: center;
          background-color: #fff;
          width: 100%;
          position: relative;
          bottom: 0px;
          z-index: 999;
          box-sizing: border-box;
          .cl-new-num {
            padding: 0 15px;
            box-sizing: border-box;
            height: 36px;
            line-height: 36px;
            margin-left: 15px;
            border: 1px solid #faebcc;
            background-color: rgb(252, 248, 227);
            border-radius: 4px;
            font-size: 14px;
            color: #8a6d3b;
          }
        }
      }
    }
    .el-table .el-table__body-wrapper {
      max-height: calc(100vh - 200px);
    }
    .threshold {
      .el-form .el-form-item .el-input-group--append {
        .el-input__inner {
          border-top-right-radius: 0;
          border-bottom-right-radius: 0;
        }
        .el-input-group__append {
          color: #000;
          border-color: #cfd5e3;
        }
      }
    }
  }
  :deep(.is-horizontal) {
    display: none;
  }
  .icon-image {
    display: inline-block;
    margin-right: 5px;
    width: 10px;
    height: 10px;
    border-radius: 50%;
  }
  .critical {
    background-color: rgb(250, 44, 38);
  }
  .major {
    background-color: rgb(249, 95, 91);
  }
  .minor {
    background-color: rgb(236, 140, 69);
  }
  .suggestion {
    background-color: rgb(229, 186, 122);
  }
  .link {
    color: #4971ff;
    cursor: pointer;
  }
  .my-dialog {
    :deep(.el-dialog__body) {
      > div {
        width: 100% !important;
      }
    }
  }
  .el-scrollbar .el-scrollbar__wrap {
    overflow-x: hidden;
  }
}

.el-table {
  .center {
    display: flex;
    align-items: center;
    color: #bfc4d3;
    .dot {
      width: 8px;
      height: 8px;
      background-color: #bfc4d3;
      border-radius: 50%;
      margin-right: 3px;
    }
    &.use-bg {
      color: #6ecc82;
      .dot {
        background-color: #6ecc82;
      }
    }
  }
}

.demo-ruleForm .el-select {
  width: 240px;
  min-width: 240px;
}
</style>
