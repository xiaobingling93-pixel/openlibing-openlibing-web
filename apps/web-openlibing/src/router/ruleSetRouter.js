const PoisoningRule = () => import('../views/RuleSetDirectory/PoisoningRule/RulesHome.vue');
const ruleSetRouter = [
    {
        path: 'poisoningRule',
        name: 'poisoningRule',
        component: PoisoningRule,
        meta: {
            title: '防投毒规则集',
            auth: 'majun_poisoning_rule',
            noKeepAlive: true,
        },
    },
    {
        path: 'poisoningRuleset/customConfig/:option',
        name: 'poisoningRuleConfig_protectiveNet',
        meta: {
            title: '防投毒规则集',
            noKeepAlive: true,
        },
        component: () => import('@/views/RuleSetDirectory/PoisoningRule/children/CustomRuleConfig.vue')
    },
    {
        path: 'ruleConfigure',
        name: 'rule',
        meta: {
            title: '规则集',
            auth: 'majun_rule',
            noKeepAlive: true,
        },
        component: () => import('../views/RuleSetDirectory/CodeCheckRule/RulesHome.vue')
    },
    {
        path: 'protectiveNet/ruleset/customConfig/:option',
        name: 'ruleConfig_protectiveNet',
        meta: {
            title: '规则集',
            noKeepAlive: true,
        },
        component: () => import('../views/RuleSetDirectory/CodeCheckRule/children/CustomRuleConfig.vue')
    },
]

export default ruleSetRouter