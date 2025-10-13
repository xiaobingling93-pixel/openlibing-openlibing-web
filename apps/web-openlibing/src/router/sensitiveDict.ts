const SensitiveDictHome = () => import('../views/SensitiveDict/SensitiveDictHome.vue');
const SensitiveConfig = () => import('../views/SensitiveDict/CustomRuleConfig.vue');


export default [
  // 敏感词集 - 敏感词集
  {
    path: 'sensitiveDict',
    name: 'sensitiveDict',
    component: SensitiveDictHome,
    meta: {
      title: '敏感词集',
      noKeepAlive: true,
      auth: 'sensitive_rule_set_config',
    },
  },

  // 敏感词集 - 敏感词
  {
    path: 'sensitiveWord',
    name: 'sensitiveWord',
    component: SensitiveDictHome,
    meta: {
      title: '敏感词集',
      noKeepAlive: true,
      auth: 'sensitive_rule_set_config',
    },
  },

  // 敏感词集 - 敏感词配置
  {
    path: 'sensitiveCfg/:option',
    name: 'sensitiveCfg',
    component: SensitiveConfig,
    meta: {
      title: '敏感词集',
      noKeepAlive: true,
      auth: 'sensitive_rule_set_config',
    },
  },
]
