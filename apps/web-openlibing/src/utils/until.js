import xss, { parseAttr } from 'xss';
import { router } from '#/router/index';
import { ElMessage } from 'element-plus';
import dayjs from 'dayjs';
import defaultImgMd from '@/assets/images/common/defaultImgMd.png';
import { GITEE_BASE_URL, GITCODE_BASE_URL, GITHUB_BASE_URL } from '@/assets/js/config.json';
import * as imageConversion from 'image-conversion';
import { useAppStore } from '@/stores/app';

const app = useAppStore();

const whiteLinks = [GITEE_BASE_URL, GITCODE_BASE_URL, GITHUB_BASE_URL];

function sortDataHelper(data, current, length, property, value) {
  for (let j = current + 1; j < length; j++) {
    if (data[j][property] === value) {
      [data[current + 1], data[j]] = [data[j], data[current + 1]];
      current++;
    }
  }

  return current;
}

function sorts(data, property) {
  let length = data.length;

  for (let i = 0; i < length - 1; i++) {
    let currentValue = data[i][property];
    let nextValue = data[i + 1][property];

    if (currentValue !== nextValue) {
      i = sortDataHelper(data, i, length, property, currentValue);
    }
  }

  return data;
}

/**
 * 合并单元格
 * @param {array} data 表格渲染数据
 * @param {array} property 需要合并的属性列名
 * @returns 返回新的表格渲染数据
 */
export function mergeTableRowMethod(data, property) {
  if (!property || property.length === 0) {
    return data;
  }
  data = sorts(data, property[0]);

  property.forEach((p) => {
    let temp = {};
    data = data.map((k, index) => {
      const propertyName = k[p];
      if (Object.keys(temp).length !== 0 && temp.colValue === propertyName) {
        // 判断下一行和上一行的值是否一致
        temp.count++;
        data[temp.index][p + '-expand'].rowspan++;
        k[p + '-expand'] = {
          rowspan: 0,
          colspan: 0,
        };
      } else {
        temp = {
          count: 1,
          index: index,
          colValue: propertyName,
        }; // 记录相同行的次数，第一次出现的下标和合并行的值。
        k[p + '-expand'] = {
          rowspan: 1,
          colspan: 1,
        };
      }
      return k;
    });
  });
  return data;
}

export const offsetDomTop = (element) => {
  const offest = {
    top: 0,
  };
  let _position;

  // 递归获取 offset, 可以考虑使用 getBoundingClientRect
  function getOffset(node, init) {
    // 非Element 终止递归
    if (node.nodeType !== 1) {
      return;
    }
    _position = window.getComputedStyle(node).position;

    // position=static: 继续递归父节点
    if (typeof init === 'undefined' && _position === 'static') {
      getOffset(node.parentNode);
      return;
    }
    offest.top = node.offsetTop + offest.top - node.scrollTop;
    // position = fixed: 获取值后退出递归
    if (_position === 'fixed') {
      return;
    }
    getOffset(node.parentNode);
  }

  getOffset(element, true);
  return offest;
};
export const scrolltoToc = (position) => {
  // scrollTop:设置或获取位于对象最顶端和窗口中可见内容的最顶端之间的距离
  let currTop =
    document.documentElement.scrollTop ||
    window.pageYOffset ||
    document.body.scrollTop;
  currTop += 50;
  let timeId = setInterval(() => {
    currTop += 10;
    // 网页被卷去的高： document.body.scrollTop;
    document.body.scollTop = currTop;
    // document.documentElement.scrollTop(获取或设置滚动条位置)
    document.documentElement.scrollTop = currTop;
    if (currTop >= position) {
      clearInterval(timeId);
    }
  }, 10);
};

// 埋点配置函数
export function furionSetConfig(config) {
  try {
    window.__fr.setConfig(config);
  } catch (e) {}
}

// 外部链接跳转提示
export function goToNotice(url, jumpForDownload = false) {
  const resultUrl = router.resolve({
    path: '/jumpIntermediate',
    query: {
      url: encodeURIComponent(url),
      jumpForDownload: jumpForDownload,
    },
  });
  if (!isExternalLink(url)) {
    isTrustDomain(url) ? safeOpen(url) : safeOpen(resultUrl.href);
  } else {
    const windowUrl = new URL(url);
    router.push(windowUrl.pathname + windowUrl.search);
  }
}

export function isTrustDomain(href) {
  const trustDomains = JSON.parse(localStorage.getItem('trustDomains')) || [];
  const absoluteUrl = new URL(href);
  return trustDomains.includes(absoluteUrl.origin);
}

export function isExternalLink(href) {
  const currentPath = window.location.origin;
  const absoluteUrl = new URL(href, window.location);
  return absoluteUrl.origin === currentPath;
}

export function safeOpen(url, targer) {
  const newWin = window.open(url, targer || '_blank');
  newWin.opener = null;
}

export function safeOpenValidate(url) {
  if (url.includes('@')) {
    ElMessage.error('无效链接：链接中不能包含 @ 符号！');
    return;
  }
  safeOpen(url, '_self');
}

export function validateSafeUrl(url) {
  let result = {
    validate: true,
    message: '',
  };
  const flag = whiteLinks.some((link) => url.trim().startsWith(link));
  if (url.includes('@')) {
    result.message = '无效链接：链接中不能包含 @ 符号！';
    result.validate = false;
  } else if (!flag) {
    result.message = '无效链接：此链接非白名单网站！';
    result.validate = false;
  }
  return result;
}

export const whiteList = {
  ...xss.getDefaultWhiteList(),
  a: ['href'],
  p: ['class'],
  em: ['class'],
  strong: ['class'],
  br: ['class'],
  u: ['class'],
  s: ['class'],
  blockquote: ['class'],
  li: ['class'],
  ol: ['class'],
  ul: ['class'],
  h1: ['class'],
  h2: ['class'],
  h3: ['class'],
  h4: ['class'],
  h5: ['class'],
  h6: ['class'],
  span: ['class'],
  div: ['class'],
  img: ['src', 'class', 'width', 'height', 'alt'],
  b: ['class'],
  strike: ['class'],
  table: ['class', 'border', 'width', 'cellpadding', 'cellspacing', 'bgcolor'],
  tbody: ['class'],
  thead: ['class'],
  tr: ['class', 'bgcolor', 'align'],
  th: ['class', 'bgcolor', 'align'],
  td: ['class', 'bgcolor', 'align', 'rowspan'],
  pre: ['class'],
  code: ['class'],
};

delete whiteList.video;

Object.keys(whiteList).forEach(
  (key) => (whiteList[key] = whiteList[key].filter((i) => i !== 'style')),
);

export const whiteListObj = whiteList;

const xssObj = new xss.FilterXSS({
  stripIgnoreTag: true,
  stripIgnoreTagBody: ['script'],
  whiteList,
  onTagAttr: (tag, name, value = '', isWhiteAttr) => {
    if (!isWhiteAttr) return '';

    if (tag === 'img' && name === 'src') {
      const canPass =
        value.startsWith('data:image/') ||
        value.startsWith(window.location.origin + '/');

      return canPass ? `${name}="${value}"` : '';
    }

    return `${name}="${value}"`;
  },
  onTag: (tag, html) => {
    if (tag === 'a') {
      let href = '';
      let notUrl = false
      parseAttr(html, (name, value) => {
        if (
          name === 'href' &&
          !(value.startsWith('https://') || value.startsWith('http://'))
        ) {
          href = '非法链接';
          notUrl = true;
        }
      });
      if (notUrl) {
        return href;
      }
    }
    if (tag === 'img') {
      let src = '';
      parseAttr(html, (name, value) => {
        if (name === 'src') {
          src = value;
        }
      });
      if (
        src.startsWith('https://') &&
        !(
          src.startsWith('https://openlibing') ||
          src.startsWith(window.location.origin + '/')
        )
      ) {
        src = defaultImgMd;
      }
      return `<img src="${src}" alt="" />`;
    }
    return undefined;
  },
});

export function xssFilter(htmlStr) {
  return xssObj.process(htmlStr);
}

export function handleContent(html) {
  return xssFilter(html);
}

const CSV_RULE = {
  pattern: /^[^\s=＝+＋\-－&＆\\＼@＠"＂](.+)?$/,
  message: '禁止以=+-&@\\"等符号以及空格开头',
  trigger: 'blur',
};

export { CSV_RULE };

export function getSecurityRandom() {
  const crypto =
    window.crypto ||
    window.webkitCrypto ||
    window.mozCrypto ||
    window.oCrypto ||
    window.msCrypto;
  return crypto.getRandomValues(new Uint32Array(1))[0] / (0xffffffff + 1);
}

// 返回值："Number"、"String"、"Boolean"、"Array"、"Object"、"Function"、"Null"、"Undefined"等
export function getParamType(param) {
  return Object.prototype.toString.call(param).slice(8, -1);
}

export function exportFile(file, fileName) {
  const url = window.URL.createObjectURL(new Blob([file]));
  const aLink = document.createElement('a');
  aLink.style.display = 'none';
  aLink.href = url;
  aLink.setAttribute('download', fileName);
  document.body.appendChild(aLink);
  aLink.click();
  document.body.removeChild(aLink);
  window.URL.revokeObjectURL(url);
}

// 页面跳转特殊监听，针对md内的链接跳转
export function initSpecSkip(container) {
  if (!container) {
    return;
  }
  const goLink = (event) => {
    const link = event.target.closest('a');
    if (link && container.contains(link)) {
      event.preventDefault();
      const href = link.href;
      goToNotice(href);
    }
  };
  container.removeEventListener('click', goLink);
  container.addEventListener('click', goLink);
}

// md图片上传公共方法
// 图片上传
export async function imgAdd(pos, $file, api, container) {
  const fileSize = $file.size;
  if (fileSize > 1024 * 1024 * 16) {
    ElMessage.warning('仅支持上传16M以内的图片');
    return;
  }
  // 第一步.将图片上传到服务器.
  imageConversion.compressAccurately($file, 500).then((file) => {
    file = new File([file], $file.name, {
      type: file.type,
      lastModified: Date.now(),
    });
    let formats = new FormData();
    formats.append('imageFile', file);
    // 上传图片
    api({
      data: formats,
      headers: { 'Content-Type': 'mutipart/form-data' },
    }).then((res) => {
      let url = '';
      const { data, msg, code } = res;
      if (code === 200) {
        url = data;
      } else {
        ElMessage({
          message: msg,
          type: 'error',
        });
      }
      container.value.$img2Url(pos, url);
    });
  });
}

export function compareArrays(arr1, arr2) {
  // 首先，比较数组长度是否相等
  if (arr1.length !== arr2.length) {
    return false;
  }

  // 逐个比较数组元素
  for (let i = 0; i < arr1.length; i++) {
    if (arr1[i] !== arr2[i]) {
      return false;
    }
  }

  return true;
}

export function formatStatus(val, map) {
  return map[val] || '--';
}

export function formatTime(time, type = 'YYYY-MM-DD HH:mm:ss') {
  return time ? dayjs(time).format(type) : '--';
}

export function downloadLink(url, filename) {
  if (!url.includes('blob:')) {
    goToNotice(url, true);
    return;
  }
  const alink = document.createElement('a');
  alink.style.display = 'none';
  alink.download = filename;
  alink.href = url;
  document.body.appendChild(alink);
  alink.click();
  document.body.removeChild(alink);
}

export const mavonToolbarsForPr = {
  bold: true, // 粗体
  italic: true, // 斜体
  header: true, // 标题
  underline: true, // 下划线
  mark: true, // 标记
  superscript: true, // 上角标
  quote: true, // 引用
  ol: true, // 有序列表
  link: true, // 链接
  imagelink: false, // 图片链接
  image: false,
  help: true, // 帮助
  code: true, // code
  subfield: true, // 是否需要分栏
  undo: true, // 上一步
  trash: true, // 清空
  navigation: true, // 导航目录
};
