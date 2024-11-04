<template>
  <div class="historyMessage-container">
    <div class="title">
      <div class="icons">
        <span class="blue"></span>
        <span class="black"></span>
      </div>
      {{ $t('issueTrack.allMessages') }}
    </div>
    <div class="hmsg" v-if="messageList.length">
      <div
        class="hmsg-list"
        v-for="(item, itemIndex) in messageList"
        :key="itemIndex"
      >
        <div class="msg-item-content">
          <div class="msg-header">
            <img :src="item.hasRead ? redSrc : unRedSrc" alt="" />
            {{ item.title }}
          </div>
          <div class="msg-content">{{ item.content }}</div>
          <div class="msg-time">{{ item.createTime }}</div>
        </div>
        <div
          class="button-group btn"
          v-if="item.hasRead === 0"
          @click="signReadMessage(item.id)"
        >
         {{ $t('issueTrack.MarkRead') }}
        </div>
        <div class="button-group" @click="linkToDetail(item)">
          {{ $t('home.hint.detail') }}
        </div>
      </div>
      <div class="pagination">
        <el-pagination
          background
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pageNum"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
        ></el-pagination>
      </div>
    </div>
    <div v-else style="width:100%;height:80%">
      <empty></empty>
    </div>
  </div>
</template>

<script>
import { queryAllMessage, readMessage } from '@/majun/src/api/home'
import Empty from '../../../components/Empty.vue'
import { windowOpenNewTab } from '@/majun/src/utils/until'
export default {
  data () {
    return {
      pageSize: 10,
      pageNum: 1,
      total: 0,
      unRedSrc: require('@/majun/src/assets/images/unReadIcon.png'),
      redSrc: require('@/majun/src/assets/images/readIcon.png'),
      messageList: []
    }
  },

  components: { Empty },

  computed: {},

  mounted () {
    this.getAllMessage()
  },

  methods: {
    handleSizeChange (value) {
      this.pageSize = value
      this.pageNum = 1
      this.getAllMessage()
    },
    handleCurrentChange (value) {
      this.pageNum = value
      this.getAllMessage()
    },
    async getAllMessage () {
      try {
        let data = {
          pageSize: this.pageSize,
          pageNum: this.pageNum
        }

        let { result } = await queryAllMessage(data)
        if (result) {
          this.total = result.count
          this.messageList = result.data.sort((a, b) => {
            return a.hasRead - b.hasRead
          })
        } else {
          this.total = 0
          this.messageList = []
        }
      } catch (error) {
        throw new Error(error)
      }
    },
    async signReadMessage (id) {
      await readMessage(id)
      this.messageList.find(item => item.id === id).hasRead = 1
      this.messageList.sort((a, b) => {
        return a.hasRead - b.hasRead
      })
    },
    async linkToDetail ({ id, url, title }) {
      if (title.includes('UltraSCA')) {
        const urlArr = url.split('?')
        this.$router.push({
          path: '/personalScandTaskInfor',
          query: {
            type: urlArr[0],
            tabName: 'review',
            applyId: urlArr[1].split('=')[1],
            time: new Date().getTime()
          }
        })
      } else {
        windowOpenNewTab(url, '_self')
      }
      await readMessage(id)
      this.messageList.find(item => item.id === id).hasRead = 1
      this.messageList.sort((a, b) => {
        return a.hasRead - b.hasRead
      })
      await this.getAllMessage()
    }
  }
}
</script>
<style lang="less" scoped>
.historyMessage-container {
  background-color: #ffffff;
  border-radius: 12px;
  padding: 24px;
  height: auto;
  .title {
    font-size: 16px;
    font-weight: bold;
    color: #191a35;
    margin-bottom: 20px;
    .icons {
      display: inline-block;
      span {
        display: inline-block;
        height: 14px;
        width: 14px;
        border-radius: 50%;
        &.blue {
          background-color: #4971ff;
        }
        &.black {
          background-color: #021457;
          margin-left: -10px;
        }
      }
    }
  }
  .hmsg {
    .hmsg-list {
      padding: 12px 20px 16px 12px;
      border: 1px solid #f0f0f0;
      border-radius: 8px;
      margin-bottom: 10px;
      display: flex;
      justify-content: space-between;
      flex-wrap: nowrap;
      align-items: center;
      .msg-item-content {
        width: calc(100% - 200px);
        .msg-header {
          display: flex;
          align-items: center;
          font-size: 16px;
          font-weight: 800;
          color: #000000;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          img {
            width: 26px;
            height: 26px;
            position: relative;
            margin-right: 10px;
          }
        }
        .msg-content {
          color: #333333;
          font-size: 14px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          margin: 10px 0 10px 45px;
        }
        .msg-time {
          color: #999999;
          font-size: 12px;
          margin-left: 45px;
        }
      }
      .button-group {
        padding: 8px 13px;
        background-color: rgba(71, 114, 255, 0.2);
        border-radius: 4px;
        cursor: pointer;
        color: #4a71fd;
        font-size: 14px;
        &.btn{
          background-color: #F3F3F3;
          color: #666666;
        }
      }
    }
  }
  .pagination {
    text-align: right;
    margin-top: 30px;
  }
}
</style>
