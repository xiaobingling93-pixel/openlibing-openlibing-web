const InspectionRouterList = [
    {
        path: 'inspection/:project?/:repo?/:branch?',
        name: 'inspection',
        component: () => import('../views/InspectionCenter/index.vue'),
        meta: {
            title: '检测中心',
            noKeepAlive: true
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
    },
    {
        path: 'inspection-editor/antipoisoning/editor',
        name: 'inspectionEditorAnti',
        meta: {
            title: '检测中心',
            noKeepAlive: true
        },
        component: () => import('../views/InspectionCenter/Antipoison/EditorCodeCheck.vue'),
    },
]
export default InspectionRouterList