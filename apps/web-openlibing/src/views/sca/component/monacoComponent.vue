<template>
  <div class="diff-file-content">
    <!-- 顶部工具栏 -->
    <el-row v-if="activeName === 'openSourceCompliance'" class="layout-content">
      <el-col :span="12" class="layout-row">
        <span class="layout-row-label">本地文件：{{ localLine }}行</span>
        <span class="layout-operate">
          <el-button @click="nextDiffStep('local')">
            <el-icon><Bottom /></el-icon>下一段
          </el-button>
        </span>
        <span class="layout-operate">
          <el-button @click="copyCode('local')">
            <el-icon><DocumentCopy /></el-icon>复制
          </el-button>
        </span>
      </el-col>

      <el-col :span="12" class="layout-row">
        <span class="layout-row-label">开源文件：{{ openSourceLine }}行</span>
        <span class="layout-operate">
          <el-button @click="nextDiffStep('openSource')">
            <el-icon><Bottom /></el-icon>下一段
          </el-button>
        </span>
        <span class="layout-operate">
          <el-button @click="copyCode('openSource')">
            <el-icon><DocumentCopy /></el-icon>复制
          </el-button>
        </span>
      </el-col>
    </el-row>

    <!-- 编辑器区域 -->
    <el-row>
      <el-col :span="activeName === 'openSourceCompliance' ? 12 : 24">
        <div ref="localEl" class="cm-container" :style="`height:${height}px`" />
      </el-col>

      <el-col v-if="activeName === 'openSourceCompliance'" :span="12">
        <div
          ref="openSourceEl"
          class="cm-container"
          :style="`height:${height}px`"
        />
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
/* ========== 依赖 ========== */
import { nextTick, onMounted, ref, watch } from 'vue';
import { basicSetup, EditorView } from 'codemirror';
import { EditorState, RangeSetBuilder, StateEffect } from '@codemirror/state';
import { javascript } from '@codemirror/lang-javascript';
import { json } from '@codemirror/lang-json';
import { java } from '@codemirror/lang-java';
import { python } from '@codemirror/lang-python';
import { cpp } from '@codemirror/lang-cpp';
import { sql } from '@codemirror/lang-sql';
import { markdown } from '@codemirror/lang-markdown';
import { xml } from '@codemirror/lang-xml';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import {
  Decoration,
  highlightActiveLineGutter,
  ViewPlugin,
} from '@codemirror/view';
import { lintGutter } from '@codemirror/lint';
import util from '@/utils/UtilCompent';
import { Bottom, DocumentCopy } from '@element-plus/icons-vue';

/* ========== props / emits ========== */
const props = defineProps({
  language: { type: String, default: 'json' },
  oldValue: { type: String, default: '' },
  value: { type: String, default: '' },
  height: { type: Number, default: 700 },
  row: { type: Object, default: () => ({}) },
  activeName: { type: String, default: 'openSourceCompliance' },
  hideFullBtn: { type: Boolean, default: false },
});

/* ========== 响应式数据 ========== */
const localEl = ref(null);
const openSourceEl = ref(null);
let localView = null;
let openSourceView = null;

const localLine = ref(0);
const openSourceLine = ref(0);

const localNextIndex = ref(0);
const openSourceNextIndex = ref(0);

const localLineArrays = ref([]);
const openSourceLineArrays = ref([]);

/* ========== 语言映射 ========== */
const langMap = {
  javascript,
  js: javascript,
  json,
  java,
  python,
  cpp,
  sql,
  markdown,
  xml,
  html,
  css,
};

const baseExtensions = [
  basicSetup,
  highlightActiveLineGutter(),
  lintGutter(),
  EditorView.editable.of(false),
  (langMap[props.language] || json)(),
];

/* ========== 创建编辑器 ========== */
function createEditor(el, doc) {
  const state = EditorState.create({
    doc,
    extensions: [...baseExtensions],
  });
  return new EditorView({ state, parent: el });
}

/* ========== 初始化 ========== */
onMounted(() => {
  nextTick(() => {
    init();
  });
});

function init() {
  /* ---- 本地 ---- */
  localView = createEditor(localEl.value, props.oldValue);
  localLine.value = localView.state.doc.lines;
  if (!util.isEmptyValue(props.row.lines)) {
    localLineArrays.value = parseRanges(props.row.lines, localLine.value);
    decorateDiff(localView, localLineArrays.value);
    jumpToNext('local');
  }

  /* ---- 开源 ---- */
  if (props.activeName === 'openSourceCompliance') {
    openSourceView = createEditor(openSourceEl.value, props.value);
    openSourceLine.value = openSourceView.state.doc.lines;
    if (!util.isEmptyValue(props.row.ossLines)) {
      openSourceLineArrays.value = parseRanges(
        props.row.ossLines,
        openSourceLine.value,
      );
      decorateDiff(openSourceView, openSourceLineArrays.value);
      jumpToNext('openSource');
    }
  }
}

/* ========== 差异范围解析 ========== */
function parseRanges(str, total) {
  const res = [];
  if (str === 'all') {
    res.push({ stepLine: 1, endLine: total });
  } else {
    let segs = str.includes(',') ? str.split(',') : [str];
    segs = new Set(
      segs
        .filter((seg) => !!seg)
        .map((s) => s.split('-').map(Number))
        .sort((a, b) => a[0] - b[0] || a[1] - b[1])
        .map(([s, e]) => `${s}-${e}`),
    );
    segs.forEach((s) => {
      if (s.includes('-')) {
        const [a, b] = s.split('-').map(Number);
        res.push({ stepLine: a, endLine: b });
      }
    });
  }
  return res;
}

/* ========== 高亮差异行 ========== */
const markMark = Decoration.line({ attributes: { class: 'markLines' } });

function decorateDiff(view, ranges) {
  if (!ranges.length) return;

  const doc = view.state.doc;
  // 构造 Decoration.Set
  const builder = new RangeSetBuilder();
  ranges.forEach(({ stepLine, endLine }) => {
    endLine = endLine > doc.lines ? doc.lines : endLine;
    for (let i = stepLine; i <= endLine; i++) {
      const line = doc.line(i);
      builder.add(line.from, line.from, markMark);
    }
  });
  const set = builder.finish();

  // 通过 facet 把装饰器挂到编辑器
  const plugin = ViewPlugin.fromClass(
    class {
      constructor(view) {
        this.decorations = set;
      }
    },
    { decorations: (v) => v.decorations },
  );

  // 重新配置 state
  view.dispatch({
    effects: StateEffect.reconfigure.of([
      ...baseExtensions, // 保留原有扩展
      plugin,
    ]),
  });
}

/* ========== 下一段跳转 ========== */
function nextDiffStep(type) {
  jumpToNext(type);
}

function jumpToNext(type) {
  const isLocal = type === 'local';
  const view = isLocal ? localView : openSourceView;
  const arr = isLocal ? localLineArrays.value : openSourceLineArrays.value;
  const idxRef = isLocal ? localNextIndex : openSourceNextIndex;

  if (!arr.length) return;
  const idx = idxRef.value >= arr.length ? 0 : idxRef.value;
  idxRef.value = idx + 1;
  const line = arr[idx].stepLine;
  view.dispatch({
    effects: EditorView.scrollIntoView(view.state.doc.line(line).from, {
      y: 'start',
    }),
  });
}

/* ========== 复制 ========== */
function copyCode(type) {
  const view = type === 'local' ? localView : openSourceView;
  const text = view.state.doc.toString();
  if (!text) return;
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
}

/* ========== 主题重载（可选） ========== */
watch(
  () => props.language,
  () => {
    // 语言改变后重新创建
    if (localView) {
      localView.destroy();
      openSourceView?.destroy();
      init();
    }
  },
);
</script>

<style lang="scss" scoped>
.diff-file-content {
  .cm-container {
    width: 100%;
    min-height: 500px;
    overflow: auto;
    border: 1px solid #dcdfe6;
  }
  .layout-content {
    background: #eceef4;
    padding: 0 10px;
    height: 50px;
    display: flex;
    align-items: center;
    .layout-row {
      color: #333;
      .layout-row-label {
        font-size: 14px;
        vertical-align: sub;
      }
      .layout-operate {
        float: right;
        padding-right: 10px;
      }
    }
  }
}

/* 差异行高亮 */
:global(.markLines) {
  background: #eef07d !important;
}
</style>
