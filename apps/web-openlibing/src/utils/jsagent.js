const env = import.meta.env.MODE;

if (env === 'beta') {
  (function () {
    const n = '__fr';
    window[n] = window[n] || {};
    window[n].config = {
      domain: 'https://apm-web.cn-north-4.myhuaweicloud.com',
      appId: '7ce312c1644247158ea1135331850b3c',
      apiRepo: true,
      thirdApi: true,
      hashMode: true,
      JsErrClean: true,
      smartJsErr: true,
      webResource: true,
      traceType: 'apm',
    };
    const s = document.createElement('script');
    s.src = 'https://res.hc-cdn.com/js-agent-cdn/1.0.52/jsagent.min.js';
    s.async = true;
    const first = document.body.firstChild;
    document.body.insertBefore(s, first);
  })();
}
