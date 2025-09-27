<template>
  <div class="rule-list-container">
    <div class="rule-list-head">
      <div />
      <div class="operat-button">
        <el-button
          v-if="canHandle('sensitive_rule_set_add')"
          type="primary"
          @click="handleDialog({ option: 'add' })"
        >
          <el-icon><Plus /></el-icon>&nbsp;{{ $t('ruleConfigure.addRulseSet') }}
        </el-button>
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
import { Plus } from '@element-plus/icons-vue'
import { mapState } from 'pinia'
import { useAppStore } from '@/stores/app.ts'
import { apiClientInstant } from '@/api/api.ts'
import RuleTable from './RuleTable'
import { SENS_RULES_MOD_SET } from '@/api/url.ts'
// import { getRoleCommunity } from '@/utils/common'
// import {
//   getSensitiveSets,
//   deleteSensitiveRuleSet
// } from '@/api/ruleSet'
// import { communityAndDomain } from '@/api/system'
// import Empty from '@/components/Empty.vue'
// import MyDialog from '@/components/myDialog.vue'

// renameProjectName 方法就是取映射： obj[item.projectName] = item.communityAlias

export default {
  name: 'RulesList',
  data () {
    return {
      dataList: [],
      formInfo: {},
      projectList: [],
      loading: false,
      total: 0
    }
  },

  components: { RuleTable, Plus },

  computed: {
    // ...mapGetters(['getUser'])
    ...mapState(useAppStore, ['user', 'projectInfo'])
  },

  methods: {
    // async init () {
    //   await this.getCommunity()
    // },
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
      // todo: change to openlibing store judge
      return this.getUser.userId === raw.createrId
    },

    linkToRuleConfig (option, query) {
      this.$emit('show-config', {
        option,
        query: JSON.stringify(query)
      })
      // this.$router.push({
      //   path: `/protectiveNet/sensitiveWordSet/customConfig/${option}`,
      //   query: { query: encodeURIComponent(JSON.stringify(query)) }
      // })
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
        let result = await apiClientInstant.post(
          SENS_RULES_MOD_SET('del'),
          {
            data: {
              id: row.id,
              projectName: row.projectName
            }
          }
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
      console.log([this.projectInfo, this.projectInfo?.projectId]);
      this.loading = true
      apiClientInstant.get(
        SENS_RULES_MOD_SET('query'),
        { params: { projectId: this.projectInfo?.projectId } },
        { disabledLoading: true }
      ).then(res => {
        const { code, data: result } = res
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
    }
  },
  watch: {
    projectInfo: {
      handler: function (nv, ov) {
        if (!nv?.projectId || ov?.projectId === nv.projectId) {
          return
        }
        this.handFilleter()
      },
      deep: true,
      immediate: true
    }
  },
}
</script>

<style scoped lang="less">
.rule-list-container {
  width: 100%;
  height: calc(100% - 80px);
  background-color: #fff;
  border-radius: 4px;
  padding: 16px 0;
}
.rule-list-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
  padding: 0 20px 16px;
  border-bottom: 1px solid #eee;
}
.cl-table {
  height: calc(100% - 67px);
  padding: 0 20px;
}
</style>
