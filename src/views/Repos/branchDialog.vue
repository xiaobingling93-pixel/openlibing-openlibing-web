<template>
    <div style="padding: 20px">
        <el-form :model="form" label-width="120px">
            <el-form-item label="分支名" required props="name">
                <el-input :disabled="operateType == 'edit'" v-model="form.branchName" />
            </el-form-item>
            <el-form-item v-if="operateType == 'edit'" label="状态" required props="status">
                <el-switch v-model="form.status" />
            </el-form-item>
            <el-form-item>
                <el-button type="primary" @click="submit">确定</el-button>
                <el-button @click="cancle">取消</el-button>
            </el-form-item>
        </el-form>
    </div>
</template>

<script setup lang="ts">
import { defineProps, reactive, ref, watchEffect  } from 'vue';

const props = defineProps(['branchData', 'repoData', 'operateType']);
const form = reactive({
    branchName: '',
    status: false
});
watchEffect(()=> {
    console.log(props.branchData);
    console.log(props.repoData)
})

const emit = defineEmits(['cancle', 'submit']);

const submit = () => {
    emit('submit', {
        repoId: props.repoData.repoId,
        branchName: form.branchName
    });
}

const cancle = () => {
    emit('cancle');
}


</script>

<style lang="css" scoped>
.top {
    display: flex;
    justify-content: space-between;
    padding-bottom: 20px;
    border-bottom: 1px solid #e1e1e1;
    margin-bottom: 20px;
}
</style>