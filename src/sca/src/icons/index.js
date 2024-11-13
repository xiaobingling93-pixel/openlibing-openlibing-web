import Vue from 'vue'
import SvgIcon from '@/sca/src/components/SvgIcon'// svg component

// register globally
Vue.component('svg-icon', SvgIcon)
requireContext => requireContext.keys().map(requireContext)

