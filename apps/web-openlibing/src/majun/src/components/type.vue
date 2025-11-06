<template>
  <div class="statictype">
    <div>
      <i class="circle terminal"></i>
      <span
        >{{
          $t('staticCheck.detail.question.terminal')
        }}&nbsp;&nbsp;&nbsp;&nbsp;<b>0</b></span
      >
    </div>
    <div>
      <i class="circle serious"></i>
      <span
        >{{
          $t('staticCheck.detail.question.serious')
        }}&nbsp;&nbsp;&nbsp;&nbsp;<b>0</b></span
      >
    </div>
    <div>
      <i class="circle normal"></i>
      <span
        >{{
          $t('staticCheck.detail.question.normal')
        }}&nbsp;&nbsp;&nbsp;&nbsp;<b>0</b></span
      >
    </div>
    <div>
      <i class="circle hint"></i>
      <span
        >{{ $t('staticCheck.detail.question.hint') }}&nbsp;&nbsp;&nbsp;&nbsp;<b
          >0</b
        ></span
      >
    </div>
  </div>
</template>

<script>
export default {
  name: 'statictype',
};
</script>

<style scoped>
div {
  margin-bottom: 8px;
}
.circle {
  display: inline-block;
  font-size: 14px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  margin-right: 4px;
}
.terminal {
  background: #fa2c26;
}
.serious {
  background: #f95f5b;
}
.normal {
  background: #ec8c45;
}
.hint {
  background: #e5ba7a;
}
</style>
