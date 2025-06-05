const env = import.meta.env.MODE;

// 只在生产环境引入
if (env === 'production') {
  (function (config) {
    let namespace = config.namespace || 'hwa';
    if (self[namespace] || document.querySelector('script#uem_f')) {
      return;
    }
    self[namespace] = function (...args) {
      (self[namespace].q = self[namespace].q || []).push(args);
    };
    let element = document.createElement('script');
    element.TRACKER_CONFIG = config;
    element.async = true;
    element.id = 'uem_f';
    element.src = config.src + '?_' + new Date().toJSON().split('T')[0];
    element.onload = function () {
      window.hwa('setEnable', false);
    };
    document.head.appendChild(element);
  })({
    platform: 'web', // 平台
    edition: 'his',
    env: 'prod',
    appKey: '3148b199664bd7a8b4d7cb7d889073ff', // prod
    src: 'https://hwa.his.huawei.com/dist/uem_f.js',
    isStorage: true,
    storageType: 'localStorage',
  });
}
