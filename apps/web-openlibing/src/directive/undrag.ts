export default (app: any) => {
  app.directive('undrag', {
    mounted(el, binding) {
      el.ondragstart = () => {
        return false;
      };
    },
  });
};
