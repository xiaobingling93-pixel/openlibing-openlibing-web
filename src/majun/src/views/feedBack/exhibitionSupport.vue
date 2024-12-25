<template>
  <div class="exhibition">
    <div class="title">{{ $t('feedBack.SupportServices') }}</div>
    <div class="module" v-if="supportList && supportList.length">
      <div
        class="item"
        v-for="(item, itemIndex) in supportList"
        :key="itemIndex"
      >
        <div class="itemTitle">
          <span class="icon"><i class="el-icon-connection"></i></span>
          {{ item.serviceModule }}
        </div>
        <div class="itemContent">
          <div
            class="itemTxt"
            v-for="itex in item.contacts"
            :key="itex.contactType"
          >
            <span class="t-txt">{{ itex.contactType }}</span>
            <span class="t-email">{{ itex.contact }}</span>
          </div>
          <div class="itemTxt">
            <span class="t-txt">{{ $t('CVETable.person') }}：</span>
            <span class="t-email">{{ item.supportNickname }}</span>
          </div>
        </div>
      </div>
    </div>
    <template v-else>
      <div class="no-data">
        <img src="@/majun/src/assets/images/no-data.png" alt="" />
        <p>{{ $t('common.empty') }}</p>
      </div>
    </template>
  </div>
</template>

<script>
import { mapActions } from 'pinia'
import { getSupportInfo } from '@/majun/src/api/home.ts'
export default {
  data () {
    return {
      supportList: []
    }
  },

  components: {},

  computed: {},

  mounted () {
    this.getSupports()
  },
  methods: {
    getSupports () {
      getSupportInfo({
        role: '模块责任人'
      }).then(res => {
        if (res && res.code === 200) {
          const { data, count } = res.result
          this.supportList = data
        } else {
          this.supportList = []
        }
      }).catch(() => {
        this.supportList = []
      })
    }
  }
}
</script>
<style lang="less" scoped>
.exhibition {
  width: 100%;
  height: auto;
  background: #ffffff;
  padding: 20px;
  min-height: calc(100vh - 100px);
  .title {
    font-size: 18px;
    font-weight: 500;
    color: #000000;
  }
  .module {
    display: flex;
    justify-content: flex-start;
    flex-wrap: wrap;
    .item {
      width: calc(25% - 20px);
      border: 2px solid #eeeeee;
      border-radius: 6px;
      margin: 20px 10px;
      .itemTitle {
        color: #000000;
        font-size: 16px;
        font-weight: bold;
        padding: 10px 20px;
        text-overflow: ellipsis;
        overflow: hidden;
        border-bottom: 1px solid #eeeeee;
        .icon {
          height: 32px;
          width: 32px;
          line-height: 32px;
          border-radius: 50%;
          text-align: center;
          background-color: #4971ff;
          color: #ffffff;
          display: inline-block;
          margin-right: 10px;
        }
      }
      .itemContent {
        padding: 20px 20px 12px 20px;
        background-color: #f5f6f8;
        font-size: 14px;
        height: calc(100% - 53px);
        .itemTxt {
          margin-bottom: 8px;
          color: #000000;
          display: flex;
          .t-txt {
            color: #666666;
            margin-right: 8px;
            min-width: 70px;
            text-align: right;
          }
          .t-email {
            max-width: calc(100% - 85px);
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        }
      }
    }
  }
  .no-data {
    height: calc(100vh - 250px);
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    > p {
      margin-top: 10px;
    }
  }
}
</style>
