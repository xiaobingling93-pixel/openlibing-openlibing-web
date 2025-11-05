import Vue from 'vue';

export default function install() {
  const files = require.context('./', true, /\.vue$/);
  files.keys().forEach((fileName: string) => {
    const componentConfig = files(fileName);
    const componentName = componentConfig.default.name;
    Vue.component(componentName, componentConfig.default || componentConfig);
  });
}
