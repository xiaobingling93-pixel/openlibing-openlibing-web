<template>
    <div class="img-preview">
        <el-image-viewer v-if="props.show" @close="close" :url-list="[props.url]"></el-image-viewer>
    </div>
</template>

<script setup>
import { ElImageViewer } from 'element-plus'
import { defineProps, defineEmits } from 'vue'

const props = defineProps({
    url: String,
    show: {
        type: Boolean,
        default: false
    }
})
const emit = defineEmits(['close'])

function close() {
    emit('close', false)
}
</script>
<style lang="less" scoped>
.img-preview {
    width: 100%;
    height: 100%;
}

.el-image-viewer__wrapper {
    z-index: 9999 !important;

    :deep(.el-icon-close) {
        color: #fff;
    }
}
</style>