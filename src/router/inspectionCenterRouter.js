const InspectionRouterList = [
    {
        path: 'inspection/:project?/:repo?/:branch?',
        name: 'inspection',
        component: () => import('../views/InspectionCenter/index.vue'),
        meta: {
            title: '检测中心',
        },
    },
    {
        path: 'inspection/editor',
        name: 'inspectionEditor',
        meta: {
            title: '检测中心',
            noKeepAlive: true
        },
        component: () => import('../views/InspectionCenter/Codecheck/EditorCodeCheck.vue'),
        children: [
            {
                path: 'basic-info/:project/:repo',
                name: 'inspectionBasicInfo',
                meta: {
                    title: '检测中心',
                    pathName: '基本信息',
                    noKeepAlive: true
                },
                component: () => import('../views/InspectionCenter/Codecheck/editorChildren/BasicInformation.vue')
            },
            {
                path: 'ruleSet/:project/:repo',
                name: 'inspectionRuleSet',
                meta: {
                    title: '检测中心',
                    pathName: '规则集',
                    noKeepAlive: true

                },
                component: () => import('../views/InspectionCenter/Codecheck/editorChildren/RuleSetEditor.vue')
            },
            {
                path: 'ignoreFile/:project/:repo',
                name: 'inspectionIgnoreFile',
                meta: {
                    title: '检测中心',
                    pathName: '忽略文件',
                    noKeepAlive: true
                },
                component: () => import('../views/InspectionCenter/Codecheck/editorChildren/IgnoreFile.vue')
            },
            {
                path: 'advancedOptions/:project/:repo',
                name: 'inspectionAdvancedOptions',
                meta: {
                    title: '检测中心',
                    pathName: '规则集',
                    noKeepAlive: true
                },
                component: () => import('../views/InspectionCenter/Codecheck/editorChildren/AdvancedOptions.vue')
            }
        ]
    },
    {
        path: 'inspection-editor/antipoisoning/:taskName/:repo/:branch',
        name: 'inspectionEditorAnti',
        meta: {
            title: '检测中心',
            isShowCommunity: false
        },
        component: () => import('../views/InspectionCenter/Antipoison/EditorCodeCheck.vue'),
        children: [
            {
                path: 'basic-info/:repoId',
                name: 'inspectionBaseInfoAnti',
                meta: {
                    title: '检测中心',
                    pathName: '基本信息',
                    noKeepAlive: true
                },
                component: () => import('../views/InspectionCenter/Antipoison/editorChildren/BasicInformation.vue')
            },
            {
                path: 'ruleSet/:repoId',
                name: 'inspectionRuleSetAnti',
                meta: {
                    title: '检测中心',
                    pathName: 'AntiPoison规则集',
                    noKeepAlive: true
                },
                component: () => import('../views/InspectionCenter/Antipoison/editorChildren/RuleSetEditor.vue')
            }
        ]
    },
]
export default InspectionRouterList