import xss from 'xss';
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
  let offest = {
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
export function furionSetConfig(config) {}

export function windowOpenNewTab(url, targer) {}

export function isExternalLink(href) {
  const safeUrl = [];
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

const whiteList = {
  ...xss.getDefaultWhiteList(),
  a: ['target', 'href', 'title', 'rel', 'class', 'style'],
  p: ['class', 'style'],
  em: ['class', 'style'],
  strong: ['class', 'style'],
  br: ['class', 'style'],
  u: ['class', 'style'],
  s: ['class', 'style'],
  blockquote: ['class', 'style'],
  li: ['class', 'style'],
  ol: ['class', 'style'],
  ul: ['class', 'style'],
  h1: ['class', 'style'],
  h2: ['class', 'style'],
  h3: ['class', 'style'],
  h4: ['class', 'style'],
  h5: ['class', 'style'],
  h6: ['class', 'style'],
  span: ['class', 'style'],
  div: ['class', 'style'],
  img: ['src', 'class', 'style', 'width', 'height', 'alt'],
  b: ['class', 'style'],
  strike: ['class', 'style'],
  table: [
    'class',
    'style',
    'border',
    'width',
    'cellpadding',
    'cellspacing',
    'bgcolor',
  ],
  tbody: ['class', 'style'],
  thead: ['class', 'style'],
  tr: ['class', 'style', 'bgcolor', 'align'],
  th: ['class', 'style', 'bgcolor', 'align'],
  td: ['class', 'style', 'bgcolor', 'align'],
  pre: ['class', 'style'],
  code: ['class', 'style'],
};

delete whiteList.a;

export const whiteListObj = whiteList;

const xssObj = new xss.FilterXSS({
  stripIgnoreTag: true,
  stripIgnoreTagBody: ['script'],
  whiteList,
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
