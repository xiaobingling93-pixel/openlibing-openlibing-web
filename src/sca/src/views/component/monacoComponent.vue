<template>
  <div class="diff-file-content">
    <el-row v-show="activeName === 'openSourceCompliance'" class="layout-content">
      <el-col :span="12" class="layout-row">
        <span class="layout-row-label">本地文件：{{ localLine }}行</span>
        <span class="layout-operate"
          ><el-button size="mini" @click="nextDiffStep('local')"
            ><i class="el-icon-bottom" />下一段</el-button
          ></span
        >
        <span class="layout-operate"
          ><el-button size="mini" @click="getValue('local')">
            <i class="el-icon-document-copy" />复制</el-button
          ></span
        >
      </el-col>
      <el-col :span="12" class="layout-row">
        <span class="layout-row-label">开源文件：{{ openSourceLine }}行</span>
        <span v-if="!hideFullBtn" class="layout-operate"
          ><el-button size="mini" @click="showFull"
            ><i class="el-icon-full-screen" />全屏</el-button
          ></span
        >
        <span class="layout-operate"
          ><el-button size="mini" @click="nextDiffStep('openSource')">
            <i class="el-icon-bottom" />下一段</el-button
          ></span
        >
        <span class="layout-operate"
          ><el-button size="mini" @click="getValue('openSource')">
            <i class="el-icon-document-copy" />复制</el-button
          ></span
        >
      </el-col>
    </el-row>
    <el-row>
      <el-col :span="activeName === 'openSourceCompliance' ? 12 : 24">
        <div
          ref="mylocalContainer"
          class="my-monaco-component"
          :style="'height: ' + height + 'px'"
        />
      </el-col>
      <el-col v-show="activeName === 'openSourceCompliance'" :span="12">
        <div
          ref="myopenSourceContainer"
          class="my-monaco-component"
          :style="'height: ' + height + 'px'"
        />
      </el-col>
    </el-row>
    <el-dialog
      v-model:visible="dialogVisible"
      width="100%"
      :fullscreen="true"
      :modal="false"
      :destroy-on-close="true"
    >
      <monacoComponent
        :hideFullBtn="true"
        :language="language"
        :height="height + 30"
        :row="row"
        :old-value="oldValue"
        :value="value"
        :active-name="activeName"
      />
    </el-dialog>
  </div>
</template>
<script>
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api'
import util from '@/sca/src/utils/UtilCompent'
import monacoComponent from '@/sca/src/views/component/monacoComponent'
import { defineComponent, defineAsyncComponent } from 'vue';

export default defineComponent({
  name: 'monacoComponent',
  components: {
    monacoComponent: defineAsyncComponent(() => monacoComponent)
  },
  props: {
    language: {
      type: String,
      default: 'json'
    },
    oldValue: {
      type: String,
      default: ''
    },
    value: {
      type: String,
      default: ''
    },
    height: {
      type: Number,
      default: 700
    },
    row: {
      type: Object,
      default: () => {
        return {}
      }
    },
    activeName: {
      type: String,
      default: 'openSourceCompliance',
      require: true
    },
    hideFullBtn: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      reloading: true,
      monacoLoacl: '',
      monacoOpenSource: '',
      localNextIndex: 0, // 本地显示下一片段的下标
      openSourceNextIndex: 0, // 开源显示下一片段的下标
      localLineArrays: [], // 本地的代码片段集合
      openSourceLineArrays: [], // 开源的片段集合
      localLine: 0, // 本地代码仓的总行数
      openSourceLine: 0, // 开源的代码仓总行数
      dialogVisible: false
    }
  },
  watch: {},
  mounted() {
    this.init()
  },
  methods: {
    init() {
      this.localCodeAnalyse()
      this.openSourceCodeAnalyse()
    },
    localCodeAnalyse() {
      // 本地
      this.monacoLoacl = monaco.editor.create(this.$refs['mylocalContainer'], {
        value: this.oldValue,
        language: this.language,
        scrollBeyondLastLine: true
      })
      this.localLine = this.monacoLoacl.getModel().getLineCount()

      // 去除显示小地图
      this.monacoLoacl.updateOptions({
        minimap: {
          enabled: false
        }
      })

      // 查看本地的代码行不同
      if (!util.isEmptyValue(this.row.lines)) {
        this.adjustCodeLines('localLineArrays', this.row.lines)
      }

      // 初始值高亮
      if (!util.isEmptyValue(this.localLineArrays)) {
        this.adjustHeightLine('local', this.localNextIndex)
        this.localLineArrays.forEach(postion => {
          this.monacoLoacl.deltaDecorations(
            [],
            [
              {
                range: new monaco.Range(Number(postion.stepLine), 1, Number(postion.endLine), 1),
                options: {
                  isWholeLine: true,
                  className: 'markLines',
                  glyphMarginClassName: 'markLines'
                }
              }
            ]
          )
        })
      }
    },
    openSourceCodeAnalyse() {
      // 开源
      this.monacoOpenSource = monaco.editor.create(this.$refs['myopenSourceContainer'], {
        value: this.value,
        language: this.language
      })
      this.openSourceLine = this.monacoOpenSource.getModel().getLineCount()

      // 去除显示小地图
      this.monacoOpenSource.updateOptions({
        minimap: {
          enabled: false
        }
      })

      // 查看开源的代码行不同
      if (!util.isEmptyValue(this.row.ossLines)) {
        this.adjustCodeLines('openSourceLineArrays', this.row.ossLines)
      }

      // 初始值高亮
      if (!util.isEmptyValue(this.openSourceLineArrays)) {
        this.adjustHeightLine('openSource')
        this.openSourceLineArrays.forEach(postion => {
          this.monacoOpenSource.deltaDecorations(
            [],
            [
              {
                range: new monaco.Range(Number(postion.stepLine), 1, Number(postion.endLine), 1),
                options: {
                  isWholeLine: true,
                  className: 'markLines',
                  glyphMarginClassName: 'markLines'
                }
              }
            ]
          )
        })
      }
    },

    // 查看对应的高亮显示片段
    adjustHeightLine(key) {
      switch (key) {
        case 'local': // 本地
          {
            this.localNextIndex =
              this.localLineArrays.length > this.localNextIndex ? this.localNextIndex : 0
            const postion = this.localLineArrays[this.localNextIndex]
            this.localNextIndex++
            this.monacoLoacl.revealLineNearTop(Number(postion.stepLine))
          }
          break
        case 'openSource': // 开源
          {
            this.openSourceNextIndex =
              this.openSourceLineArrays.length > this.openSourceNextIndex
                ? this.openSourceNextIndex
                : 0
            const postion = this.openSourceLineArrays[this.openSourceNextIndex]
            this.openSourceNextIndex++
            this.monacoOpenSource.revealLineNearTop(Number(postion.stepLine))
          }
          break
        default:
          break
      }
    },

    // 处理适配代码行数
    adjustCodeLines(type, codeLines) {
      // 如果有多个代码片段拆分
      const strings = codeLines
      const lines = []
      if (strings.indexOf(',') > -1) {
        const arrs = strings.split(',')
        arrs.forEach(it => {
          const obj = {
            stepLine: 0,
            endLine: 0
          }

          // 校验格式是否正确
          if (it.indexOf('-') > -1) {
            obj.stepLine = Number(it.split('-')[0])
            obj.endLine = Number(it.split('-')[1])
            lines.push(obj)
          }
        })
      } else if (strings !== 'all') {
        const obj = {
          stepLine: 0,
          endLine: 0
        }

        // 校验格式是否正确
        if (strings.indexOf('-') > -1) {
          obj.stepLine = Number(strings.split('-')[0])
          obj.endLine = Number(strings.split('-')[1])
          lines.push(obj)
        }
      } else if (strings === 'all') {
        // 显示全部
        const obj = {
          stepLine: 0,
          endLine: this.localLine
        }
        lines.push(obj)
      }
      this[type] = util.clone(lines)
    },
    nextDiffStep(type) {
      this.adjustHeightLine(type)
    },

    // 复制code
    getValue(type) {
      const values =
        type === 'local' ? this.monacoLoacl.getValue() : this.monacoOpenSource.getValue()
      if (!util.isEmptyValue(values)) {
        const input = document.createElement('input')
        document.body.appendChild(input)
        input.setAttribute('value', values)
        input.select()
        if (document.execCommand('copy')) {
          document.execCommand('copy')
        }
        document.body.removeChild(input)
      }
    },
    showFull() {
      this.dialogVisible = true
    }
  }
});
</script>
<style lang="scss">
.markLines {
  background: #eef07d;
}
</style>
<style lang="scss" scoped>
.diff-file-content {
  .my-monaco-component {
    width: 100%;
    height: 100%;
    min-height: 500px;
    // overflow: auto;
  }
  .layout-content {
    background-color: #eceef4;
    padding: 0px 10px;
    height: 50px;
    display: flex;
    align-items: center;
    .layout-row {
      text-align: left;
      color: #333;
      .layout-row-label {
        vertical-align: sub;
        display: inline-block;
        font-size: 14px;
      }
      .layout-operate {
        float: right;
        padding-right: 10px;
      }
    }
  }
}
</style>
