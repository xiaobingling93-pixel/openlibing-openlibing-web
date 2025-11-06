import * as directives from './directives';
const Vue = require('vue');
Object.keys(directives).forEach((key) => {
  Vue.default.directive(key, directives[key]);
});
