<template>
  <div class="image-detail">
    <div class="return-button">
      <div class="back" @click="returnMyImage">
        <img src="@/majun/src/assets/images/management/back.png"/>
      </div>
      我的镜像
    </div>
    <div class="image-info">
      <div class="title">
        <div class="subTitle">
          <div class="icons">
            <span class="blue"></span>
            <span class="black"></span>
          </div>
          镜像详情
      </div>
      </div>
      <el-form :data="imageInfo" label-width="100px" label-position="left">
        <el-form-item
          v-for="item in imageInfoType"
          :label="item.label"
          :key="item.value"
          class="form-item"
        >
        <template v-if="item.value ==='is_public'">
          {{imageInfo[item.value]?'公开':'私有'}}
        </template>
        <template v-else-if="item.value ==='created'">
          {{imageInfo[item.value]|formatTime}}
        </template>
        <template v-else>{{imageInfo[item.value]||'--'}}</template>

        </el-form-item>
      </el-form>
    </div>
    <div class="image-operation">
      <el-tabs v-model="activeName" @tab-click="handleTab">
      <el-tab-pane name="version" label="镜像版本">
        <image-version></image-version>
      </el-tab-pane>
      <el-tab-pane name="guide" label="Pull/Push指南">
        <image-guide></image-guide>
      </el-tab-pane>
    </el-tabs>
    </div>
  </div>
</template>

<script>
import ImageVersion from './ImageVersion.vue'
import ImageGuide from './ImageGuide.vue'
import {getImageDetail} from '@/majun/src/api/swr'
export default {
  components: {
    ImageVersion,
    ImageGuide
  },
  data () {
    return {
      activeName: 'version',
      imageInfo: {},
      imageInfoType: [
        { label: '镜像名称', value: 'name' },
        { label: '所属组织', value: 'organization' },
        { label: '版本数', value: 'num_images' },
        { label: '类型', value: 'is_public' },
        { label: '下载次数', value: 'num_download' },
        { label: '大小', value: 'size' },
        { label: '创建时间', value: 'created' },
        { label: '创建人', value: 'creator_name' }
      ]
    }
  },
  methods: {
    getImageDetail () {
      getImageDetail({namespace: this.$route.query.organization,
        repository: this.$route.query.imageName,
        projectName: this.$route.query.projectName}).then(({result = {}}) => {
        this.imageInfo = {...result, organization: this.$route.query.organization}
      })
    },
    returnMyImage () {
      this.$router.push('/management/swr')
    }
  },
  mounted () {
    this.getImageDetail()
  }
}
</script>

<style lang="less" scoped>
.image-detail{
  display: flex;
  flex-direction: column;
  height: 100%;
  .return-button{
    margin-bottom:10px;
    display: flex;
    align-items: center;
    font-weight: bold;
    color: #191A35;
    font-size: 16px;
    .back{
      width: 26px;
      height: 26px;
      background-color: #FFFFFF;
      border: 1px solid #CFD5E3;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 12px;
      cursor: pointer;
    }
  }
  .image-info{
    margin-bottom: 15px;
    background-color: #ffffff;
    border-radius: 4px;
    .title{
      height: 50px;
      display: flex;
      align-items: center;
      border-bottom: 1px solid #DEDEDF;
      padding: 0 20px;
      .subTitle{
        margin-bottom: 0;
      }
    }
    .el-form {
      display: flex;
      flex-wrap: wrap;
      padding: 7px 20px 0px 20px;
      width: 100%;
    }
    .form-item{
      width: calc(33% - 20px);
      margin-bottom: 10px;
      /deep/.el-form-item__label{
        color: #999;
      }
      /deep/.el-form-item__content{
        font-size: 14px;
        font-weight: bold;
        color: #000000;
      }
    }
  }
  .image-operation{
    background-color: #ffffff;
    border-radius: 4px;
    flex: 1;
    overflow-y: auto;
    /deep/.el-tabs .el-tabs__header{
      border-bottom: 1px solid #DEDEDF;
    }
  }
}
</style>
