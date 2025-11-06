import Vue from 'vue';
import * as filters from './filters';

export default function install() {
  Object.keys(filters).forEach((filterName) => {
    Vue.filter(filterName, filters[filterName]);
  });
}
