<script setup>
import {
  getCurrentInstance,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  resolveComponent,
  toRefs,
  watch,
} from 'vue';

import { Close } from '@element-plus/icons-vue';

const props = defineProps({
  targetRef: Object,
  visible: {
    type: Boolean,
    default: false,
  },
  operationItems: {
    type: Array,
    require: true,
    default: () => [],
  },
  selectedCount: {
    type: Number,
    default: 0,
  },
});
const emits = defineEmits(['operate', 'close']);
const { visible, operationItems, selectedCount, targetRef } = toRefs(props);
const position = reactive({
  isDragging: false,
  initialX: 0,
  initialY: 0,
  xOffset: 0,
  yOffset: 0,
  left: 0,
  top: 0,
});
const instance = getCurrentInstance();
const initPosition = () => {
  nextTick(() => {
    const parentRect = targetRef.value?.$el.getBoundingClientRect();
    const { width, height, left, top } = parentRect;
    const { offsetWidth, offsetHeight } = instance.proxy.$el;
    const initialLeft = left + (width - offsetWidth) / 2;
    const initialTop = top + height - offsetHeight - 8;
    position.left = initialLeft;
    position.top = initialTop;
  });
};
const startDrag = (e) => {
  e.preventDefault();
  const { clientX, clientY } = e;
  position.isDragging = true;
  const rect = instance.proxy.$el.getBoundingClientRect();
  const { left, top } = rect;
  position.initialX = clientX - left;
  position.initialY = clientY - top;
  position.xOffset = left;
  position.yOffset = top;
  document.addEventListener('mousemove', dragging);
  document.addEventListener('mouseup', stopDrag);
};
const dragging = (e) => {
  if (position.isDragging) {
    e.preventDefault();
    const { clientX, clientY } = e;
    const parentRect = targetRef.value?.$el.getBoundingClientRect();
    const { left, right, top, bottom } = parentRect;
    const { offsetWidth, offsetHeight } = instance.proxy.$el;
    const limitLeft = right - offsetWidth;
    const limitTop = bottom - offsetHeight;
    position.xOffset = Math.max(
      left,
      Math.min(clientX - position.initialX, limitLeft),
    );
    position.yOffset = Math.max(
      top,
      Math.min(clientY - position.initialY, limitTop),
    );
    position.left = position.xOffset;
    position.top = position.yOffset;
  }
};
const stopDrag = () => {
  position.isDragging = false;
  document.removeEventListener('mousemove', dragging);
  document.removeEventListener('mouseup', stopDrag);
};
watch(
  () => visible.value,
  (newVal) => {
    if (newVal) {
      initPosition();
    }
  },
  { immediate: true },
);
const handleOperate = (item) => {
  emits('operate', item);
};
const handleClose = () => {
  emits('close');
};
onMounted(() => {
  window.addEventListener('resize', initPosition);
});
onBeforeUnmount(() => {
  window.removeEventListener('resize', initPosition);
});
</script>
<template>
  <div
    v-show="visible"
    class="batch-operation"
    :style="{ left: `${position.left}px`, top: `${position.top}px` }"
    @mousedown="startDrag"
  >
    <div class="op-msg">
      <div class="selected-count">{{ selectedCount }}</div>
      <div class="selected-text">已选</div>
    </div>
    <div class="op-menu">
      <el-button
        v-for="item in operationItems"
        :key="item.type"
        :disabled="item.disabled"
        text
        @click="handleOperate(item)"
      >
        <div class="op-btn">
          <el-icon class="btn-icon" :color="item.iconColor">
            <component :is="resolveComponent(item.iconName)" />
          </el-icon>
          <div class="btn-text">
            {{ item.name }}
          </div>
        </div>
      </el-button>
    </div>
    <div class="op-close">
      <el-button text class="text-dark" @click="handleClose">
        <el-icon><Close /></el-icon>
      </el-button>
    </div>
  </div>
</template>
<style lang="less" scoped>
.batch-operation {
  cursor: move;
  transition: width 0.3s cubic-bezier(0.645, 0.045, 0.335, 1);
  display: flex;
  height: 60px;
  max-width: 600px;
  box-shadow: 0 9px 20px 2px #00000029;
  align-items: center;
  text-align: center;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(6px);
  border-radius: 6px;
  position: fixed;
  z-index: 999;
  .op-msg {
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    height: 100%;
    color: #252b3a;
    padding: 6px 12px;
    border-radius: 6px 0 0 6px;
    .selected-count {
      font-size: 20px;
      font-weight: bold;
      margin: 0 8px;
      color: #5e7ce0;
    }
    .selected-text {
      font-size: 14px;
      text-wrap: nowrap;
    }
  }
  .op-menu {
    text-align: right;
    padding: 6px 12px;
    height: 100%;
    display: flex;
    align-items: center;
    .el-button {
      height: 100%;
      margin: 0;
      padding: 0 8px;
      &:not(.is-disabled) {
        color: #252b3a;
      }
      &:hover:not(.is-disabled) {
        background: #f3f4f6;
        border-radius: 2px;
      }
    }
    .op-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      padding: 4px 0;
      .btn-icon {
        font-size: 20px;
        margin-bottom: 4px;
      }
    }
  }
  .op-close {
    display: flex;
    height: 100%;
    align-items: center;
    justify-content: center;
    padding: 0 12px;
    border-radius: 0 6px 6px 0;
    .el-button {
      margin: 0;
      padding: 4px;
      font-size: 16px;
      &:hover:not(.is-disabled) {
        background: #f3f4f6;
        border-radius: 2px;
      }
    }
  }
}
</style>
