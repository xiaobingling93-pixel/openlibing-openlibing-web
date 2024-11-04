<template>
  <div>
    <el-dialog
      v-loading="reLoading"
      :title="isShowTipInfor ? '确认结果' : '批量分析'"
      v-model:visible="dialogVisible"
      width="600px"
      min-width="800px"
      class="batch-update-infor"
      @close="close"
    >
      <div v-if="!isShowTipInfor">
        <div v-show="isRepaired" class="information-title-content">
          <i class="el-icon-info" />
          此次提交只针对左边目录树上选中的文件以及文件夹
        </div>
        <el-form ref="form" :model="form" :rules="rules" label-width="100px" label-position="left">
          <el-form-item label="分析人" prop="clarifyAuthor">
            <el-input
              v-model="form.clarifyAuthor"
              type="input"
              :disabled="userInfo && userInfo.userName ? true : false"
              placeholder="请输入完整账号"
            />
          </el-form-item>
          <el-form-item label="分析结果" prop="result" required>
            <template v-slot:label>
<span >
              <span>分析结果</span>
              <el-tooltip>
                <template v-slot:content>
<div >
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
                <i class="el-icon-question" style="color: #9199ab" />
              </el-tooltip>
            </span>
</template>
            <el-tooltip class="item" effect="dark" content="Top Left 提示文字" placement="top">
              <template v-slot:content>
<div >
                有风险：有抄袭，需要整改<br />无风险：虽有相似，但业务评估，没有风险，无需整改<br />非片段引用：非片段引用
              </div>
</template>
              <el-select v-model="form.result" size="medium">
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
            <el-form-item label="确认类型" prop="type">
              <el-select v-model="form.type" size="medium">
                <el-option label="开源软件" value="开源软件" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
            <el-form-item label="软件名称" prop="softwareName">
              <!-- <el-select v-model="form.softwareName" size="medium">
                <el-option label="开源软件" value="开源软件" />
                <el-option label="其他" value="其他" />
              </el-select> -->
              <el-autocomplete
                v-model="form.softwareName"
                style="width: 100%"
                :fetch-suggestions="querySearch"
                placeholder="请输入软件名称"
                size="medium"
                @select="handleSelect"
              />
            </el-form-item>
            <el-form-item label="软件版本" prop="softwareVersion">
              <el-input v-model="form.softwareVersion" placeholder="请输入软件版本" size="medium" />
            </el-form-item>
          </template>
          <el-form-item label="分析说明" prop="desc">
            <editor
              v-model:type="form.result"
              v-model:target="wangeditorObj"
              :able-edit="false"
              :height="150"
              v-model:value="form.desc"
              :menus="editorConfig"
            />
          </el-form-item>
          <el-form-item class="line">
            <i />
          </el-form-item>
          <el-form-item
            v-if="!(isRepaired && !examineConfirmPathStatus)"
            label="审核人"
            prop="committers"
          >
            <el-select v-model="form.committers" filterable size="medium">
              <el-option
                v-for="it1 in committers"
                :key="it1.login"
                :label="it1.userName"
                :value="it1.login"
              />
            </el-select>
          </el-form-item>
          <div v-if="form.tip" class="tip">
            <span class="tip-dsc">注: </span><span v-html="xssFilter(form.tip)" />
          </div>
        </el-form>
        <div class="dialog-footer">
          <el-button size="mideum" type="primary" @click="confirm('form')">确 定</el-button>

          <el-button size="mideum" @click="close">取 消</el-button>
        </div>
      </div>
      <div v-show="isShowTipInfor" class="tip-list-content">
        <div class="sca-table">
          <el-table
            :header-cell-style="{
              background: '#eff3f8',
              height: '48px'
            }"
            :row-style="{
              height: '48px',
              borderColor: '#DFE1E6'
            }"
            height="auto"
            :data="tipListData"
            :max-height="300"
            style="width: 100%"
          >
            <template v-slot:empty>
              <Empty />
            </template>
            <el-table-column prop="label" label="文件名" show-overflow-tooltip width="" />
            <el-table-column prop="results" label="结果" show-overflow-tooltip width="150px" />
          </el-table>
        </div>
        <!--暂时不显示分页效果-->
        <!-- <div class="infor-page" v-show="pagesConfig.total > 10">
          <el-pagination
            :current-page.sync="pagesConfig.pageNo"
            :page-size="pagesConfig.pageSize"
            layout="total, prev, pager, next"
            :total="pagesConfig.total"
            @current-change="handleCurrentChange"
          />
        </div> -->
        <div class="dialog-footer">
          <el-button type="primary" size="mideum" @click="closeTipDialog()">我知道了</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import softWareCompent from '@/sca/src/api/softWareCompent'
import util from '@/sca/src/utils/UtilCompent'
import { mapGetters } from 'pinia'
import systemConfigAPI from '@/sca/src/api/systemConfigAPI'
import editor from '@/sca/src/components/wangEditor'
import Empty from '@/sca/src/components/Empty.vue'
const rules = {
  result: [{ required: true, message: '请选择分析结果', trigger: 'change' }],
  clarifyAuthor: [{ required: true, message: '请输入完整账号', trigger: 'change' }],
  committers: [{ required: true, message: '请选择审核人', trigger: 'change' }],
  type: [{ required: true, message: '请选择确认类型', trigger: 'change' }],
  softwareName: [{ required: true, message: '请输入软件名称', trigger: 'change' }],
  softwareVersion: [{ required: true, message: '请输入软件版本', trigger: 'change' }]
}
const riskOptions = [
  {
    label: '有风险',
    value: '有风险'
  },
  {
    label: '无风险',
    value: '无风险'
  },
  {
    label: '未确认',
    value: '未确认'
  },
  {
    label: '非片段引用',
    value: '非片段引用'
  }
]
export default {
  name: 'Confirm',
  components: {
    editor,
    Empty
  },
  props: {
    isPersonal: {
      // 是否是PR扫描
      type: Boolean,
      default: false
    },
    isRepaired: {
      // 是否定制属性显示
      type: Boolean,
      default: false
    },
    isBatchStatus: {
      // 是否是批量处理
      type: Boolean,
      default: true
    },
    nodesPath: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  data() {
    return {
      analyseTips: {
        有风险: `a.变更了片段原本的Copyright和License声明<br>
                  b.片段的License和项目的License不兼容`,
        无风险: `a.引用的部分比较少,且属通用的最佳表达,不构成片段引用<br>
                  b.保留了片段正确的Copyright和License声明`,
        非片段引用: `a.代码片段的溯源不准确,请填写正确的片段出处,出处不限于从下拉框选择,可自由填写<br>
                  b.两份代码完全不同,属工具误报`
      },
      wangeditorObj: {},
      isShowTipInfor: false, // 是否显示提示信息
      tipListData: [], // 提示信息列表
      pagesConfig: {
        pageNo: 1,
        pageSize: 10,
        total: 110
      },
      form: {
        result: '有风险', // 默认值
        desc: '有抄袭，需要整改',
        clarifyAuthor: '',
        committers: '',
        type: '',
        softwareName: '',
        softwareVersion: '',
        tip: ''
      },
      options: riskOptions,
      rules,
      dialogVisible: true,
      reLoading: false,
      committers: [], // 审核committers人员列表
        userInfo: {},

    }
  },
  computed: {
  },
  watch: {
    'form.result': {
      handler: function (val) {
        this.form.desc = this.globalConstant.analyseResult[val] || ''
        this.form.tip = this.analyseTips[val] || ''
        Object.assign(this.form, {
          type: '',
          softwareName: '',
          softwareVersion: ''
        })
      },
      immediate: true
    }
  },
  mounted() {
    this.queryBranchCommiter()
    if (this.userInfo && this.userInfo.userName) {
      this.form.clarifyAuthor = this.userInfo.userName
    }

    // 判断是否是批量更改数据
    if (this.isBatchStatus) {
      if (
        this.$parent.multipleSelection.length === 1 &&
        this.$parent.multipleSelection[0].clarifyType !== '未确认'
      ) {
        this.form.result = this.$parent.multipleSelection[0].clarifyType
        this.form.desc = this.$parent.multipleSelection[0].clarifyRemark
      }
    } else {
      if (this.$parent.chooseObj && this.$parent.chooseObj.clarifyType !== '未确认') {
        this.form.result = this.$parent.chooseObj.clarifyType
        this.form.desc = this.$parent.chooseObj.clarifyRemark
      }
    }
  },
  created() {
    this.editorConfig = [
      'bold', // 粗体
      'fontSize', // 字号
      // 'fontName', // 字体
      // 'italic', // 斜体
      'underline', // 下划线
      // 'strikeThrough', // 删除线
      // 'foreColor', // 文字颜色
      // 'link', // 插入链接
      // 'justify', // 对齐方式
      'quote', // 引用
      'image', // 插入图片
      'code', // 插入代码
      'undo',
      'redo'
    ]
  },
  methods: {
    querySearch(queryString, cb) {
      if (queryString.trim()) {
        softWareCompent
          .querySearch({ softName: queryString.trim() })
          .then(res => {
            this.form.softwareList = res.data
            cb(
              (res.data || []).map(item => {
                return {
                  label: item.component + ' ' + item.version,
                  value: item.component + ' ' + item.version,
                  version: item.version,
                  name: item.component
                }
              })
            )
          })
          .catch(() => {
            cb([])
          })
      } else {
        cb([])
      }
    },
    handleSelect(item) {
      this.form.softwareName = item.name
      this.form.softwareVersion = item.version
    },
    getConfirmParams() {
      const obj = util.isEmptyValue(this.$parent.chooseScand)
        ? this.$parent.chooseGitObject
        : this.$parent.chooseScand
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
        reposId: obj.reposId
      }
    },
    confirm(formName) {
      this.form.desc = this.wangeditorObj.txt.html()
      this.$refs[formName].validate(valid => {
        if (valid) {
          const params = this.getConfirmParams()
          if (this.isPersonal) {
            params.type = 'person'
          }
          this.reLoading = true

          // 获取审核人的信息
          for (let i = 0; i < this.committers.length; i++) {
            if (this.committers[i].login === this.form.committers) {
              params.reviewUserId = this.committers[i].userId
              params.reviewUserName = this.committers[i].userName
              params.reviewUserLogin = this.committers[i].login
              break
            }
          }

          // 定制修改的确认结果显示
          if (this.isRepaired) {
            if (!util.isEmptyValue(this.$parent.betaUpdateSelectLists)) {
              params.paths = this.$parent.betaUpdateSelectLists
            }
            if (this.$parent.chooseGitObject) {
              params.scanId = this.$parent.chooseGitObject.id
            }
            this.reqairedUpdateByPath(params)
          } else {
            if (this.isBatchStatus) {
              const ids = this.$parent.multipleSelection.map(item => item._id)
              params.ids = ids
            } else {
              params.ids = [this.$parent.chooseObj.id]
            }
            this.multipleSelectUpdate(params)
          }
        } else {
          return false
        }
      })
    },

    // 定制修改的批量更新
    reqairedUpdateByPath(params) {
      this.tipListData = []
      softWareCompent
        .batchUpdateResultByPath(params, this.examineConfirmPathStatus, this.nodesPath)
        .then(res => {
          this.reLoading = false
          if (this.examineConfirmPathStatus) {
            this.getSystemConfigCallBack()

            // 审核结果显示
            this.adjustTipListData(res.data || {})
          } else {
            this.closeTipDialog()
          }
          this.$message({
            message: '确认成功',
            type: 'success'
          })
        })
        .catch(e => {
          this.reLoading = false
          this.$message({
            type: 'error',
            message: (e && e.message) || '操作失败'
          })
        })
    },

    // 遍历查询更改提交审核
    adjustTipListData(datas) {
      Object.entries(datas).forEach(([key, value]) => {
        const val = {
          label: key,
          results: value
        }
        this.tipListData.push(val)
      })
      this.isShowTipInfor = true
    },
    closeTipDialog() {
      this.dialogVisible = false
      this.isShowTipInfor = false
      this.$emit('closeBox', true)
    },

    // 更新数据统计结果
    getSystemConfigCallBack() {
      systemConfigAPI.queryNotificateStatics({ type: 'confirm' }).then(res => {
        this.$store.dispatch('user/setExamineStatistics', res.data)
      })
    },

    // 勾选的批量修改的操作
    multipleSelectUpdate(params) {
      softWareCompent
        .confirm(params)
        .then(res => {
          this.reLoading = false
          this.$parent.fetchData(true)
          this.getSystemConfigCallBack()

          // 审核结果显示
          this.adjustTipListData(res.data || {})
        })
        .catch(e => {
          this.reLoading = false
          this.$message({
            type: 'error',
            message: (e && e.message) || '操作失败'
          })
        })
    },
    close() {
      this.dialogVisible = false
      this.isShowTipInfor = false
      this.$emit('closeBox', false)
    },

    // 判断获取当前社区下代码仓对应的commiter列表
    queryBranchCommiter() {
      // 获取代码仓名称
      this.form.committers = ''
      this.committers = []
      const obj = util.isEmptyValue(this.$parent.chooseScand)
        ? this.$parent.chooseGitObject
        : this.$parent.chooseScand
      if (!util.isEmptyValue(obj)) {
        const params = {
          community: obj.community,
          repository: obj.repository
        }
        softWareCompent.queryCommiterList(params).then(res => {
          const datas = (res && res.data) || []
          this.committers = datas
        })
      }
    }
  }
}
</script>
<style lang="scss">
.batch-update-infor {
  .w-e-toolbar .w-e-menu {
    padding: 0 10px;
  }
  w-e-text {
    overflow-y: auto;
  }
  // .el-dialog__header {
  //   border-bottom: 1px solid #ccc;
  // }
  // .el-input__inner {
  //   height: 32px;
  // }
  // .el-dialog__body {
  //   padding: 10px 20px 0 20px;
  // }
  // .el-dialog__footer {
  //   text-align: center;
  // }
  .el-form-item {
    margin-bottom: 15px !important;
  }
  .el-dialog {
    border-radius: 8px;
    .el-dialog__header {
      border-bottom: 2px solid #f1f1f1;
      padding: 16px !important;
      .el-dialog__title {
        font-size: 18px;
        font-weight: bold;
      }
    }
    .el-dialog__body {
      padding: 16px 24px 24px;
      max-height: 70vh;
      overflow: auto;
      .dialog-footer {
        text-align: center;
        margin-top: 20px;
      }
    }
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
<style lang="scss" scoped>
.el-select {
  // width: 380px;
  width: 100%;
}
.information-title-content {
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
  padding: 10px 0;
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
