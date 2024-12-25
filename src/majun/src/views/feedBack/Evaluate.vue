<template>
  <div class="evaluate-container">
    <div class="header">
      <span>用户评价 ({{ total }})</span>
    </div>
    <template v-if="evaluateList.length">
      <div class="main">
        <el-table :data="evaluateList" style="width: 100%">
          <el-table-column
            v-for="item in columnList"
            show-overflow-tooltip
            :key="item.prop"
            :label="item.label"
            :width="item.width"
          >
            <template slot-scope="scope">
              <div v-if="item.type === 'img'" class="img">
                <img :src="scope.row.image || defaultImgUrl" alt="" />
                <span>{{ scope.row[item.prop] || '--' }}</span>
              </div>
              <div
                v-else-if="item.type === 'html'"
                v-html="xssFilter(scope.row[item.prop])"
                style="overflow: hidden; text-overflow: ellipsis"
              >
              </div>
              <el-rate
                v-else-if="item.type === 'rate'"
                v-model="scope.row[item.prop]"
                void-icon-class="el-icon-star-on"
                void-color="#E4E4E4"
                disabled-void-color="#E4E4E4"
                disabled
              >
              </el-rate>
              <span v-else>{{ scope.row[item.prop] || '--' }}</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </template>
    <template v-else>
      <div class="no-data">
        <img src="@/majun/src/assets/images/no-data.png" alt="" />
        <p>{{ $t('common.empty') }}</p>
      </div>
    </template>
    <div class="footer">
      <el-pagination
        v-if="evaluateList.length"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pageNum"
        :page-sizes="[10, 20,  50,100]"
        :page-size="pageSize"
        :total="total"
        background
        layout="prev, pager, next ,sizes, jumper"
        class="paginationContainer"
      >
      </el-pagination>
    </div>
  </div>
</template>

<script>
import { getEvaluete } from '@/majun/src/api/home'
import { mapGetters } from 'pinia'
import { handleContent } from '@/majun/src/utils/until.js'
export default {
  data () {
    return {
      evaluateList: [],
      pageSize: 10,
      pageNum: 1,
      total: 0,
      columnList: [
        { label: '用户', prop: 'createrName', width: '200', type: 'img' },
        { label: '服务名称', prop: 'serviceModule', width: '200', type: '' },
        { label: '评价内容', prop: 'content', width: '', type: 'html' },
        {
          label: '服务满意度',
          prop: 'serviceLevel',
          width: '300',
          type: 'rate'
        },
        { label: '页面流畅度', prop: 'useFluency', width: '300', type: 'rate' },
        { label: '评价时间', prop: 'createDate', width: '200', type: '' }
      ],
      defaultImgUrl: require('@/majun/src/assets/images/defaultImg.png')
    }
  },
  computed: {
    ...mapGetters(['getUser'])
  },
  methods: {
    async getEvaluete () {
      let data = {
        pageSize: this.pageSize,
        pageNum: this.pageNum
      }
      let { result } = await getEvaluete(data, 1)
      this.total = result.count
      this.evaluateList = []
      result.evaluationContentList.forEach(item => {
        item.createrName = item.anonymous ? '匿名' : item.createrName
        item.content = handleContent(item.content)
        this.evaluateList.push({
          ...item
        })
      })
    },
    handleSizeChange (val) {
      this.pageNum = 1
      this.pageSize = val
      this.getEvaluete()
    },
    handleCurrentChange (val) {
      this.pageNum = val
      this.getEvaluete()
    }
  },
  created () {
    this.getEvaluete()
  }
}
</script>

<style lang="less" scoped>
.evaluate-container {
  width: 100%;
  margin: auto;
  // min-height: calc(100vh - 100px);
  height: 100%;
  background-color: #ffffff;
  padding: 20px;
  .header {
    font-size: 16px;
    font-weight: bold;
    color: #000000;
    margin-bottom: 28px;
  }
  .main {
    height: auto;
    position: relative;
    .el-table th.is-leaf {
      border: none;
    }
    .line {
      display: flex;
      justify-content: space-between;
      padding: 26px 0;
      font-size: 14px;
      .user {
        width: 200px;
        padding-left: 35px;
        position: relative;
        .icon {
          opacity: 0.6;
          font-size: 20px;
          padding: 3px;
          border: 1px solid black;
          border-radius: 20px;
          position: absolute;
          left: 0;
          top: -4px;
        }
      }
      .module {
        width: 150px;
      }
      .evaluation-content {
        width: 510px;
      }
      .time {
        width: 140px;
      }
      .star {
        display: flex;
        > div {
          display: flex;
        }
        .empty {
          width: 5px;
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
  .footer {
    margin-top: 30px;
    text-align: right;
  }
}
</style>
<style lang="less">
.evaluate-container {
  .el-table {
    // min-height: calc(100vh - 210px);
  }
  .el-table th.is-leaf,
  .el-table td {
    border: none;
  }
  .el-table td {
    border-bottom: 1px solid #eef0f1;
  }
  .el-table::before {
    height: 0;
  }
  .el-table th > .cell,
  .el-table td > .cell {
    min-height: 48px;
    padding: 0px 20px;
    font-size: 14px;
    font-weight: 500;
    display: flex;
    align-items: center;
  }
  .el-table th > .cell {
    color: #191A35;
    font-weight: bold;
  }
  .el-table td > .cell {
    color: #000000;
    .el-rate {
      height: 48px;
      line-height: 48px;
      .el-rate__item {
        vertical-align: inherit;
      }
    }
    .img {
      display: flex;
      align-items: center;
      img {
        height: 32px;
        width: 32px;
        border-radius: 50%;
        margin: auto 16px auto 0;
      }
    }
  }
  .el-table {
    .el-table__header {
      .has-gutter {
        tr {
          th {
            background-color: #F3F4FC;
          }
        }
      }
    }
    .el-table__body-wrapper{
      max-height: calc(100vh - 300px);
      overflow: auto;
    }
    .el-table__body {
      tr.el-table__row {
        border-radius: 12px;
        &:hover {
          .cell {
            background-color: #f2f4fc;
          }
        }
      }
    }
  }
}

.el-tooltip__popper.is-dark {
  max-width: 400px;
  line-height: 24px;
}
</style>
