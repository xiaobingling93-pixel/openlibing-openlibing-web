<template>
  <div class="swr">
    <div class="swr-header">
      <el-tabs class="tab" v-model="activeName" @tab-click="handleTab">
        <el-tab-pane name="myImage" label="我的镜像"> </el-tab-pane>
        <el-tab-pane name="organizationManage" label="组织管理"> </el-tab-pane>
      </el-tabs>
      <div class="project">
        <span>地区</span>
        <el-select size="small" v-model="projectName">
          <el-option label="北京四" value="ascend"></el-option>
          <el-option label="广州南" value="openMajun"></el-option>
        </el-select>
      </div>
    </div>
    <div class="swr-main" :key="projectName">
      <my-image v-if="activeName === 'myImage'" :projectName='projectName'></my-image>
      <organization-manage v-if="activeName === 'organizationManage'" :projectName='projectName'>
      </organization-manage>
    </div>
  </div>
</template>

<script>
import MyImage from './MyImage.vue'
import ImageDetail from './ImageDetail.vue'
import OrganizationManage from './OrganizationManage.vue'
export default {
  components: {
    MyImage,
    ImageDetail,
    OrganizationManage
  },
  data () {
    return {
      activeName: 'myImage',
      projectName: 'ascend'
    }
  },
  computed: {
    path () {
      const { page } = this.$route.query
      return page
    }
  },
  methods: {
    handleTab () {
      this.$router.push('/management/swr')
    }
  }
}
</script>

<style lang="less" scoped>
.swr {
  height: 100%;
  // overflow-y: auto;
  // /deep/.el-tabs.el-tabs--top{
  //   height: 100%;
    display: flex;
    flex-direction: column;
  // }
  .swr-header{
    background-color: #fff;
    border-radius: 4px;
    padding-right: 20px;
    margin-bottom: 20px;
    display: flex;
    .tab{
      flex: 1;
    }
    .project{
      display: flex;
      flex-shrink: 0;
      align-items: center;
      >span{
        flex-shrink: 0;
        padding-right: 5px;
      }
    }
  }
  /deep/.el-tabs__header{
    margin: 0;
  }
  .swr-main{
    height: 100%;
  }
}
</style>
