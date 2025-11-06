import { ElMessage } from 'element-plus';

interface HTMLExtraArribute {
  handler?: Function;
  $value?: string | Function;
  value?: string;
  timer?: number;
}
interface VBinding {
  value: string | Function;
  name?: string;
  expression?: string;
  argument?: string;
  modifiers?: string;
}
function removeBind(el: HTMLElement & HTMLExtraArribute) {
  let removeEvent = () => {
    el.handler && (el.handler = undefined);
  };
  el.removeEventListener('click', removeEvent);
  el.removeEventListener('input', removeEvent);
}

// v-copy 点击复制
export const copy = {
  bind(el: HTMLElement & HTMLExtraArribute, binding: VBinding) {
    el.$value = binding.value;
    el.handler = () => {
      if (!el.$value) {
        // 值为空的时候，给出提示。可根据项目UI仔细设计
        return ElMessage.error('无复制内容');
      }
      // 动态创建 textarea 标签
      const textarea: HTMLTextAreaElement = document.createElement('textarea');
      // 将该 textarea 设为 readonly 防止 iOS 下自动唤起键盘，同时将 textarea 移出可视区域
      textarea.readOnly = true;
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      // 将要 copy 的值赋给 textarea 标签的 value 属性
      textarea.value = el.$value as string;
      // 将 textarea 插入到 body 中
      document.body.appendChild(textarea);
      // 选中值并复制
      textarea.select();
      const result = document.execCommand('Copy');
      if (result) {
        ElMessage.success('复制成功'); // 可根据项目UI仔细设计
      }
      document.body.removeChild(textarea);
    };
    // 绑定点击事件，就是所谓的一键 copy 啦
    el.addEventListener('click', () => {
      el.handler && el.handler();
    });
  },
  // 当传进来的值更新的时候触发
  componentUpdated(el: HTMLElement & HTMLExtraArribute, binding: VBinding) {
    el.$value = binding.value;
  },
  // 指令与元素解绑的时候，移除事件绑定
  unbind: removeBind,
};
// v-longpress 长按
export const longpress = {
  bind: function (el: HTMLElement & HTMLExtraArribute, binding: VBinding) {
    if (typeof binding.value !== 'function') {
      throw 'callback must be a function';
    }
    // 运行函数
    const handler = (e: HTMLElement & HTMLExtraArribute) => {
      (binding.value as Function)(e);
    };
    // 定义变量
    let pressTimer: any = null;
    // 创建计时器（ 2秒后执行函数 ）
    let start = (e: any) => {
      if (e.type === 'click' && e.button !== 0) {
        return;
      }
      if (pressTimer === null) {
        pressTimer = setTimeout(() => {
          handler(e);
        }, 2000);
      }
    };
    // 取消计时器
    let cancel = (e: any) => {
      if (pressTimer !== null) {
        clearTimeout(pressTimer);
        pressTimer = null;
      }
    };
    // 添加事件监听器
    el.addEventListener('mousedown', start);
    el.addEventListener('touchstart', start);
    // 取消计时器
    el.addEventListener('click', cancel);
    el.addEventListener('mouseout', cancel);
    el.addEventListener('touchend', cancel);
    el.addEventListener('touchcancel', cancel);
  },
  // 当传进来的值更新的时候触发
  // 当传进来的值更新的时候触发
  componentUpdated(el: HTMLElement & HTMLExtraArribute, binding: VBinding) {
    el.$value = binding.value;
  },
  // 指令与元素解绑的时候，移除事件绑定
  unbind: removeBind,
};
// v-drag: 弹窗拖拽属性
export const drag = {
  bind(el: any) {
    el.onmousedown = (e: any) => {
      let isClickOthers = e.path.some(
        (node: any) => node.className === 'el-dialog__body',
      );
      if (!isClickOthers) {
        e = e || window.event;
        // 鼠标按下，计算当前元素距离可视区的距离
        const disX = e.clientX - el.offsetLeft;
        const disY = e.clientY - el.offsetTop;
        el.onmousemove = function (e: any) {
          el.style.cursor = 'move';
          let left = e.clientX - disX;
          let top = e.clientY - disY;
          el.style.left = left + 'px';
          el.style.top = top + 'px';
        };

        el.onmouseup = function () {
          el.style.cursor = 'initial';
          el.onmousemove = null;
          el.onmouseup = null;
        };
      }
    };
  },
};

// v-clearTip：tip再次出现
export const clearTip = {
  bind: function (el: any) {
    el.timer = setTimeout(() => {
      el.removeAttribute('tabindex');
      clearTimeout(el.timer);
    }, 0);
  },
  unbind(el: any) {
    clearTimeout(el.timer);
  },
};

// v-debounce
export const debounce = {
  bind: (el: HTMLElement & HTMLExtraArribute, binding: any) => {
    let timer: any = null;
    let debounce = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        binding.value();
      }, 500);
    };
    binding.modifiers.click && el.addEventListener('click', debounce);
    binding.modifiers.input && el.addEventListener('input', debounce);
  },
  unbind: removeBind,
};

export const permissionDisabled = {
  inserted: (el: any, binding: any) => {
    if (!state.user.permissions.includes(binding.expression)) {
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
  inserted: (el: any, binding: any) => {
    if (!state.user.permissions.includes(binding.expression)) {
      const parentEl = el.parentNode;
      parentEl.removeChild(el);
    }
  },
  unbind: removeBind,
};
