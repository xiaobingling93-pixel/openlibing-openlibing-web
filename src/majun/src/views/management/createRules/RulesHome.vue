<template>
  <div class="box-card">
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane
        :label="$t('ruleConfigure.ruleSetEntry')"
        name="RulesList"
      ></el-tab-pane>
      <el-tab-pane :label="$t('ruleConfigure.rule')" name="Rules"></el-tab-pane>
      <el-tab-pane :label="$t('ruleConfigure.CompilationClassRules')" name="CompileRules"></el-tab-pane>
    </el-tabs>

    <component :is="currentCom"></component>
  </div>
</template>
<script>
import RulesList from './children/RulesList.vue'
import Rules from './children/Rules.vue'
import CompileRules from './children/CompileRules.vue'
export default {
  name: 'RulesHome',

  data () {
    return {
      activeName: 'RulesList',
      currentCom: 'RulesList'
    }
  },
  watch: {
    $route: {
      immediate: true,
      deep: true,
      handler (route) {
        let { activeName } = route.query
        if (activeName) {
          this.activeName = activeName
          this.currentCom = activeName
        } else {
          this.activeName = 'RulesList'
          this.currentCom = 'RulesList'
        }
      }
    }
  },
  components: {
    RulesList,
    Rules,
    CompileRules
  },
  mounted () {},
  methods: {
    handleClick (tab) {
      let { name } = tab
      this.currentCom = name
      if (name === 'RulesList') {
        this.$router.push({
          path: this.$route.path
        })
      } else {
        this.$router.push({
          path: this.$route.path,
          query: { activeName: name }
        })
      }
    }
  }
}
</script>
<style lang="less" scoped>
.box-card{
  height: 100%;
}
</style>
