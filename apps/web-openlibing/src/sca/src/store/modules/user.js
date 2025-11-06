import { getToken, setToken } from '@/sca/src/utils/auth';

const state = {
  token: '',
  authToken: '',
  csrfToken: '',
  userInfo: {},
  isThirdPart: false,
  versionName: '',
  superAdmins: {},
  allPermission: [],
  examineStatistics: {},
  examineConfirmPathStatus: false,
  communityOpts: [],
  community: '',
  repoOpts: [],
  repository: '',
  chooseGitObject: '',
};

const mutations = {
  SET_CSRF_TOKEN: (state, token) => {
    state.csrfToken = token;
  },
  SET_TOKEN: (state, token) => {
    state.token = token;
  },
  SET_AUTH_TOKEN: (state, token) => {
    state.authToken = token;
    document.cookie = 'authentication=' + token;
  },
  SET_USERINFO: (state, userInfo) => {
    state.userInfo = userInfo;
  },
  SET_ISTHIRDPART: (state, status) => {
    state.isThirdPart = status;
  },
  SET_VERSIONNAME: (state, name) => {
    state.versionName = name;
  },

  // 管理员权限的集合
  SET_SUPER_ADMIN: (state, list) => {
    state.superAdmins = list;
  },
  SET_ALL_PERMISSION: (state, list) => {
    state.allPermission = list;
  },

  // 审核信息统计数量
  SET_EXAMINE_STATISTICS: (state, data) => {
    state.examineStatistics = data;
  },
  SET_EXAMINE_CONFIRM_PATH_STATUS: (state, status) => {
    state.examineConfirmPathStatus = status;
  },

  // 社区仓库信息
  SET_REPO_INFO: (state, status) => {
    Object.assign(state, status);
  },
};

const actions = {
  gettoken({ commit }) {
    getToken().then((response) => {
      const data = response && response.data;
      commit('SET_TOKEN', data.token);
      setToken(data.token);
    });
  },

  setUser({ commit }, userInfo) {
    commit('SET_USERINFO', userInfo);
  },
  setToken({ commit }, token) {
    commit('SET_TOKEN', token);
  },
  setAuthToken({ commit }, token) {
    commit('SET_AUTH_TOKEN', token);
  },
  setIsThirdPart({ commit }, status) {
    commit('SET_ISTHIRDPART', status);
  },
  setversionName({ commit }, name) {
    commit('SET_VERSIONNAME', name);
  },

  // 管理员权限的集合
  setSuperAdmins({ commit }, lists) {
    commit('SET_SUPER_ADMIN', lists);
  },
  setAllPermission({ commit }, lists) {
    commit('SET_ALL_PERMISSION', lists);
  },

  // 审核信息统计
  setExamineStatistics({ commit }, datas) {
    commit('SET_EXAMINE_STATISTICS', datas);
  },

  // 确认路径是否需要审核
  setExaminConfirmPathStatis({ commit }, status) {
    commit('SET_EXAMINE_CONFIRM_PATH_STATUS', status);
  },
  setRepoInfo: ({ commit }, status) => {
    commit('SET_REPO_INFO', status);
  },
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
};
