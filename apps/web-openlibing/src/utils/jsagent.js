const env = import.meta.env.MODE;

if (env === 'beta') {
  (function (x, n) {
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
    const o = document.createElement('script');
    ((o.src = x), (o.async = !0));
    const d = document.body.firstChild;
    document.body.insertBefore(o, d);
  })('https://res.hc-cdn.com/js-agent-cdn/1.0.52/jsagent.min.js', '__fr');
}
