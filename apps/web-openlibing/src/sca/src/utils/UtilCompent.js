import axios from 'axios';
import Cookies from 'js-cookie';
import {
  MAJUN_URL_MYOPEN,
  MAJUN_URL,
  SCA_BASE_URL,
} from '@/sca/src/assets/js/config.json';

const Utils = {
  isEmptyValue: function (value) {
    // 判断数据是否为空值
    let type;
    if (value === null || value === undefined) {
      // 等同于 value === undefined || value === null
      return true;
    }
    function _isEmptyObject(_val) {
      let _status = true;
      Object.keys(_val).forEach(() => {
        _status = false;
      });
      return _status;
    }
    type = Object.prototype.toString.call(value).slice(8, -1);
    switch (type) {
      case 'String':
        return value.length === 0;
      case 'Array':
        return !value.length;
      case 'Object':
        return _isEmptyObject(value); // 普通对象使用 for...in 判断，有 key 即为 false
      default:
        return false; // 其他对象均视作非空
    }
  },
  formatDate: function (now, type) {
    now = new Date(now);
    let year = now.getFullYear();
    let month = now.getMonth() + 1;
    let date = now.getDate();

    let hour = now.getHours();
    let minute = now.getMinutes();
    let second = now.getSeconds();
    if (month < 10) {
      month = '0' + month;
    }
    if (date < 10) {
      date = '0' + date;
    }
    if (hour < 10) {
      hour = '0' + hour;
    }
    if (minute < 10) {
      minute = '0' + minute;
    }
    if (second < 10) {
      second = '0' + second;
    }
    if (type === 'time') {
      return (
        year +
        '-' +
        month +
        '-' +
        date +
        ' ' +
        hour +
        ':' +
        minute +
        ':' +
        second
      );
    } else {
      return year + '-' + month + '-' + date;
    }
  },
  clone: function (obj) {
    if (typeof obj !== 'object') {
      return obj;
    }

    if (obj === null) {
      return null;
    }

    if (obj instanceof Array) {
      return obj.map((item) => Utils.clone(item));
    }

    return { ...obj };
  },

  /**
   * @description 导出文件流处理
   * @param {url: '接口地址', formData: '参数',filename:'导出文件名称',rollback:'回调函数'}
   */
  export(url, method, formData, filename, rollback) {
    const options = {
      method: method,
      url: url,
      timeout: 600000,
      responseType: 'blob',
      headers: {},
    };

    switch (method) {
      case 'get':
        options.params = formData;
        break;
      case 'post':
      default:
        options.data = formData;
        break;
    }
    const that = this;
    axios(options).then((res) => {
      that.exportResultFun(res, filename, rollback);
    });
  },

  // 导出数据流的处理方法
  exportResultFun(res, filename, rollback) {
    const data = res.data;
    const fileReader = new FileReader();
    fileReader.onload = function () {
      // 解析成对象失败，说明是正常的文件流
      // 文件格式后缀定义为文件名称的最后一个'.'的后面的字符串
      const cd = res.headers['content-disposition'] || '';
      const suffix = cd.substr(cd.lastIndexOf('.') + 1);
      const blob = new Blob([res.data]);
      if (window.navigator && window.navigator.msSaveOrOpenBlob) {
        window.navigator.msSaveOrOpenBlob(
          blob,
          filename.includes('.' + suffix) ? filename : filename + '.' + suffix,
        );
      } else {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename.includes('.' + suffix)
          ? filename
          : filename + '.' + suffix;
        document.body.appendChild(link);
        link.click();
        URL.revokeObjectURL(link.href);
        document.body.removeChild(link);
      }

      // }
      if (typeof rollback === 'function') {
        rollback();
      }
    };
    fileReader.readAsText(data);
  },

  /**
   * 获取url路径
   */
  getQueryVariable(variable) {
    let query = '';
    if (window.location.search) {
      query = window.location.search.substring(1);
    } else {
      query = window.location.hash.split('?');
      query = (query && query[1]) || '';
    }
    const vars = query.split('&');
    for (let i = 0; i < vars.length; i++) {
      const sts = vars[i].split('=');
      if (sts[0] === variable) {
        return sts[1];
      }
    }
    return false;
  },

  /**
   * 获取链接上的某个字段的值
   */
  getUrlFieldValue(field) {
    let val = '';
    const query = window.location.search
      ? window.location.search.substring(1)
      : window.location.hash.split('?')[1] || '';
    const vars = query.split('&');
    const result = vars.find((item) => item.split('=')[0] === field);
    if (result) {
      val = result.split('=')[1];
    }
    return val;
  },

  /**
   * 校验是否是生产环境
   */
  isProductEnviromment() {
    const locationUrl = window.location.href;
    return locationUrl.includes(SCA_BASE_URL) ? MAJUN_URL : MAJUN_URL_MYOPEN;
  },

  /**
   * 页面跳转至majun帮助中心对应文档页面
   * 1: 合规页面
   * 2：代码片段引用风险分析帮助文档
   * 3：代码片段引用风险自动分析治理规则
   * 4: 合规度量指数计分规则
   */
  jumpToMajunHelp() {},
};

export default Utils;
