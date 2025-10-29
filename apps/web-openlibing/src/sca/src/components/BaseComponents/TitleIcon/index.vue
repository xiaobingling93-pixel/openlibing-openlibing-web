<template>
  <div class="title-icon-component">
    <span class="blue" />
    <span class="black" />
  </div>
</template>

<script>
export default {
  name: 'TitleIcon'
}
</script>

<style lang="scss" scoped>
.title-icon-component {
      display: inline-block;
      display: flex;
      align-items: center;
      padding-right: 5px;
      span{
        display: inline-block;
        height: 14px;
        width: 14px;
        border-radius: 50%;
        &.blue{
          background-color: #4971FF;
        }
        &.black{
          background-color: #AAB8FF;
          margin-left: -7px;
        }
      }
}
</style>
