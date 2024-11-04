<template>
  <div class="rule-list-container">
    <div class="rule-list-head">
      <el-form
        class="container-header center"
        label-width="auto"
        :model="formInfo"
      >
        <el-form-item :label="$t('ruleConfigure.filterCommunity')">
          <el-select
            v-model="formInfo.projectName"
            size="small"
            filterable
            @change="handFilleter"
          >
            <el-option
              v-for="(item, index) in projectList"
              :label="renameProjectName(item)"
              :value="item"
              :key="index"
            >
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div class="operat-button">
        <el-button
          v-if="!canHandle('sensitive_rule_set_add')"
          type="primary"
          @click="handleDialog({ option: 'add' })"
          ><i class="el-icon-plus"></i> {{ $t('ruleConfigure.addRulseSet') }}</el-button
        >
      </div>
    </div>
    <div class="cl-table">
      <rule-table
        v-loading="loading"
        :table-data="dataList"
        :pagination="{
          pageNum: formInfo.pageNum,
          pageSize: formInfo.pageSize,
          total: total
        }"
        @option="handleDialog"
        @size-change="sizeChange"
        @current-change="currentChange"
      >
      </rule-table>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'pinia'
import RuleTable from './RuleTable'
import { getRoleCommunity } from '@/majun/src/utils/common'
import {
  getSensitiveSets,
  deleteSensitiveRuleSet
} from '@/majun/src/api/ruleSet'
import { communityAndDomain } from '@/majun/src/api/system'
import Empty from '../../../../components/Empty.vue'
import MyDialog from '../../../../components/myDialog.vue'
export default {
  data () {
    return {
      dataList: [],
      formInfo: {
        projectName: ''
        // pageNum: 1,
        // pageSize: 10
      },
      projectList: [],
      loading: false,
      total: 0
    }
  },

  components: { RuleTable, Empty, MyDialog },

  computed: {
    ...mapGetters(['getUser'])
  },

  created () {
    this.init()
  },

  methods: {
    async init () {
      await this.getCommunity()
    },
    handleDialog (options) {
      let { option, raw } = options
      switch (option) {
        case 'config':
          this.isOptionAuth(raw)
            ? this.linkToRuleConfig(option, {
              ruleSetId: raw.id,
              projectName: raw.projectName,
              sensitiveSetName: raw.sensitiveSetName,
              defaultSetId: raw.defaultSetId
            })
            : this.$message({ type: 'info', message: '无权修改此规则集' })
          break
        case 'add':
          this.linkToRuleConfig(option, {})
          break
        case 'copy':
          this.linkToRuleConfig(option, {
            ruleSetId: raw.id,
            projectName: raw.projectName,
            sensitiveSetName: raw.sensitiveSetName,
            isDisabled: '1'
          })
          break
        case 'query':
          this.linkToRuleConfig('config', {
            ruleSetId: raw.id,
            projectName: raw.projectName,
            sensitiveSetName: raw.sensitiveSetName,
            isDisabled: '1',
            isDefaultTemplate: this.isOptionAuth(raw) ? '0' : '1',
            defaultSetId: raw.defaultSetId
          })
          break
        case 'edit':
          this.linkToRuleConfig('edit', {
            ruleSetId: raw.id,
            projectName: raw.projectName,
            sensitiveSetName: raw.sensitiveSetName,
            isDisabled: '1',
            isDefaultTemplate: this.isOptionAuth(raw) ? '0' : '1',
            defaultSetId: raw.defaultSetId
          })
          break
        case 'delete':
          this.handleDelete(raw)
      }
    },

    isOptionAuth (raw) {
      return this.getUser.userId === raw.createrId
    },

    linkToRuleConfig (option, query) {
      this.$router.push({
        path: `/protectiveNet/sensitiveWordSet/customConfig/${option}`,
        query: { query: encodeURIComponent(JSON.stringify(query)) }
      })
    },

    handleDelete (row) {
      this.$confirm(
        this.$t('ruleConfigure.confirmDelete'),
        this.$t('ruleConfigure.tipTitle'),
        {
          distinguishCancelAndClose: true,
          confirmButtonText: this.$t('common.confirm'),
          cancelButtonText: this.$t('common.cancel')
        }
      ).then(async () => {
        let result = await deleteSensitiveRuleSet(
          row.id,
          row.projectName
        )
        this.getSensitiveSetList()
        result.code === 200 &&
          this.$message({ type: 'success', message: result.message })
      })
    },

    handFilleter () {
      this.formInfo.pageNum = 1
      this.getSensitiveSetList()
    },

    sizeChange (val) {
      this.formInfo.pageSize = val
      this.handFilleter()
    },

    currentChange (val) {
      this.formInfo.pageNum = val
      this.getSensitiveSetList()
    },

    getSensitiveSetList () {
      this.loading = true
      getSensitiveSets(this.formInfo).then(res => {
        const { code, result } = res
        if (code === 200) {
          this.dataList = result
        } else {
          this.dataList = []
          this.total = 0
        }
        this.loading = false
      }).catch(() => {
        this.loading = false
      })
    },

    async getCommunity () {
      try {
        this.projectList = []
        let { result } = await communityAndDomain()
        this.isAdmin = !!result
        if (!result) {
          // 获取登录用户信息
          let domainList = getRoleCommunity()

          domainList.forEach(item => {
            this.projectList = [...this.projectList, ...item.projectList]
          })
        } else {
          result.forEach(item => {
            if (!this.projectList.includes(item.projectName)) {
              this.projectList.push(item.projectName)
            }
          })
        }
        this.projectList.sort((a, b) => {
          if (a.toUpperCase() < b.toUpperCase()) {
            return 1
          }
          if (a.toUpperCase() > b.toUpperCase()) {
            return -1
          }
          return 0
        })
        if (this.$route.params.id) {
          this.formInfo.projectName = this.$route.params.id
        } else {
          this.formInfo.projectName = this.projectList[0]
        }
        this.getSensitiveSetList()
      } catch (error) {
        throw new Error(error)
      }
    }
  }
}
</script>
