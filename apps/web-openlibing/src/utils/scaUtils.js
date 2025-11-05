import xss from 'xss';

/**
 * Created by PanJiaChen on 16/11/18.
 */

/**
 * Parse the time to string
 * @param {(Object|string|number)} time
 * @param {string} cFormat
 * @returns {string}
 */
export function parseTime(time, cFormat) {
  if (arguments.length === 0) {
    return null;
  }
  const format = cFormat || '{y}-{m}-{d} {h}:{i}:{s}';
  let date;
  if (typeof time === 'object') {
    date = time;
  } else {
    if (typeof time === 'string' && /^[0-9]+$/.test(time)) {
      time = parseInt(time);
    }
    if (typeof time === 'number' && time.toString().length === 10) {
      time = time * 1000;
    }
    date = new Date(time);
  }
  const formatObj = {
    y: date.getFullYear(),
    m: date.getMonth() + 1,
    d: date.getDate(),
    h: date.getHours(),
    i: date.getMinutes(),
    s: date.getSeconds(),
    a: date.getDay(),
  };
  const timeStr = format.replace(/{(y|m|d|h|i|s|a)+}/g, (result, key) => {
    let value = formatObj[key];

    // Note: getDay() returns 0 on Sunday
    if (key === 'a') {
      return ['日', '一', '二', '三', '四', '五', '六'][value];
    }
    if (result.length > 0 && value < 10) {
      value = '0' + value;
    }
    return value || 0;
  });
  return timeStr;
}

/**
 * @param {number} time
 * @param {string} option
 * @returns {string}
 */
export function formatTime(time, option) {
  if (('' + time).length === 10) {
    time = parseInt(time) * 1000;
  } else {
    time = +time;
  }
  const d = new Date(time);
  const now = Date.now();

  const diff = (now - d) / 1000;

  if (diff < 30) {
    return '刚刚';
  } else if (diff < 3600) {
    // less 1 hour
    return Math.ceil(diff / 60) + '分钟前';
  } else if (diff < 3600 * 24) {
    return Math.ceil(diff / 3600) + '小时前';
  } else if (diff < 3600 * 24 * 2) {
    return '1天前';
  }
  if (option) {
    return parseTime(time, option);
  } else {
    return (
      d.getMonth() +
      1 +
      '月' +
      d.getDate() +
      '日' +
      d.getHours() +
      '时' +
      d.getMinutes() +
      '分'
    );
  }
}

/**
 * @param {string} url
 * @returns {Object}
 */
export function param2Obj(url) {
  const search = url.split('?')[1];
  if (!search) {
    return {};
  }
  return JSON.parse(
    '{"' +
      decodeURIComponent(search)
        .replace(/"/g, '\\"')
        .replace(/&/g, '","')
        .replace(/=/g, '":"')
        .replace(/\+/g, ' ') +
      '"}',
  );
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
  table: ['class', 'style', 'border', 'width', 'cellpadding', 'cellspacing'],
  tbody: ['class', 'style'],
  thead: ['class', 'style'],
  tr: ['class', 'style'],
  th: ['class', 'style'],
  td: ['class', 'style'],
  pre: ['class', 'style'],
  code: ['class', 'style'],
};

const xssObj = new xss.FilterXSS({
  stripIgnoreTag: true,
  stripIgnoreTagBody: ['script'],
  whiteList,
});

export function xssFilter(htmlStr) {
  return xssObj.process(htmlStr);
}

export function filterRepositories(arr, community, platform) {
  if (!platform) {
    return [];
  }
  for (let i = 0; i < arr.length; i++) {
    if (arr[i].community === community) {
      return arr[i].repositories.filter((repo) => repo.platform === platform);
    }
  }
  return [];
}

export function getPlatformRepos(arr, community, platform) {
  if (!community || !platform) {
    return [];
  }
  for (let i = 0; i < arr.length; i++) {
    if (arr[i].nameCommunity === community) {
      return arr[i][platform] || [];
    }
  }
  return [];
}

export function getPlatformRepoBranchs(arr, community, platform, repoName) {
  if (!community || !platform || !repoName) {
    return [];
  }
  const communityObj = arr.find((item) => item.nameCommunity === community);

  if (!communityObj) {
    return [];
  }

  const repos = communityObj[platform] || [];

  const repo = repos.find((repo) => repo.repoName === repoName) || {};

  return repo.branchList || [];
}
