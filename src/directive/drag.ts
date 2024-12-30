export default (app: any) => {
  app.directive('drag', {
    mounted(el, binding) {
      el.onmousedown = (e: any) => {
          e = e || window.event
          // 鼠标按下，计算当前元素距离可视区的距离
          const disX = e.clientX - el.offsetLeft
          const disY = e.clientY - el.offsetTop
          el.onmousemove = function(e: any) {
            el.style.cursor = 'move'
            const left = e.clientX - disX
            const top = e.clientY - disY
            el.style.left = left + 'px'
            el.style.top = top + 'px'
          }

          el.onmouseup = function() {
            el.style.cursor = 'initial'
            el.onmousemove = null
            el.onmouseup = null
          }
      }
    },
  })
};