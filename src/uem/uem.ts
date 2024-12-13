(function (config) {
  const namespage = config.namespage || 'hwa';

  if (self[namespage] || document.querySelector('script#uem_f')) {
    return;
  }

  self[namespage] = function () {
    // eslint-disable-next-line prefer-rest-params
    (self[namespage].q = self[namespage].q || []).push(arguments);
  };

  const element = document.createElement('script');

  element.TRACKER_CONFIG = config;
  element.async = true;
  element.id = 'uem_f';
  element.src = config.src + '?_' + new Date().toJSON().split('T')[0];
  document.head.appendChild(element);
})({
  platform: 'web',
  edition: 'heds',
  env: 'beta',
  appKey: '06b01ad7df0e4cd1bdb4954c69c6a0ae',
  enterpriseId: '88888888888888888888888888888888',
  src: 'https://hwa.his.huawei.com/dist/uem_f.js'
  // src: 'https://console.heds-teta2.' + location.hostname.split('.').slice(-2).join('.') + '/aiops/uem/agent/uem_f.js'
});
