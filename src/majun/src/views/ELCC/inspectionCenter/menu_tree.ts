const menuItem = [
  {
    path: '/inspection/editor/basic-info',
    name: 'inspection.basiceInfor'
  },
  {
    path: '/inspection/editor/ruleSet',
    name: 'inspection.ruleSetEditor',
    canHandle: 'codecheckTaskId'
  },
  {
    path: '/inspection/editor/ignoreFile',
    name: 'ruleConfigure.IgnoringFiles'
    // canHandle: 'compileTaskId'
  },
  {
    path: '/inspection/editor/advancedOptions',
    name: 'ruleConfigure.AdvancedOptions',
    canHandle: 'compileTaskId'
  }
]

export { menuItem }
