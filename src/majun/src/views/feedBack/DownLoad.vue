<template>
  <div class="download">
    <div class="file-list">
      <div class="file" v-for="(item, index) in fileList" :key="index">
        <img src="@/majun/src/assets/images/management/file.png">
        <div class="file-info" :title="item">
          {{ item || '--' }}
        </div>
        <img 
          class="img" 
          src="@/majun/src/assets/images/management/download.png"
          alt="" 
          @click.stop="handleDownLoad(item)"
        >
      </div>
    </div>
  </div>
</template>

<script>
import { mapActions } from 'pinia'
export default {
  props: {
    fileList: {
      type: Array,
      default: []
    },
    id: String
  },
  data () {
    return {}
  },

  components: {},

  computed: {},

  mounted () {},

  methods: {
    ...mapActions(['downloadFile']),
    handleDownLoad (attachmentName) {
      this.downloadFile({ id: this.id, originalFilename: attachmentName })
    }
  }
}
</script>
<style lang="less" scoped>
.download {
  // ul {
  //   li {
  //     padding: 5px 0;
  //     cursor: pointer;
  //     font-size: 14px;
  //     &:hover {
  //       color: #4a8af4;
  //     }
  //   }
  // }
  .file-list {
    width: 100%;
    display: flex;
    flex-wrap: wrap;
    .file {
      height: 50px;
      width: 185px;
      margin-right: 12px;
      margin-bottom: 10px;
      display: flex;
      padding: 0 12px;
      align-items: center;
      background-color: #F5F6F8;
      border-radius: 4px;
      justify-content: space-between;
      .file-info {
        color: #000000;
        font-size: 14px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-weight: normal;
        margin: 0 10px;
        flex: 1;
        width: 0;
        flex-shrink: 0;
      }
      .img{
        cursor: pointer;
      }
    }
  }
}
</style>
