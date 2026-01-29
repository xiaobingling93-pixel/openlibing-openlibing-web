<script setup>
import { computed } from 'vue';

const props = defineProps({
  oldData: {
    type: [Object, Array, String, Number, Boolean],
    default: null,
  },
  newData: {
    type: [Object, Array, String, Number, Boolean],
    default: null,
  },
});

const normalizeJsonValue = (value) => {
  if (value === null || value === undefined) {
    return value;
  }
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return normalizeJsonValue(parsed);
    } catch {
      return value;
    }
  }
  if (Array.isArray(value)) {
    return value.map((item) => normalizeJsonValue(item));
  }
  if (typeof value === 'object') {
    const sortedKeys = Object.keys(value).sort();
    const result = {};
    for (const key of sortedKeys) {
      result[key] = normalizeJsonValue(value[key]);
    }
    return result;
  }
  return value;
};

const formatJson = (value) => {
  if (value === null || value === undefined) {
    return '--';
  }
  const normalized = normalizeJsonValue(value);
  if (typeof normalized === 'string') {
    return normalized;
  }
  return JSON.stringify(normalized, null, 2);
};

const extractKey = (lineText = '') => {
  const match = lineText.match(/^\s*"([^"]+)"\s*:/);
  return match ? match[1] : '';
};

const alignChangedKeys = (oldResult, newResult) => {
  for (let index = 0; index < oldResult.length; index += 1) {
    const oldLine = oldResult[index];
    const newLine = newResult[index];
    if (oldLine?.type === 'remove' && newLine?.type === 'empty') {
      const key = extractKey(oldLine.text);
      if (!key) {
        continue;
      }
      for (let j = index + 1; j < newResult.length; j += 1) {
        if (newResult[j]?.type === 'add' && oldResult[j]?.type === 'empty') {
          const newKey = extractKey(newResult[j].text);
          if (newKey === key) {
            newResult[index] = newResult[j];
            newResult[j] = { text: '\u00A0', type: 'empty' };
            break;
          }
        }
      }
    }
  }
};

const cleanupEmptyLines = (oldResult, newResult) => {
  for (let index = oldResult.length - 1; index >= 0; index -= 1) {
    if (
      oldResult[index]?.type === 'empty' &&
      newResult[index]?.type === 'empty'
    ) {
      oldResult.splice(index, 1);
      newResult.splice(index, 1);
    }
  }
};

const buildDiffLines = (oldText, newText) => {
  const oldLines = (oldText || '').split('\n');
  const newLines = (newText || '').split('\n');
  const oldLen = oldLines.length;
  const newLen = newLines.length;
  const dp = Array.from({ length: oldLen + 1 }, () =>
    Array.from({ length: newLen + 1 }, () => 0),
  );

  for (let i = 1; i <= oldLen; i += 1) {
    for (let j = 1; j <= newLen; j += 1) {
      dp[i][j] =
        oldLines[i - 1] === newLines[j - 1]
          ? dp[i - 1][j - 1] + 1
          : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }

  const oldResult = [];
  const newResult = [];
  let i = oldLen;
  let j = newLen;

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && oldLines[i - 1] === newLines[j - 1]) {
      oldResult.unshift({ text: oldLines[i - 1], type: 'same' });
      newResult.unshift({ text: newLines[j - 1], type: 'same' });
      i -= 1;
      j -= 1;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      oldResult.unshift({ text: '\u00A0', type: 'empty' });
      newResult.unshift({ text: newLines[j - 1], type: 'add' });
      j -= 1;
    } else if (i > 0) {
      oldResult.unshift({ text: oldLines[i - 1], type: 'remove' });
      newResult.unshift({ text: '\u00A0', type: 'empty' });
      i -= 1;
    }
  }

  alignChangedKeys(oldResult, newResult);
  cleanupEmptyLines(oldResult, newResult);
  return { oldResult, newResult };
};

const compareRows = computed(() => {
  const oldText = formatJson(props.oldData);
  const newText = formatJson(props.newData);
  const diff = buildDiffLines(oldText, newText);
  return [
    {
      oldLines: diff.oldResult,
      newLines: diff.newResult,
    },
  ];
});
</script>

<template>
  <div v-for="(row, index) in compareRows" :key="`diff-${index}`">
    <div class="diff-wrapper">
      <div class="row title">
        <div>操作前数据</div>
        <div>操作后数据</div>
      </div>
      <div class="row content">
        <div class="scroll-content">
          <div class="json-col">
            <div class="json-content">
              <div
                v-for="(line, lineIndex) in row.oldLines"
                :key="`old-${lineIndex}`"
                class="diff-line"
                :class="`is-${line.type}`"
              >
                <span class="line-text">{{ line.text }}</span>
              </div>
            </div>
          </div>
          <div class="json-col">
            <div class="json-content">
              <div
                v-for="(line, lineIndex) in row.newLines"
                :key="`new-${lineIndex}`"
                class="diff-line"
                :class="`is-${line.type}`"
              >
                <span class="line-text">{{ line.text }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.diff-wrapper {
  .row {
    display: flex;
    &.title {
      height: 48px;
      line-height: 48px;
      div {
        width: 50%;
        text-align: center;
        color: #fff;
        background-color: #b6bcd3;
        border-right: 1px solid #e2e3e8;
      }
      div:last-child {
        border-right: none;
      }
    }
    &.content {
      border: 1px solid #cfd5e3;
      border-radius: 0 0 4px 4px;
      position: relative;
      overflow: hidden;
    }
  }
}

.scroll-content {
  display: flex;
  max-height: 420px;
  overflow: auto;
  scrollbar-gutter: stable;
}

.row.content::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  width: 1px;
  background: #cfd5e3;
  pointer-events: none;
  transform: translateX(-0.5px);
}

.json-col {
  width: 50%;
  padding: 10px;
}

.json-content {
  margin: 0;
  min-height: 220px;
  white-space: pre-wrap;
  word-break: break-word;
  font-family:
    ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono',
    'Courier New', monospace;
  line-height: 1.6;
  color: #4a4a4a;
}

.diff-line {
  padding: 2px 6px;
  border-radius: 2px;
}

.diff-line.is-add {
  background: #e8f7ee;
  color: #137333;
}

.diff-line.is-remove {
  background: #fdeaea;
  color: #c5221f;
}

.diff-line.is-empty {
  background: transparent;
  color: transparent;
}

.line-text {
  display: block;
  white-space: pre-wrap;
}
</style>
