<template>
  <div class="comment-startistics">
    <div class="pin">
      <div class="left-pin">
        <div class="title">
          <span>平台用户满意度</span>
          <div class="tip">单位：个</div>
        </div>
        <div id="left-pin"></div>
      </div>
      <div class="right-pin">
        <div class="title">
          <span>平台使用流畅度</span>
          <div class="tip">单位：个</div>
        </div>
        <div id="right-pin"></div>
      </div>
    </div>
    <div class="category">
      <div class="title">
        <span>平台各板块评价数量</span>
        <div class="tip">单位：个</div>
      </div>
      <div id="category"></div>
    </div>
  </div>
</template>

<script>
import { init } from 'echarts'
import {
  getCommentsStatistics
} from '@/majun/src/api/home'
import { pinOption, categoryOption } from './echarts'
export default {
  data () {
    return {
      leftPinOption: JSON.parse(JSON.stringify(pinOption)),
      rightPinOption: JSON.parse(JSON.stringify(pinOption)),
      categoryOption: JSON.parse(JSON.stringify(categoryOption)),
      leftPinExample: null,
      rightPinExample: null,
      categoryExample: null,
      level: [
        {
          num: 1,
          value: '非常不满意'
        },
        {
          num: 2,
          value: '不满意'
        },
        {
          num: 3,
          value: '一般'
        },
        {
          num: 4,
          value: '满意'
        },
        {
          num: 5,
          value: '非常满意'
        }
      ]
    }
  },
  methods: {
    async getData () {
      const { result } = await getCommentsStatistics()
      this.categoryOption.xAxis.data = []
      Object.keys(result.serviceModule).forEach(item => {
        this.categoryOption.xAxis.data.push(item)
        this.categoryOption.series[0].data.push(result.serviceModule[item])
      })
      this.leftPinOption.series[0].data.forEach(item => {
        let data = result.serviceLevel[item.name]
        item.value = data || 0
        item.name = this.level.find(ele => ele.num === item.name).value
      })

      this.rightPinOption.series[0].data.forEach(item => {
        let data = result.useFluency[item.name]
        item.value = data || 0
        item.name = this.level.find(ele => ele.num === item.name).value
      })
      this.drawEcharts()
    },
    initOptions () {
      this.leftPinOption.title.text = '平台用户满意度'

      this.rightPinOption.title.text = '平台使用流畅度'

      this.categoryOption.title.text = '平台各板块评价数'
    },
    initEcharts () {
      if (this.leftPinExample) {
        this.leftPinExample.dispose()
        this.leftPinExample = null
      }
      if (this.rightPinExample) {
        this.rightPinExample.dispose()
        this.rightPinExample = null
      }
      if (this.categoryExample) {
        this.categoryExample.dispose()
        this.categoryExample = null
      }
      const leftPinElement = document.getElementById('left-pin')
      this.leftPinExample = leftPinElement ? init(leftPinElement) : null
      const rightPinElement = document.getElementById('right-pin')
      this.rightPinExample = rightPinElement ? init(rightPinElement) : null
      const categoryElement = document.getElementById('category')
      this.categoryExample = categoryElement ? init(categoryElement) : null
    },
    drawEcharts () {
      this.$nextTick(() => {
        this.initEcharts()
        this.leftPinExample && this.leftPinExample.setOption(this.leftPinOption)
        this.rightPinExample &&
          this.rightPinExample.setOption(this.rightPinOption)
        this.categoryExample &&
          this.categoryExample.setOption(this.categoryOption)
      })
    }
  },
  mounted () {
    this.getData()
    window.addEventListener('resize', this.drawEcharts)
  },
  beforeDestroy () {
    if (this.leftPinExample) {
      this.leftPinExample.dispose()
      this.leftPinExample = null
    }
    if (this.rightPinExample) {
      this.rightPinExample.dispose()
      this.rightPinExample = null
    }
    if (this.categoryExample) {
      this.categoryExample.dispose()
      this.categoryExample = null
    }
    window.removeEventListener('resize', this.drawEcharts)
  }
}
</script>

<style lang="less" scoped>
.comment-startistics {
  height: 100%;
  .pin {
    height: auto;
    width: 100%;
    // border: 1px solid black;
    display: flex;
    justify-content: space-between;
  }
  .left-pin,
  .right-pin {
    height: auto;
    width: calc(50% - 10px);
    background-color: #fff;
    border-radius: 4px;
    box-sizing: border-box;
  }
  .category {
    width: 100%;
    background-color: #ffffff;
    margin-top: 20px;
    border-radius: 4px;
  }
  #category {
    width: 100%;
    height: 380px;
  }
  #left-pin,
  #right-pin {
    height: 330px;
  }
  .title{
    height: 48px;
    padding: 0 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 2px solid #F1F1F5;
    span{
      font-size: 14px;
      font-weight: bold;
      color: #000000;
    }
    .tip{
      background: #FFFFFF;
      border: 1px solid #DCDCDC;
      border-radius: 11px;
      color: #666666;
      font-size: 12px;
      padding: 5px 10px 2px 10px;
    }
  }
}
</style>
