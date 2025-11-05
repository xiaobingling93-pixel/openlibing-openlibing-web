<template>
  <div class="part-header-container">
    <div class="arrow-icon" @click="toggle">
      <el-icon v-if="isHide" size="18" color="#333">
        <ArrowRight />
      </el-icon>
      <el-icon v-else size="18" color="#4971ff">
        <ArrowDown />
      </el-icon>
    </div>
    <div class="icons">
      <span class="black"></span>
      <span class="blue"></span>
    </div>
    {{ label }}
  </div>
</template>

<script setup lang="ts">
import { ref, toRefs } from 'vue';
import { ArrowDown, ArrowRight } from '@element-plus/icons-vue';
const props = defineProps(['label', 'prop', 'isHide']);
const { label, prop, isHide } = toRefs(props);
const emit = defineEmits(['togglePart']);

const toggle = () => {
  emit('togglePart', prop.value);
};
</script>

<style lang="less" scoped>
.part-header-container {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
  font-size: 16px;
  font-weight: bold;
  color: #191a35;
  flex: none;
  .arrow-icon {
    cursor: pointer;
  }
  .icons {
    display: inline-block;
    margin-left: 10px;
    margin-right: 7px;
    span {
      display: inline-block;
      height: 14px;
      width: 14px;
      border-radius: 50%;
      &.blue {
        background-color: #aab8ff;
        margin-left: -6px;
      }
      &.black {
        background-color: #4971ff;
      }
    }
  }
}
</style>
