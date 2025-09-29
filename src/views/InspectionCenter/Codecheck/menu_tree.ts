const menuItem = [
  {
    menu: 'basicInfo',
    name: 'inspection.basiceInfor',
    component: 'BasicInformation'
  },
  {
    menu: 'ruleSet',
    name: 'inspection.ruleSetEditor',
    canHandle: 'codecheckTaskId',
    component: 'RuleSetEditor'
  },
  {
    menu: 'ignoreFile',
    name: 'ruleConfigure.IgnoringFiles',
    component: 'IgnoreFile'
  }
]

export { menuItem }
