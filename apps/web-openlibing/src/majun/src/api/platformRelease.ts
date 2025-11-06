import request from './interceptor';
import { type AxiosPromise } from 'axios';
import { platformRelease } from './apiConfig';

// 获取LTS评审单列表
export function getLtsReviewList(data: any): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsBaseInfo/getLtsReviewList`,
    method: 'post',
    data,
  });
}

// 新建/修改LTS评审单
export function addOrModifyLtsReview(
  data: any,
  flag: string,
): AxiosPromise<any> {
  const url = flag === 'add' ? 'addLtsReview' : 'modifyLtsReview';
  return request({
    url: `${platformRelease}/publish/ltsBaseInfo/${url}`,
    method: 'post',
    data,
  });
}

// 获取LTS评审单详情
export function getLtsReviewByReviewId(reviewId: string): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsBaseInfo/getLtsReviewByReviewId`,
    method: 'post',
    params: { reviewId },
  });
}

// 删除LTS评审单
export function deleteLtsReview(reviewId: string): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsBaseInfo/deleteLtsReviewByReviewId`,
    method: 'post',
    params: { reviewId },
  });
}

// 转测信息 - 轮次 - 查询轮次名称列表
export function getRoundName(): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsRound/queryRoundName`,
    method: 'post',
  });
}

// 转测信息 - 轮次 - 查询里程碑列表
export function getRoundMilestoneList(data: any): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsRound/queryRoundMilestoneList`,
    method: 'post',
    data,
    headers: {
      hide: true,
    },
  });
}

// 转测信息 - 轮次 - 查询评审领域
export function getRoundField(roundId: string): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsRound/queryRoundField`,
    method: 'post',
    params: { roundId },
  });
}

// 转测信息 - 轮次 - 查询
export function getRoundList(reviewId: string): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsRound/queryRoundList`,
    method: 'post',
    params: { reviewId },
  });
}

// 转测信息 - 轮次 - 新增/修改
export function addOrUpdateRound(data: any, type: string): AxiosPromise<any> {
  const url = type === 'add' ? 'addRound' : 'updateRound';
  return request({
    url: `${platformRelease}/publish/ltsRound/${url}`,
    method: 'post',
    data,
  });
}

// 转测信息 - 轮次 - 查询轮次详情
export function getRoundDetailByRoundId(roundId: string): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsRound/queryRoundDetail`,
    method: 'post',
    params: { roundId },
  });
}

// 转测信息 - 轮次 - 删除轮次
export function deleteRoundByRoundId(roundId: string): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsRound/deleteRound`,
    method: 'post',
    params: { roundId },
  });
}

// 转测信息-添加安全扫描
export function addRoundScan(data: any): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsSafeScan/addRoundScan`,
    method: 'post',
    data,
  });
}

// 转测信息-删除安全扫描
export function deleteRoundScanByRoundId(roundId: string): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsSafeScan/deleteRoundScan`,
    method: 'post',
    params: { roundId },
  });
}

// 转测信息-查询安全扫描详情
export function getRoundScanDetails(roundId: string): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsSafeScan/queryRoundScanDetails`,
    method: 'post',
    params: { roundId },
  });
}

// 转测信息 - 版本问题解决率 - 查询解决率
export function getProblemSolveSum(roundId: string): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsRound/queryProblemSolveSum`,
    method: 'post',
    params: { roundId },
  });
}

// 转测信息 - 版本问题解决率 - 查询列表
export function getProblemSolveList(data: any): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsRound/queryProblemSolveList`,
    method: 'post',
    data,
  });
}

// 转测信息 - 构建健康指标度 - 查询列表
export function getHealthIndicators(roundId: string): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsReviewItem/queryBuildingHealthResultList`,
    method: 'post',
    params: { roundId },
  });
}

// 转测信息 - 构建健康指标度 - 保存列表
export function saveHealthIndicators(data: any): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsReviewItem/submitBuildingHealthResultList`,
    method: 'post',
    data,
  });
}

// 转测信息 - AT通过率100% - 查询列表
export function getAtPassRate(roundId: string): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsReviewItem/queryAtTestResultList`,
    method: 'post',
    params: { roundId },
  });
}

// 转测信息 - AT通过率100% - 保存列表
export function saveAtPassRate(data: any): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsReviewItem/submitAtTestResultList`,
    method: 'post',
    data,
  });
}

// sig组 -- 获取左侧列表数据
export function getReviewSigs(data: any): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsBaseInfo/getLtsReviewSigs`,
    method: 'post',
    data,
  });
}

// sig组 -- 添加/修改数据
export function addOrUpdateSig(data: any, type: string): AxiosPromise<any> {
  const url = type === 'add' ? 'addLtsReviewSig' : 'modifyLtsReviewSig';
  return request({
    url: `${platformRelease}/publish/ltsBaseInfo/${url}`,
    method: 'post',
    data,
  });
}

// sig组 -- 删除数据
export function deleteSig(sigId: string): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsBaseInfo/deleteLtsReviewSigById`,
    method: 'post',
    params: { sigId },
  });
}

// sig成员 -- 获取列表表格数据
export function getSigMembers(data: any): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsBaseInfo/getLtsReviewSigMembers`,
    method: 'post',
    data,
  });
}

// sig成员 -- 添加/修改表格数据
export function addOrUpdateSigMembers(
  data: any,
  type: string,
): AxiosPromise<any> {
  const url =
    type === 'add' ? 'addLtsReviewSigMember' : 'modifyLtsReviewSigMember';
  return request({
    url: `${platformRelease}/publish/ltsBaseInfo/${url}`,
    method: 'post',
    data,
  });
}

// sig成员 -- 删除表格数据
export function deleteSigMembers(sigMemberId: string): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsBaseInfo/deleteLtsReviewSigMemberById`,
    method: 'post',
    params: { sigMemberId },
  });
}

// 评审领域 -- 获取左侧列表数据
export function getReviewFileds(): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsBaseInfo/getLtsReviewFields`,
    method: 'post',
  });
}

// 评审领域 -- 获取列表表格数据
export function getReviewFieldItems(data: any): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsBaseInfo/getLtsReviewFieldItems`,
    method: 'post',
    data,
  });
}

// 评审领域 -- 修改表格数据
export function updateReviewFieldItem(data: any): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/ltsBaseInfo/modifyLtsReviewFieldItem`,
    method: 'post',
    data,
  });
}

// update - 获取多架构评审单列表
export function getMultiArchReviewList(data: any): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/manyframeworkrelease/queryManyFrameworkReviewsList`,
    method: 'post',
    data,
  });
}

// update - 新建/修改多架构评审单
export function addOrModifyMultiArchReview(
  data: any,
  flag: string,
): AxiosPromise<any> {
  const url =
    flag === 'add' ? 'addManyFrameworkReviews' : 'updateManyFrameworkReviews';
  return request({
    url: `${platformRelease}/publish/manyframeworkrelease/${url}`,
    method: 'post',
    data,
  });
}

// update - 获取多架构评审单详情
export function getMultiArchReviewByReviewId(id: string): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/manyframeworkrelease/queryManyFrameworkReviewsDetail`,
    method: 'post',
    params: { id },
  });
}

// update - 删除多架构评审单
export function deleteMultiArchReview(ids: string): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/manyframeworkrelease/deleteManyFrameworkReviews`,
    method: 'post',
    params: { ids },
  });
}

//update - 多架构评审单详情 - cve&bugfix - 获取表头筛选数据
export function getMultiArchCveAndBugfixOptions(data: any): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/manyframeworkrelease/queryCveAndBugfixHeader`,
    method: 'post',
    data,
    headers: {
      hide: true,
    },
  });
}

//update - 多架构评审单详情 - cve&bugfix - 获取列表数据
export function getMultiArchCveAndBugfixData(data: any): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/manyframeworkrelease/queryCveAndBugfix`,
    method: 'post',
    data,
  });
}

//update - 软件发布列表数据
export function getReviewList(data: any): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/review/getReviews`,
    method: 'post',
    data,
    headers: {
      hide: true,
    },
  });
}

//update - 多架构评审单详情 - cve&bugfix弹窗 - 获取列表数据
export function getCveAndBugfixDatas(data: any): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/review/queryCveAndBugfix`,
    method: 'post',
    data,
  });
}

//update - 多架构评审单详情 - cve&bugfix弹窗 - 保存数据
export function saveCveAndBugfixDatas(data: any): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/manyframeworkrelease/saveCveAndBugfix`,
    method: 'post',
    data,
  });
}

//update - 多架构评审单详情 - cve&bugfix弹窗 - 获取表头筛选数据
export function getCveAndBugfixOptions(data: any): AxiosPromise<any> {
  return request({
    url: `${platformRelease}/publish/review/queryCveAndBugfixHeader`,
    method: 'post',
    data,
    headers: {
      hide: true,
    },
  });
}
