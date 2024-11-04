<template>
  <div class="comment">
    <WangEditor ref="editor" :height="100" :id="'feedBack-detail-'+id"></WangEditor>
    <div style="margin:5px 0" v-show="isTip">
      <el-alert :title="$t('feedBack.commonTip')" type="error" show-icon>
      </el-alert>
    </div>

    <div style="margin-top: 10px; text-align: right">
      <el-button @click="commitComment" type="primary" style="padding: 9px 12px;border-radius: 4px;">
        {{ $t('feedBack.comment') }}
      </el-button>
    </div>
    <h4 style="font-weight: 700">
      {{ $t('feedBack.AllComments') }}({{ commentContents['length'] || 0 }})
    </h4>
    <div class="comment-item" v-for="(item, index) in commentContents" :key="index">
      <div class="comment-img">
        <img src="@/majun/src/assets/images/defaultImg.png" alt="">
      </div>
      <div class="comment-right">
        <div class="comment-header">
          <span>{{ item.commenterName }}</span><span>{{ item.commentDate }}</span>
        </div>
        <div v-html="handleBillDes(item.comment)" class="comment-content"></div>
      </div>
    </div>
  </div>
</template>

<script>
import WangEditor from '@/majun/src/components/WangEditor.vue'
import { handleContent } from '@/majun/src/utils/until.js'
import { commitBillComment } from '@/majun/src/api/home'
export default {
  props: {
    commentContents: {
      type: Array,
      default: () => {
        return []
      }
    },
    id: String
  },
  data () {
    return {
      isTip: false
    }
  },

  components: {
    WangEditor
  },

  computed: {},

  mounted () { },

  methods: {
    handleBillDes (des) {
      const filterHtml = handleContent(des)
      return filterHtml
    },
    commitComment () {
      const content = this.$refs['editor'].getEditorHtml()
      if (!content) {
        this.isTip = true
        return
      } else {
        this.isTip = false
      }
      let data = {
        comment: content
      }
      commitBillComment(data, this.id)
        .then(res => {
          if (res.code === 200) {
            this.$emit('update:commentContents', res.result)
            this.$refs['editor'].clear()
            this.$message({
              type: 'success',
              message: res.message
            })
          }
        })
        .catch(error => {
          throw new Error(error.message)
        })
    }
  }
}
</script>
<style lang="less" scoped>
// .comment-item {
//   padding: 10px 0;
//   box-sizing: border-box;
//   .comment-in {
//     padding: 5px 0;
//     display: flex;
//     justify-content: space-between;
//     align-items: center;
//     border-bottom: 1px solid #ccc;
//   }
//   .comment-cn {
//     padding: 5px 0;
//   }
// }
.comment {
  .comment-item {
    padding-top: 20px;
    display: flex;
    .comment-img {
      font-size: 30px;
      padding-right: 10px;
      border-radius: 50%;
      > img {
        border-radius: 50%;
      }
    }
    .comment-right {
      flex: 1;
      width: calc(100% - 70px);
      .comment-header {
        display: flex;
        justify-content: space-between;
        padding: 10px 2px 5px 2px;
      }
      .comment-content {
        word-break: break-all;
        background: #f5f6f8;
        border-radius: 12px;
        padding: 5px 10px;
        max-height: 200px;
        overflow: auto;
      }
    }
  }
}
</style>
