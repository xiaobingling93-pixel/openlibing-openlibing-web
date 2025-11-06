import util from '@/sca/src/utils/UtilCompent';
export function windowOpenNewTab(url, targer) {
  if (!isExternalLink(url)) {
    const href = util.isProductEnviromment();
    safeOpen(
      href + '/intermediate?' + 'url=' + encodeURIComponent(url),
      targer,
    );
  } else {
    safeOpen(url, targer);
  }
}

export function isExternalLink(href) {
  const safeUrl = ['majun.osinfra.cn'];
  const currentPath = window.location.origin;
  const absoluteUrl = new URL(href, window.location);
  return (
    safeUrl.includes(absoluteUrl.origin) || absoluteUrl.origin === currentPath
  );
}

export function safeOpen(url, targer) {
  const newWin = window.open(url, targer || '_blank');
  newWin.opener = null;
}
