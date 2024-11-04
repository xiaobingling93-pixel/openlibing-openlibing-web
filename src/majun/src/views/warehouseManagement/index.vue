<template>
    <div class="backend-main warehouseManagement-main">
        <router-view :key="this.$route.path" />
    </div>
</template>

<script>
export default {

}
</script>

<style lang="less" scoped>
.warehouseManagement-main{
    background-color: #f3f5fa;
}
</style>
<style lang="less">
.warehouseManagement-main.backend-main{
    .issue{
      padding-top: 20px;
    }
}
</style>