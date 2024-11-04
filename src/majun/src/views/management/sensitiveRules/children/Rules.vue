<template>
  <div class="ruleconfigure-container">
    <div class="cl-export">
      <div class="subTitle">
        <div class="icons">
          <span class="blue"></span>
          <span class="black"></span>
        </div>
        {{ $t('ruleConfigure.sensitiveDetail') }}
      </div>
      <div class="right">
        <el-button
          v-if="!canHandle('sensitive_rule_add')"
          type="primary"
          @click="openDialog('add')"
        >
          <i class="el-icon-plus"></i>  {{ $t('ruleConfigure.addRule') }}
        </el-button>
      </div>
    </div>
    <el-container class="cl-rules">
      <split-pane
        ref="splitPane"
        :min-percent="0"
        :default-percent="defaultPercent"
        split="vertical"
        style="width: 100%"
      >
        <template slot="paneL">
          <div style="height: 100%;width: 100%;">
            <!-- <el-scrollbar style="height: 100%"> -->
              <rule-menu
                :filterNodes="ruleGroup"
                :showCheckbox="true"
                @handleSelectNode="handleSelectNode"
                @handleSearch="handleSearch"
                @handleClear="handleClear"
              ></rule-menu>
            <!-- </el-scrollbar> -->
          </div>
        </template>
        <template slot="paneR">
          <el-container>
            <el-scrollbar
              style="height: 100%;width:100%;"
              ref="scrollbar"
            >
              <div class="sensitiveList" v-if="this.sensitiveList && this.sensitiveList.length">
                <div class="item" v-for="item in sensitiveList" :key="item.id">
                  <div class="item-title">{{ $t('ruleConfigure.uniqueIdentification') }}：{{ item.sensitiveId }}</div>
                  <div class="item-value" :title="item.sensitiveValue">{{ item.sensitiveValue }}</div>
                  <div class="item-btn">
                    <div class="status" :class="{ green: item.status && item.status === '1' }">
                      <i class="dot"></i>
                      {{ $t(`ruleConfigure.${item.status && item.status === '1' ? 'enable': 'disEnable'}`) }}
                    </div>
                    <div class="item-desc">
                      <div>{{ $t('daily.description') }}：</div>
                      <div>{{ item.sensitiveDesc }}</div>
                    </div>
                    <el-button
                      v-if="!canHandle('sensitive_rule_update')"
                      type="primary"
                      @click="openDialog('update', item)"
                    >
                      {{ $t('cve.edit') }}
                    </el-button>
                  </div>
                </div>
              </div>
              <div v-else class="nowrap" style="margin-top: 100px;">
                <empty></empty>
              </div>
            </el-scrollbar>
          </el-container>
        </template>
      </split-pane>
    </el-container>
    <el-dialog
      v-if="showDialog"
      :visible.sync="showDialog"
      :width="'30%'"
      :title="(dialogType === 'add' ? $t('ruleConfigure.AddSensitive') : $t('ruleConfigure.ModifySensitive'))"
      custom-class="backendDialog"
    >
      <AddRule
        :formInfo="dialogInfo"
        :type="dialogType"
        :sensitiveTypes="sensitiveTypes"
       @closeDialog="closeDialog"
      />
    </el-dialog>
  </div>
</template>

<script>
import RuleMenu from './RuleMenu.vue'
import splitPane from 'vue-splitpane'
import { loadMore } from '@/majun/src/utils/loading'
import { RuleNodes } from './ruleConfig'
import {
  getSensitiveConfig,
  getSensitives
} from '@/majun/src/api/ruleSet'
import Empty from '../../../../components/Empty.vue'
import AddRule from './AddRule.vue'
import { getSensitiveTypes, getSensitiveConfigs } from './common.js'

const DEFLAULT_PERCENT_MAX = 18
const DEFLAULT_PERCENT_MIN = 0
const THRESHOLD = 8

export default {
  data () {
    return {
      sensitiveList: [],
      ruleGroup: [],
      loading: false,
      // 规则查询参数
      formDatas: {
        type: '',
        pageNum: 1,
        pageSize: 20,
        sensitiveId: ''
      },
      total: 0,
      defaultPercent: DEFLAULT_PERCENT_MAX,
      showDialog: false,
      dialogType: '',
      dialogInfo: {},
      sensitiveTypes: {}
    }
  },

  components: {
    RuleMenu,
    splitPane,
    Empty,
    AddRule
  },

  computed: {
    loadEnbled () {
      const { pageNum, pageSize } = this.formDatas
      const allPage = Math.ceil(this.total / pageSize)
      return pageNum < allPage
    }
  },

  mounted () {
    this.init()
  },

  beforeDestroy () {
    this.$refs['scrollbar'] && this.$refs['scrollbar'].wrap.removeEventListener('scroll', () => {})
  },

  methods: {
    async init () {
      this.sensitiveTypes = await getSensitiveTypes()
      this.getSensitiveConfig()
      this.handleListener()
    },

    handleListener () {
      this.$refs['scrollbar'] && this.$refs['scrollbar'].wrap.addEventListener('scroll', () => {
        this.scroll(this.$refs['scrollbar'].wrap)
      })
    },

    async getSensitiveConfig () {
      const result = await getSensitiveConfigs()
      const keys = Object.keys(result)
      let list = []
      keys.map(key => {
        list.push({
          label: this.sensitiveTypes[key],
          count: result[key],
          nodeValue: key,
          nodeKey: 'type',
          disabled: false
        })
      })
      const data = JSON.parse(JSON.stringify(RuleNodes))
      data[0].children = [ ...list ]
      this.ruleGroup = data
      this.sensitiveList = []
      this.getSensitiveList()
    },

    async handleSelectNode (prop, value) {
      this.formDatas[prop] = value || ''
      this.formDatas.pageNum = 1
      this.sensitiveList = []
      this.getSensitiveList()
    },

    clear () {
      this.formDatas.sensitiveId = ''
      this.formDatas.type = ''
      this.formDatas.pageNum = 1
      this.sensitiveList = []
    },

    handleSearch (searchKey) {
      const { label, value } = searchKey
      this.formDatas[label] = value
      this.formDatas.pageNum = 1
      this.sensitiveList = []
      this.getSensitiveList()
    },

    handleClear () {
      this.clear()
      this.getSensitiveList()
    },

    scroll (e) {
      if (!this.loading) {
        this.$nextTick(() => {
          loadMore(e, this.loadMore)
        })
      }
    },

    async loadMore () {
      if (this.loading) return
      if (this.loadEnbled) {
        this.formDatas.pageNum++
        await this.getSensitiveList() // 后台加载数据
      }
    },

    async getSensitiveList () {
      if (this.loading) return
      this.loading = true
      let { result } = await getSensitives(this.formDatas)
      if (result) {
        const { data, total } = result
        this.total = total
        if (data && data.length) {
          data.forEach(item => {
            this.sensitiveList.push({
              ...item,
              isSelect: false
            })
          })
        }
        this.loading = false
      }
    },

    openDialog (type, info) {
      this.dialogType = type
      if (type === 'update') {
        this.dialogInfo = {
          ...info
        }
      } else {
        this.dialogInfo = {}
      }
      this.showDialog = true
    },

    closeDialog (value, type) {
      if (value && value === 'refresh') {
        if (type === 'add') {
          this.clear()
        }
        this.getSensitiveConfig()
      }
      this.showDialog = false
    }
  }
}
</script>
<style lang="less" scoped>
.cl-detail .cl-detail-top-spec{
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  .cl-detial-name{
    max-width: calc(100% - 100px);
    overflow: hidden;
    text-overflow: ellipsis;
    margin-bottom: 0;
    &.cursor{
      cursor: pointer;
    }
  }
}
.splitter-pane{
  .sensitiveList{
    padding: 20px;
    .item{
      background-color: #FFFFFF;
      border: 1px solid #E3E4E7;
      border-radius: 8px;
      margin-bottom: 12px;
      padding: 18px 20px 12px 20px;
      font-size: 14px;
      .item-title{
        font-weight: bold;
        color: #000000;
      }
      .item-value{
        display: inline-block;
        color: #666666;
        line-height: 24px;
        margin: 16px 0 10px 0;
        max-width: 80%;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }
      .item-btn{
        display: flex;
        justify-content: space-between;
        .status{
          display: flex;
          align-items: center;
          color: #BFC4D3;
          .dot{
            width: 8px;
            height: 8px;
            background-color: #BFC4D3;
            border-radius: 50%;
            margin-right: 3px;
          }
          &.green{
            color: #6ECC82;
            .dot{
              background-color: #6ECC82;
            }
          }
        }
      }
      .item-desc{
        display: flex;
        align-items: center;
        width: 500px;
        div{
          color: #000000;
          &:first-child{
            color: #666666;
            margin-right: 5px;
          }
        }
      }
    }
  }
}
</style>
