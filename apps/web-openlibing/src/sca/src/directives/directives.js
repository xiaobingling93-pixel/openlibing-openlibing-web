import store from '../store';
function removeBind(el) {
  const removeEvent = () => {
    el.handler && (el.handler = undefined);
  };
  el.removeEventListener('click', removeEvent);
  el.removeEventListener('input', removeEvent);
}
export const permissionDisabled = {
  inserted: (el, binding) => {
    if (!binding.value) {
      return;
    }
    const state = store.state.user.allPermission.includes(binding.value);
    if (!state) {
      el.disabled = true;
      el.classList.add('is-disabled');
      const newEl = el.cloneNode(true);
      const parentEl = el.parentNode;
      parentEl.replaceChild(newEl, el);
    }
  },
  unbind: removeBind,
};
export const permissionRemoved = {
  inserted: (el, binding) => {
    if (!binding.value) {
      return;
    }
    const state = store.state.user.allPermission.includes(binding.value);
    if (!state) {
      const parentEl = el.parentNode;
      parentEl.removeChild(el);
    }
  },
  unbind: removeBind,
};
