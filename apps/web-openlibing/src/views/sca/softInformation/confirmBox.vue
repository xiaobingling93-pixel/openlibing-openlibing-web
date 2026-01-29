<template>
  <div>
    <el-dialog
      v-loading="reLoading"
      :title="isShowTipInfor ? '确认结果' : '批量分析'"
      v-model="dialogVisible"
      width="700px"
      class="batch-update-infor dialog-common"
      @close="close"
    >
      <div v-if="!isShowTipInfor">
        <div v-show="isRepaired" class="information-title-content">
          <el-icon style="margin-right: 5px"><InfoFilled /></el-icon>
          此次提交只针对左边目录树上选中的文件以及文件夹
        </div>
        <el-form
          ref="form"
          :model="form"
          :rules="rules"
          label-position="top"
          class="form-common"
        >
          <el-form-item label="分析人" prop="clarifyAuthor" class="row">
            <el-input
              v-model="form.clarifyAuthor"
              type="input"
              :disabled="app?.user?.userName ? true : false"
              placeholder="请输入完整账号"
            />
          </el-form-item>
          <el-form-item label="分析结果" prop="result" required class="row">
            <template #label>
              <span>
                <span>分析结果</span>
                <el-tooltip>
                  <template #content>
                    <div>
                      1.无风险<br />
                      a.引用的部分比较少,且属通用的最佳表达,不构成片段引用<br />
                      b.保留了片段正确的Copyright和License声明<br />
                      2.有风险：<br />
                      a.变更了片段原本的Copyright和License声明<br />
                      b.片段的License和项目的License不兼容<br />
                      3.非片段引用<br />
                      a.代码片段的溯源不准确,请填写正确的片段出处,出处不限于从下拉框选择,可自由填写<br />
                      b.两份代码完全不同,属工具误报
                    </div>
                  </template>
                  <el-icon class="el-icon-question" style="color: #9199ab">
                    <question-filled />
                  </el-icon>
                </el-tooltip>
              </span>
            </template>
            <el-tooltip class="item" effect="dark" placement="top">
              <template #content>
                <div>
                  有风险：有抄袭，需要整改<br />无风险：虽有相似，但业务评估，没有风险，无需整改<br />非片段引用：非片段引用
                </div>
              </template>
              <el-select v-model="form.result">
                <el-option
                  v-for="item in options"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-tooltip>
          </el-form-item>
          <template v-if="form.result === '非片段引用'">
            <el-form-item label="确认类型" prop="type" class="row">
              <el-select v-model="form.type">
                <el-option label="开源软件" value="开源软件" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
            <el-form-item label="软件名称" prop="softwareName" class="row">
              <el-input
                v-model="form.softwareName"
                placeholder="请输入软件名称"
              />
            </el-form-item>
            <el-form-item label="软件版本" prop="softwareVersion" class="row">
              <el-input
                v-model="form.softwareVersion"
                placeholder="请输入软件版本"
              />
            </el-form-item>
          </template>
          <el-form-item label="分析说明" prop="desc" class="row">
            <editor
              v-model:placeholder="form.desc"
              v-model:type="form.result"
              v-model:target="wangeditorObj"
              :able-edit="false"
              :height="150"
              :menus="editorConfig"
            />
          </el-form-item>
          <el-form-item class="line row"> </el-form-item>
          <el-form-item label="审核人" prop="committers" class="row">
            <el-select v-model="form.committers" filterable>
              <template :key="item.key" v-for="item in committers">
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
          <div v-if="form.tip" class="tip">
            <span class="tip-dsc">注: </span
            ><span v-html="xssFilter(form.tip)" />
          </div>
        </el-form>
        <div class="dialog-btns">
          <el-button type="primary" @click="confirm('form')">确 定</el-button>
          <el-button @click="close">取 消</el-button>
        </div>
      </div>
      <div v-else class="tip-list-content">
        <div class="copy-btn">
          <el-button type="success" @click="copyLink">复制审批链接</el-button>
        </div>
        <div class="sca-table">
          <el-table
            :data="tipListData"
            :max-height="300"
            style="width: 100%"
            class="table-common"
          >
            <template #empty>
              <Empty />
            </template>
            <el-table-column
              prop="label"
              label="文件名"
              show-overflow-tooltip
              width=""
            />
            <el-table-column
              prop="results"
              label="结果"
              show-overflow-tooltip
              width="150px"
            />
          </el-table>
        </div>
        <div class="dialog-btns">
          <el-button type="primary" @click="closeTipDialog">我知道了</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import softWareCompent from '@/api/scaApi/softWareCompent';
import util from '@/utils/UtilCompent';
import systemConfigAPI from '@/api/scaApi/systemConfigAPI';
import editor from '@/views/sca/component/wangEditor';
import Empty from '@/components/Empty.vue';
import { xssFilter } from '@/utils/until.js';
import { useAppStore } from '@/stores/app';
import { selectGetCommitter } from '@/api/api';
import { mapCommitterList } from '#/utils/common.js';

const app = useAppStore();
const riskOptions = [
  {
    label: '有风险',
    value: '有风险',
  },
  {
    label: '无风险',
    value: '无风险',
  },
  {
    label: '未确认',
    value: '未确认',
  },
  {
    label: '误报',
    value: '误报',
  },
  {
    label: '非片段引用',
    value: '非片段引用',
  },
];

export default {
  name: 'Confirm',
  components: {
    editor,
    Empty,
  },
  props: {
    isPersonal: {
      // 是否是PR扫描
      type: Boolean,
      default: false,
    },
    isRepaired: {
      // 是否定制属性显示
      type: Boolean,
      default: false,
    },
    isBatchStatus: {
      // 是否是批量处理
      type: Boolean,
      default: true,
    },
    nodesPath: {
      type: Array,
      default: () => {
        return [];
      },
    },
  },
  data() {
    return {
      app,
      analyseResult: {
        有风险: '有抄袭，需要整改',
        无风险: '业务评估，没有风险，无需修改',
        非片段引用: '非片段引用',
      },
      analyseTips: {
        有风险: `a.变更了片段原本的Copyright和License声明<br>
                  b.片段的License和项目的License不兼容`,
        无风险: `a.引用的部分比较少,且属通用的最佳表达,不构成片段引用<br>
                  b.保留了片段正确的Copyright和License声明`,
        非片段引用: `a.代码片段的溯源不准确,请填写正确的片段出处,出处不限于从下拉框选择,可自由填写<br>
                  b.两份代码完全不同,属工具误报`,
      },
      wangeditorObj: {},
      isShowTipInfor: false, // 是否显示提示信息
      tipListData: [], // 提示信息列表
      form: {
        result: '有风险', // 默认值
        desc: '有抄袭，需要整改',
        clarifyAuthor: '',
        committers: '',
        type: '',
        softwareName: '',
        softwareVersion: '',
        tip: '',
      },
      options: riskOptions,
      rules: {
        result: [
          { required: true, message: '请选择分析结果', trigger: 'change' },
        ],
        clarifyAuthor: [
          { required: true, message: '请输入完整账号', trigger: 'change' },
        ],
        committers: [
          { required: true, message: '请选择审核人', trigger: 'change' },
        ],
        type: [
          { required: true, message: '请选择确认类型', trigger: 'change' },
        ],
        softwareName: [
          { required: true, message: '请输入软件名称', trigger: 'change' },
        ],
        softwareVersion: [
          { required: true, message: '请输入软件版本', trigger: 'change' },
        ],
        desc: [{ validator: this.validateDesc, trigger: 'change' }],
      },
      dialogVisible: true,
      reLoading: false,
      committers: [], // 审核committers人员列表
      copyPath: '',
    };
  },
  computed: {},
  watch: {
    'form.result': {
      handler: function (val) {
        this.form.desc = this.analyseResult[val] || '';
        this.form.tip = this.analyseTips[val] || '';
        Object.assign(this.form, {
          type: '',
          softwareName: '',
          softwareVersion: '',
        });
      },
      immediate: true,
    },
  },
  mounted() {
    this.queryBranchCommiter();
    if (app?.user?.userName) {
      this.form.clarifyAuthor = app?.user?.userName;
    }

    // 判断是否是批量更改数据
    if (this.isBatchStatus) {
      if (
        this.$parent.multipleSelection.length === 1 &&
        this.$parent.multipleSelection[0].clarifyType !== '未确认'
      ) {
        this.form.result = this.$parent.multipleSelection[0].clarifyType;
        this.form.desc = this.$parent.multipleSelection[0].clarifyRemark;
      }
    } else {
      if (
        this.$parent.chooseObj &&
        this.$parent.chooseObj.clarifyType !== '未确认'
      ) {
        this.form.result = this.$parent.chooseObj.clarifyType;
        this.form.desc = this.$parent.chooseObj.clarifyRemark;
      }
    }
  },
  created() {
    this.editorConfig = [
      'bold', // 粗体
      'fontSize', // 字号
      'underline', // 下划线
      'quote', // 引用
      'image', // 插入图片
      'code', // 插入代码
      'undo',
      'redo',
    ];
  },
  methods: {
    xssFilter,
    // 处理参数
    getConfirmParams() {
      const obj = util.isEmptyValue(this.$parent.chooseScand)
        ? this.$parent.chooseGitObject
        : this.$parent.chooseScand;
      return {
        clarifyType: this.form.result,
        clarifyRemark: this.form.desc,
        clarifyAuthor: this.form.clarifyAuthor,
        clarifyConfirmType: this.form.type,
        clarifySoft: this.form.softwareName,
        clarifyEdition: this.form.softwareVersion,
        type: 'version',
        community: obj.community,
        repository: obj.repository,
        repoId: obj.repoId,
      };
    },
    confirm(formName) {
      this.form.desc = this.wangeditorObj.txt.html();
      this.$refs[formName].validate((valid) => {
        if (valid) {
          const params = this.getConfirmParams();
          if (this.isPersonal) {
            params.type = 'person';
          }
          this.reLoading = true;

          // 获取审核人的信息
          for (let i = 0; i < this.committers.length; i++) {
            if (this.committers[i].userId === this.form.committers) {
              params.reviewUserId = this.committers[i].userId;
              params.reviewUserName = this.committers[i].userName;
              params.reviewUserLogin = this.committers[i].userId;
              break;
            }
          }

          // 定制修改的确认结果显示
          if (this.isRepaired) {
            if (!util.isEmptyValue(this.$parent.betaUpdateSelectLists)) {
              params.paths = this.$parent.betaUpdateSelectLists;
            }
            if (this.$parent.chooseGitObject) {
              params.scanId = this.$parent.chooseGitObject.id;
            }
            params.paths = this.nodesPath;
            this.reqairedUpdateByPath(params);
          } else {
            if (this.isBatchStatus) {
              const ids = this.$parent.multipleSelection.map(
                (item) => item._id,
              );
              params.ids = ids;
            } else {
              params.ids = [this.$parent.chooseObj.id];
            }
            this.multipleSelectUpdate(params);
          }
        } else {
          return false;
        }
      });
    },
    // 定制修改的批量更新
    reqairedUpdateByPath(params) {
      this.tipListData = [];
      softWareCompent
        .batchUpdateResultByPath({ data: params })
        .then((res) => {
          this.reLoading = false;
          this.getSystemConfigCallBack();

          // 审核结果显示
          this.adjustTipListData(res.data || {});
          this.$message({
            message: '确认成功',
            type: 'success',
          });
        })
        .catch((e) => {
          this.reLoading = false;
          this.$message({
            type: 'error',
            message: (e && e.message) || '操作失败',
          });
        });
    },
    // 遍历查询更改提交审核
    adjustTipListData(datas) {
      Object.entries(datas).forEach(([key, value]) => {
        const val = {
          label: key,
          results: value,
        };
        this.tipListData.push(val);
      });
      this.isShowTipInfor = true;
    },
    closeTipDialog() {
      this.dialogVisible = false;
      this.isShowTipInfor = false;
      this.$emit('closeBox', true);
    },
    // 更新数据统计结果
    getSystemConfigCallBack() {
      systemConfigAPI
        .queryNotificateStatics({ data: { type: 'confirm' } })
        .then((res) => {
          app.setScaNoticeData(res.data || { applyNum: 0, reviewNum: 0 });
        });
    },
    // 勾选的批量修改的操作
    multipleSelectUpdate(params) {
      softWareCompent
        .confirm({ data: params })
        .then((res) => {
          this.reLoading = false;
          this.$parent.fetchData(true);
          this.getSystemConfigCallBack();

          // 审核结果显示
          this.adjustTipListData(res.data?.scanFile || {});
          this.copyPath = res.data?.copy || '';
        })
        .catch((e) => {
          this.reLoading = false;
          this.$message({
            type: 'error',
            message: (e && e.message) || '操作失败',
          });
        });
    },
    close() {
      this.dialogVisible = false;
      this.isShowTipInfor = false;
      this.$emit('closeBox', false);
    },
    // 判断获取当前社区下代码仓对应的commiter列表
    queryBranchCommiter() {
      // 获取代码仓名称
      this.form.committers = '';
      this.committers = [];
      const obj = util.isEmptyValue(this.$parent.chooseScand)
        ? this.$parent.chooseGitObject
        : this.$parent.chooseScand;
      if (!util.isEmptyValue(obj)) {
        const params = {
          repoId: obj.repoId,
          projectId: app.projectInfo.projectId,
          productId: app.projectInfo.productId,
        };
        selectGetCommitter({
          params: { ...params },
        }).then((res) => {
          this.committers = mapCommitterList(res?.data || []);
        });
      }
    },
    validateDesc(rule, value, callback) {
      if (this.form.result === '无风险') {
        if (value === '') {
          callback(new Error('请输入分析说明'));
        } else {
          callback();
        }
      } else {
        callback();
      }
    },
    async copyLink() {
      await navigator.clipboard.writeText(this.copyPath);
      this.$message.success('已复制');
    },
  },
};
</script>

<style lang="less">
.batch-update-infor {
  .w-e-toolbar .w-e-menu {
    padding: 0 10px;
  }
  w-e-text {
    overflow-y: auto;
  }
  .el-form-item {
    margin-bottom: 15px !important;
  }
  .el-dialog {
    .el-select {
      width: 100%;
    }
  }
  .el-form-item:not(.is-required) {
    > .el-form-item__label:before {
      content: '*';
      color: transparent;
      margin-right: 4px;
    }
  }
}
</style>

<style lang="less" scoped>
.el-select {
  width: 100%;
}
.information-title-content {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  line-height: 32px;
  color: #fa8e5a;
  margin-bottom: 5px;
  background: #fefaee;
  text-align: center;
  border-radius: 4px;
}
.dialog-footer {
  text-align: center;
  padding-bottom: 5px;
  padding-top: 15px;
}
.tip-list-content {
  padding: 0 0 10px;

  .copy-btn {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 10px;
  }
}
.line {
  border-bottom: 1px dashed #ccc;
}
.tip {
  display: flex;
  color: rgba(255, 0, 0, 0.671);
  padding: 0 10px;
  .tip-dsc {
    margin-right: 10px;
  }
}
</style>
