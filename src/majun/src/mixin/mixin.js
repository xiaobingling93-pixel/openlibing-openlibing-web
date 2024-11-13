import { mapActions, mapGetters, mapState } from 'pinia'
import { menu, asideMenu } from '@/majun/src/mock/data'
import { getDomain } from '@/majun/src/api/system'
import { 
  getUserPermission,
  getServiceModuleSelect,
  getFeedbackById,
  getDetailUnresolvedNum,
  getPlatformReleaseInfo
} from '@/majun/src/api/home'
import { vulnerabilityView } from '@/majun/src/api/apiConfig'
import request from '@/majun/src/api/interceptor.ts'
import storage from '@/majun/src/judge/storage'
import { windowOpenNewTab } from '@/majun/src/utils/until'
let timestap
function auxiliaryFn (key, keya) {
  let keyA = key ? key.toUpperCase() : ''
  let keyB = keya ? keya.toUpperCase() : ''
  if (keyA > keyB) {
    return 1
  }
  if (keyA < keyB) {
    return -1
  }
  return 0
}
function filterData (arr, allData) {
  return arr.filter(item => {
    if (item.children) {
      item.children = filterData(item.children, allData)
      if (!item.children.length) {
        return false
      }
    }
    if (item.auth) {
      return allData.includes(item.auth)
    } else {
      return true
    }
  })
}

const globalMethods = {
  computed: {
  },
  methods: {
    getUser: () => {},
    getRenameList: () => {},
    getVersionShow: () => {},
    addLogGlobal: () => {},
    setVersionShow: {},
    setIssueCount: {},
    sortGlobal (options = []) {
      return options.sort((pre, cur) => pre.length - cur.length)
    },
    sortLetterGlobal (options = [], key) {
      let result = []
      if (options && options.length) {
        result = options.sort((pre, cur) => {
          if (Object.prototype.toString.call(pre) === '[object object]') {
            return auxiliaryFn(pre.key, cur.key)
          } else {
            return !key && auxiliaryFn(pre, cur)
          }
        })
      }

      return result
    },

    renameProjectName (projectName) {
      return this.getRenameList[projectName] || projectName
    },
    setOptions (data) {
      this.$refs.table.setOptions(data)
    },
    getOptions (info, queryType,customOption) {
      const currentTimestap = Date.now()
      timestap = currentTimestap
      const data = {
        organization: this.formInline.community,
        queryField: info.queryField,
        pageSize: info.pageSize,
        pageNum: info.pageNum,
        screeningData: info.searchInfo,
        queryType,
        ...customOption
      }
      request({
        method: 'post',
        url: `${vulnerabilityView}/cve-repair/get-cve-screeningData`,
        data,
        headers: { hide: true }
      }).then(({ result }) => {
        // 判断是否最新请求
        if (timestap === currentTimestap) {
          result.type = info.prop
          this.setOptions(result)
        }
      })
    },
    get (url, cb) {
      var httpRequest = new XMLHttpRequest()
      httpRequest.open('GET', url, true)
      httpRequest.send()
      httpRequest.onreadystatechange = function () {
        if (httpRequest.readyState === 4 && httpRequest.status === 200) {
          var json = httpRequest.responseText
          cb(json)
        }
      }
    },
    // 获取服务模块下拉选数据
    async getServiceModules () {
      const result = await getServiceModuleSelect()
      const data = result.result.length && result.result.map(item => {
        return {
          name: item,
          value: item
        }
      })
      return data
    },

    // 根据id查询服务单详情数据
    async getFeedbackById (id) {
      const result = await getFeedbackById(id)
      if (result && result.code === 200) {
        return result.result
      } else {
        return {}
      }
    },
    goToHelpCenterPoisoning (query, type) {
      const id = storage.isProductEnvironment()
        ? '6438f0c1e0e8cf5e9a9c364e' // 生产上文档id
        : '64391e8e3ab3654c655731ae'// beta上文档id
      const { href } = this.$router.resolve({
        path: `/documentation/${id}`,
        query
      })
      windowOpenNewTab(href, type)
    },

    // 门禁/每日检查获取未解决问题数
    getUnresolvedNum(type) {
      const { uuid, taskid, id } = this.$route.params
      const param = this.isIncrement ? {
          type,
          uuid,
          taskId: taskid
        } : {
          type,
          summaryId: id
        }
      getDetailUnresolvedNum(param).then(res => {
        if(res.code === 200) {
          const { fossNum, codeNum, sensitiveNum } = res.result
          this.setIssueCount({
            codeNum,
            sensitiveNum,
            fossNum
          })
        } else {
          this.setIssueCount({
            codeNum: 0,
            sensitiveNum: 0,
            fossNum: 0
          })
        }
      })
    },
    // 平台发布--获取专家列表
    async getPlatformExpertList (projectId) {
      const url = '/publish/review/getReviewExperts'
      const param = {
        projectName: projectId
      }
      const res = await getPlatformReleaseInfo(url, 'POST', {}, param)
      if (res.code === 200 && res.result.length) {
        return res.result
      } else {
        return []
      }
    },
  }
}
const userInfo = {
  methods: {
    setUser: () => {},
    formatPermissions (repoPermissions) {
      let data = repoPermissions.permissions
      let set = new Set(data)
      let permissions = Array.from(set)
      const menus = filterData(menu, permissions)
      const asideMenus = filterData(asideMenu, permissions)
    },
    async setPermissions () {
      const permissData = await getUserPermission()
      this.formatPermissions(permissData.result)
    }
  }
}
const rename = {
  methods: {
    setRenameList: () => {},
    async getDomain () {
      const {
        result: { projectDomainModels }
      } = await getDomain({})
      const obj = {}
      projectDomainModels.forEach(
        item => (obj[item.projectName] = item.communityAlias)
      )
      this.setRenameList(obj)
    }
  }
}
export { globalMethods, userInfo, rename }
