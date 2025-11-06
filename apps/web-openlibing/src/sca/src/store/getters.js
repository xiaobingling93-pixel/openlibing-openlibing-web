const getters = {
  token: (state) => state.user.token,
  authToken: (state) => state.user.authToken,
  userInfo: (state) => state.user.userInfo, // 用户信息
  selectObject: (state) => state.softWareSelectInfor.selectObject,
  isThirdPart: (state) => state.user.isThirdPart, // 是否被第三方嵌套
  versionName: (state) => state.user.versionName,
  superAdmins: (state) => state.user.superAdmins, // 超级管理员权限集合
  allPermission: (state) => state.user.allPermission,
  examineStatistics: (state) => state.user.examineStatistics, // 审核统计数量
  examineConfirmPathStatus: (state) => state.user.examineConfirmPathStatus, // 路劲确认是否需要审核
  communityOpts: (state) => state.user.communityOpts,
  community: (state) => state.user.community,
  repoOpts: (state) => state.user.repoOpts,
  repository: (state) => state.user.repository,
  chooseGitObject: (state) => state.user.chooseGitObject,
};
export default getters;
