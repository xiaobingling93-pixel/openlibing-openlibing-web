import softWareCompent from '@/sca/src/api/softWareCompent'
import systemConfigAPI from '@/sca/src/api/systemConfigAPI'
import systemConfiguration from '@/sca/src/api/systemConfiguration'
import store from '@/sca/src/store'
import getPageTitle from '@/sca/src/utils/get-page-title'
import util from '@/sca/src/utils/UtilCompent'
import Cookies from 'js-cookie'
import NProgress from 'nprogress' // progress bar
import 'nprogress/css/nprogress.css' // progress bar style
import router from './router'

NProgress.configure({ showSpinner: false }) // NProgress Configuration

function getSystemConfigCallBack() {
  systemConfigAPI.queryNotificateStatics({ type: 'confirm' }).then((res) => {
    store.dispatch('user/setExamineStatistics', res.data)
  })
  systemConfigAPI.queryConfirmPathEXaminSts().then((res) => {
    store.dispatch(
      'user/setExaminConfirmPathStatis',
      (res && res.data && res.data.laber === 'true') || false
    )
  })
}
function hasPermission(auth) {
  return store.state.user.allPermission.includes(auth)
}
async function getCurrentUserInfor() {
  if (util.getUrlFieldValue('csrf')) {
    const csrf = util.getUrlFieldValue('csrf')

    store.commit('user/SET_CSRF_TOKEN', csrf)
  }

  // await systemConfigAPI.getCsrfToken()

  // 获取链接上是否带有参数authentication的值
  if (util.getUrlFieldValue('authentication')) {
    const authentication = util.getUrlFieldValue('authentication')

    // 去除链接带有的authentication的值避免外泄
    if (window.location.search) {
      const oldUrl = window.location.href
      const new1 = oldUrl.substring(0, oldUrl.indexOf('?'))
      const new2 = oldUrl.substring(oldUrl.indexOf('#/'))
      const newUrl = new1 + new2
      window.location.href = newUrl
    }
    store.dispatch('user/setAuthToken', authentication)
  }

  if (!store.getters.authToken && !Cookies.get('authentication')) {
    return
  }
  await systemConfigAPI.getCsrfToken()

  // 获取当前登录的用户信息
  softWareCompent.queryCurrentUser().then((res) => {
    if (res.data) {
      store.dispatch('user/setUser', res.data)
      getSystemConfigCallBack()
    } else {
      store.dispatch('user/setUser', {})
    }
  })
}
async function getPermission() {
  // 获取权限接口
  softWareCompent.userAuthority().then((res) => {
    const datas = (res && res.data) || []
    let supers = {}

    // 获取超管权限
    if (!util.isEmptyValue(datas)) {
      for (let i = 0; i < datas.length; i++) {
        if (datas[i].code === 'super_admin') {
          supers = datas[i].laber
          store.dispatch('user/setSuperAdmins', supers)
          break
        }
      }
    }
  })
  const { data } = await systemConfiguration.getPermission()
  await store.dispatch('user/setAllPermission', data || [])
}

// 获取缓存信息判断
function getexternalInterface(to, from) {
  return (Cookies.get('authentication') || store.getters.authToken) &&
  to.name === 'componentAnalysis' &&
  ['/', '/componentAnalysis'].includes(from.path) &&
  sessionStorage.getItem('externalInterface')
}
router.beforeEach(async(to, from, next) => {
  if (from.fullPath === '/') {
    // 提供的对外看板直接进入则需要缓存路由地址并支持登录验证后重定向到对应地址
    if (to.name === 'personalScandTaskInfor') {
      sessionStorage.setItem('externalInterface', to.fullPath)
    }

    // 如果更改路由地址需要去除重定向的缓存信息
    if (to.name !== 'componentAnalysis' || (to.fullPath && to.fullPath.indexOf('from=majun'))) {
      sessionStorage.removeItem('externalInterface')
    }

    await getCurrentUserInfor()
    await getPermission()
  }
  if (from.name !== to.name) {
    NProgress.start()
  }
  if (!to.meta.auth || hasPermission(to.meta.auth)) {
    if (getexternalInterface(to, from)) {
      const getExternalPath = sessionStorage.getItem('externalInterface')
      sessionStorage.removeItem('externalInterface')
      next({
        path: getExternalPath,
        replace: true
      })
    } else {
      next()
    }
  } else {
    next(
      {
        path: '/componentAnalysis',
        replace: true
      }
    )
  }

  // set page title
  document.title = getPageTitle(to.meta.title)
  NProgress.done()
})

router.afterEach(() => {
  // finish progress bar
  NProgress.done()
})
