<template>
  <div class="feedback">
    <div @click="handleClick" class="feedback-feedback" :class="{ active: applyShow }">
      <img src="@/majun/src/assets/images/menu/反馈图标.png" />
      <p>反馈</p>
    </div>
  </div>
</template>

<script setup>
import { ElMessage, ElLoading } from 'element-plus';

const handleClick = () => {
  ElMessage.warning('请您登录后再进行反馈，谢谢！');
};
</script>

<style lang="less" scoped>
.feedback {
  transform: scale(0.9);
  user-select: none;

  * {
    user-select: none;
  }

  width: 50px;
  text-align: center;
  position: fixed;
  right: 10px;
  top: calc(50% - 80px);
  z-index: 3000;
  border: 1px solid transparent;
  border-radius: 4px;
  background: transparent;
  padding: 10px 0 0;
  font-size: 12px;
  cursor: pointer;

  .feedback-feedback {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    background-color: #333662;
    width: 56px;
    height: 73px;
    border-radius: 53px;

    p {
      margin-top: 5px;
      font-size: 12px;
      color: #fff;
    }

    &:hover,
    &.active {
      background-color: #4971ff;
    }
  }

  i {
    font-size: 18px;
  }
}
</style>
