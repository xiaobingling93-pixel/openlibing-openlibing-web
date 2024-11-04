<template>
  <div class="organization-item">
    <div class="organization-operation" >
      <img class="user-image" src="@/majun/src/assets/images/swr/头像.png"/>
      <el-tooltip class="item" :disabled="showTool" effect="dark" :content="info.name" placement="bottom">
        <div class="name ellipsis" >
          <span :ref="info.name">{{info.name||'--'}}</span>
          </div>
      </el-tooltip>
      <!-- <el-button @click="deleteOrganization" size="small" icon="el-icon-delete" circle></el-button> -->
      <div class="deleteBtn" @click="deleteOrganization">
        <img src="@/majun/src/assets/images/management/delete.png"/>
      </div>
    </div>
    <!-- <div class="count">
      <div>
        <p class="num">{{1}}</p>
        <p class="txt">用户数</p>
      </div>
      <div>
        <p class="num">{{1}}</p>
        <p class="txt">镜像数</p>
      </div>
    </div> -->
  </div>
</template>

<script>
export default {
  props: {
    info: {
      type: Object,
      default: {}
    }
  },
  data () {
    return {
      showTool: true
    }
  },
  methods: {
    isShow (el) {
      this.$nextTick(() => {

      })
    },
    deleteOrganization () {
      this.$emit('deleteOrganization', this.info)
    }
  },
  mounted () {
    this.showTool = this.$refs[this.info.name].offsetWidth < this.$refs[this.info.name].parentNode.offsetWidth
  }
}
</script>

<style lang="less" scoped>
.organization-item{
  width: calc(25% - 20px);
  min-width: 500px;
  margin-right: 20px;
  margin-bottom: 20px;
  padding: 24px 30px;
  border-left: 3px solid #4971ff;
  background-color: #FFFFFF;
  box-shadow: 0px 3px 12px 1px rgba(140,140,140,0.24);
  border-radius: 6px;
  &:hover{
    box-shadow: 0 1px 2px -2px #00000029, 0 3px 6px #0000001f, 0 5px 12px 4px #00000017;
  }
  .organization-operation{
    display: flex;
    align-items: center;
    justify-content: space-between;
    .user-image{
      margin-right: 20px;
    }
    .name{
      flex: 1;
      font-size: 16px;
      margin-right: 20px;
      color: #000;
      font-weight: bold;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .deleteBtn{
      width: 30px;
      height: 30px;
      background-color: #FFFFFF;
      border: 1px solid #F1F1F1;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
  }
  .count{
    display: flex;
    justify-content: space-between;
    border: 2px dotted #E2E9FF;
    padding: 28px 0;
    margin-top: 16px;
    >div{
      width: 50%;
      text-align: center;
      .num{
        font-size: 24px;
        margin-bottom: 10px;
        font-weight: bold;
        color: #000;
      }
      .txt{
        font-size: 14px;
        color: #000;
      }
    }
  }
}
</style>
