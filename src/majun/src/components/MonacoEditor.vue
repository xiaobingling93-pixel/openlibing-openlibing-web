<template>
  <div>
    <div class="monaco-header">
      <span
        >{{ type | formatStatus({ local: '本地文件', open: '开源文件' }) }}:{{
          lineCount
        }}行</span
      >
      <el-button size="mini" @click="jump" type="text">下一段</el-button>
    </div>
    <div class="ed">
      <div v-if="loading" :style="{ height: height, width: '480px' }"></div>
      <div
        v-else-if="code.result"
        ref="container"
        class="monaco-editor"
        :style="{ height: height, width: '480px' }"
      ></div>
      <div v-else class="empty" :style="{ height: height, width: '480px' }">
        <img src="@/majun/src/assets/images/暂无相关内容.png" alt="" />
        <p>暂无相关内容</p>
      </div>
    </div>
  </div>
</template>
<script>
// import * as monaco from 'monaco-editor';
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api'
import 'monaco-editor/esm/vs/basic-languages/javascript/javascript.contribution'
import { getOpenCode, getLocalCode } from '../api/home'
export default {
  name: 'AcMonaco',
  props: {
    opts: {
      type: Object,
      default () {
        return {}
      }
    },
    row: {
      type: Object
    },
    type: {
      type: String
    },
    getCodeCheckDetail: {
      type: Object
    },
    filePath: {
      type: String
    }
  },
  data () {
    return {
      loading: true,
      lineCount: 0,
      currentLine: '',
      LineList: [],
      // 主要配置
      defaultOpts: {
        value: '', // 编辑器的值
        theme: 'vs', // 编辑器主题：vs, hc-black, or vs-dark，更多选择详见官网
        roundedSelection: true, // 右侧不显示编辑器预览框
        autoIndent: true // 自动缩进
      },
      // 编辑器对象
      monacoEditor: {},
      monacoEditorRight: {},
      code: {}
    }
  },
  watch: {
    row: {
      handler () {
        this.init()
      },
      deep: true
    }
  },
  mounted () {
    this.init()
  },
  computed: {
    height () {
      return window.screen.height - 280 + 'px'
    }
  },
  methods: {
    test () {
      this.monacoEditor.revealLineInCenter(50)
    },
    jump () {
      let index = this.LineList.indexOf(this.currentLine)
      if (index >= 0 && index < this.LineList.length - 1) {
        this.monacoEditor.revealLineInCenter(this.LineList[index + 1] + 10)
        this.currentLine = this.LineList[index + 1]
      } else {
        this.monacoEditor.revealLineInCenter(this.LineList[0] + 10)

        this.currentLine = this.LineList[0]
      }
    },
    async init () {
      // 初始化container的内容，销毁之前生成的编辑器
      // 生成编辑器配置
      let editorOptions = Object.assign(this.defaultOpts, this.opts)
      try {
        if (this.type === 'local') {
          this.code = await getLocalCode(
            {
              taskId: this.$route.params.taskid,
              path: this.filePath
            }
          )
        } else {
          this.code = await getOpenCode(
            this.row.hash,
            this.getCodeCheckDetail.projectName
          )
        }
        this.loading = false
      } catch (error) {
        this.loading = false
      }
      const { code, result, message } = this.code
      if (!result || code !== 200) {
        this.$message.error(message)
        return
      }
      editorOptions.value = result
      this.$nextTick(() => {
        this.$refs.container.innerHTML = ''
        editorOptions.readOnly = true
        editorOptions.language = 'java'
        this.monacoEditor = monaco.editor.create(
          this.$refs.container,
          editorOptions
        )
        // 生成编辑器配置
        this.monacoEditor.updateOptions({ minimap: { enabled: false } })
        // 获取代码行数
        this.lineCount = this.monacoEditor.getModel().getLineCount()
        this.currentLine = ''
        this.LineList = []
        // 高亮特定行
        this.lineHeight()
        this.jump()
      })
    },
    lineHeight () {
      if (this.type === 'local') {
        this.row.hits.forEach(item => {
          this.LineList.push(item.startLine)
          this.monacoEditor.deltaDecorations(
            [],
            [
              {
                range: new monaco.Range(item.startLine, 1, item.endLine, 1),
                options: {
                  isWholeLine: true,
                  className: 'markLines',
                  glyphMarginClassName: 'markLines'
                }
              }
            ]
          )
        })
      } else {
        this.row.hits.forEach(item => {
          this.LineList.push(item.hitStartLine)
          this.monacoEditor.deltaDecorations(
            [],
            [
              {
                range: new monaco.Range(
                  item.hitStartLine,
                  1,
                  item.hitEndLine,
                  1
                ),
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
    }
  }
}
</script>
<style scoped lang="less">
.monaco-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 10px 5px;
  font-size: 14px;
  span {
    font-weight: 400;
  }
}
.ed {
  display: flex;
}
.monaco-editor {
  user-select: none !important;
  * {
    user-select: none !important;
  }
}
.empty {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  img {
    width: 250px;
  }
}
</style>
<style lang="less">
.markLines {
  background: #eef07d;
}
.monaco-editor {
  user-select: none !important;
  * {
    user-select: none !important;
  }
}
</style>
