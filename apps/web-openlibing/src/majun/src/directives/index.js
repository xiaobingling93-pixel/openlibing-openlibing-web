import Vue from 'vue';
import * as directives from './directives';

export default function Directives() {
  Object.keys(directives).forEach((key) => {
    Vue.directive(key, directives[key]);
  });
}
