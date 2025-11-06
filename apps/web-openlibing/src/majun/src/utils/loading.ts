let loadingInstance: any = null;

interface DeleteOption {
  id: any;
  tipMessage: string;
  deleteCb(id: any): any;
}

export function loading() {}

export function closeLoading() {
  // 使用Element loading-start 方法
  loadingInstance && loadingInstance.close();
}

export function LoadingService() {}
export function CloseLoadingService() {}
export function loadMore(
  el: HTMLElement,
  callback: Function,
  step: number = 50,
) {
  // scrollTop就是触发滚轮事件时滚轮的高度
  let scrollTop = el.scrollTop;
  // 变量windowHeight是可视区的高度
  let clientHeight = el.clientHeight;
  // 变量scrollHeight是滚动条的总高度
  let scrollHeight = el.scrollHeight;
  // 判断滚动条是否到底部
  if (scrollTop + clientHeight > scrollHeight - step) {
    // 加载数据
    callback && callback();
  }
}

export function messageTip(type: string, message: string) {}
export function deleteTip({ id, tipMessage, deleteCb }: DeleteOption) {
  return new Promise((resolve, reject) => {});
}
