<template>
  <div ref="broadcastMain">
    <div
      v-if="show"
      class="broadcast-container"
    >
      <el-carousel
        v-if="messages.length"
        ref="carousel"
        height="34px"
        direction="vertical"
        arrow="never"
        indicator-position="none"
        :autoplay="true"
        :interval="5000"
        class="broadcast"
        @change="handleChange"
      >
        <div class="broadcast-main">
          <el-carousel-item
            v-for="(item, index) in messages"
            :key="index"
          >
            <div class="item">
              <img :src="iconConfig[item.icon]" alt="">
              <span class="txt" v-html="xssFilter(item.information)"></span>
              <el-tooltip
                v-if="isShowMoreButton(item.information)"
                placement="bottom"
                popper-class="broadcastTooltip"
              >
                <template #content>
                  <img :src="iconConfig[item.icon]" alt="">
                  <span class="txt" v-html="xssFilter(item.information)"></span>
                </template>
                  <span class="btn">查看全部</span>
              </el-tooltip>
            </div>
          </el-carousel-item>
        </div>
        <div class="control-buttons">
          <span class="num">
            {{ currentIndex + 1 }}/{{ messages.length }}
          </span>
          <el-icon @click="nextMessage">
            <ArrowDown />
          </el-icon>
          <el-tooltip
            class="box-item"
            effect="dark"
            content="不再提示"
            placement="top"
          >
            <el-icon class="close">
              <Close @click="close" />
            </el-icon>
          </el-tooltip>
        </div>
      </el-carousel>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getBulletinBoardInformation } from '@/api/api';
import { useAppStore } from '@/stores/app';
import xss from 'xss';
import { whiteList } from '@/utils/until.js';
import { initSpecSkip } from '@/utils/until.js';
import { Close, ArrowDown } from '@element-plus/icons-vue';

import broadcast from '@/assets/img/notice/broadcast.png';
import notice from '@/assets/img/notice/notice.png';
import warn from '@/assets/img/notice/warn.png';
import fail from '@/assets/img/notice/fail.png';
import success from '@/assets/img/notice/success.png';
import celebrate from '@/assets/img/notice/celebrate.png';

const carousel = ref(null);

const app = useAppStore();
const show = ref(false);
const broadcastMain = ref();
const whites = {
  ...whiteList,
  a: ['target', 'href', 'title', 'rel', 'class', 'style'],
};
const xssObj = new xss.FilterXSS({
  stripIgnoreTag: true,
  stripIgnoreTagBody: ['script'],
  whiteList: whites
});

const xssFilter = (htmlStr) => {
  return xssObj.process(htmlStr);
}

const messages = ref([]);
const currentIndex = ref(0);

const iconConfig = ref({
  '0': broadcast,
  '1': notice,
  '2': warn,
  '3': fail,
  '4': success,
  '5': celebrate,
});

const getMessages = () => {
  getBulletinBoardInformation().then(res => {
    if(res.code === 200) {
      messages.value = res.data.data || [];
      const str = messages.value.map(item => item.information).join(';');
      if(res.data.data && res.data.data.length) {
        const showBroadcast = sessionStorage.getItem('showBroadcast');
        const broadcastInformation = sessionStorage.getItem('broadcastInformation');
        if(!showBroadcast || showBroadcast === 'true' || str !== broadcastInformation) {
          show.value = true;
          app.setShowBroadcast('true');
          sessionStorage.setItem(
            'showBroadcast', 'true',
          );
        }
      } else {
        close();
      }
      sessionStorage.setItem(
        'broadcastInformation', str,
      )
    }
  })
};

const nextMessage = () => {
  carousel.value.next();
}

const handleChange = (index) => {
  currentIndex.value = index;
};

const close = () => {
  show.value = false;
  app.setShowBroadcast('false');
  sessionStorage.setItem(
    'showBroadcast', 'false',
  );
};

const maxLength = ref(90);

const isShowMoreButton = (html) => {
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;
  const content = tempDiv.textContent || tempDiv.innerText;
  return content && content.length >= maxLength.value;
};

onMounted(() => {
  initSpecSkip(broadcastMain.value);
  getMessages();
});

</script>

<style scoped lang="scss">
.broadcast-container {
  width: 100%;
  height: 34px;
  overflow: hidden;
  color: #fff;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #333662;
  padding: 0 20px;
}
.broadcast-main{
  width: calc(100% - 150px);
  height: 34px;
}
.item{
  width: 100%;
  padding: 7px 0;
  display: flex;
  justify-content: center;
  align-items: center;
  img{
    width: 20px;
    height: auto;
    margin-right: 8px;
  }
  span.txt{
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
    max-width: 1400px;
    display: inline-block;
    height: 100%;
  }
  span.btn{
    margin-left: 20px;
    cursor: pointer;
  }
}
.control-buttons {
  display: flex;
  justify-content: space-between;
  align-items: center;
  span.num{
    font-size: 12px;
  }
  .el-icon{
    margin-left: 8px;
    cursor: pointer;
    font-size: 18px;
    &.close{
      margin-left: 40px;
    }
  }
}
</style>

<style lang="less">
.el-carousel.broadcast{
  width: 100%;
  .el-carousel__container{
    display: flex;
    justify-content: space-between;
    align-items: center;
    .el-carousel__item{
      width: calc(100% - 130px);
      a{
        color: #4971ff;
      }
    }
  }
}
.el-popper.broadcastTooltip{
  max-width: 500px;
  display: flex;
  align-items: flex-start;
  img{
    width: 28px;
    height: auto;
    margin-right: 8px;
  }
  span.txt{
    font-size: 14px;
    line-height: 26px;
    a{
      color: #5b8ae3;
    }
  }
}
</style>
