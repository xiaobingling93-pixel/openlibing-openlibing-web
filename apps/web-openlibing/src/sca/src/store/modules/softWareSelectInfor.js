const state = {
  selectObject: {},
};

const mutations = {
  SELECT_OBJECT: (state, selectInfor) => {
    state.selectObject = selectInfor;
  },
};

const actions = {
  selectObject({ commit }, selectInfor) {
    commit('SELECT_OBJECT', selectInfor);
  },
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
};
