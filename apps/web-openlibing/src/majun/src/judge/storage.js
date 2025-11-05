import { MAJUN_URL_PRODUCT } from '@/majun/src/assets/js/config.json';

export default {
  setItem(key, value) {
    value = JSON.stringify(value);
    window.localStorage.setItem(key, value);
  },
  getItem(key, defaultValue) {
    let value = window.localStorage.getItem(key);
    value = JSON.parse(value);
    return value || defaultValue;
  },
  removeItem(key) {
    window.localStorage.removeItem(key);
  },
  clear(value = {}) {},
  isProductEnvironment() {
    let url = location.host;
    return !url.includes('beta');
  },
  currentTime() {
    let ymd = new Date().toJSON().substring(0, 10);
    let hms = new Date().toTimeString().substring(0, 8);
    return ymd + ' ' + hms;
  },
};
