<template>
    <div class="version-check">
        <div class="view-container">
            <VersionCheckList ref="versionCheckListRef" :tableCol="tableCol" />
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import VersionCheckList from './VersionCheckList';

const versionCheckListRef = ref(null);

const tableCol = ref([
    {
        id: 1,
        label: 'common.repo',
        width: 140,
        prop: 'repositoryName',
        linkUrl: 'repositoryUrl',
        isLink: true,
    },
    {
        id: 2,
        label: 'common.branch',
        prop: 'repositoryBranch',
    },
    {
        id: 3,
        label: 'common.TaskStatus',
        prop: 'taskStatus',
    },
    {
        id: 4,
        label: 'common.Problem',
        list: [
            {
                id: 5,
                isSort: true,
                label: 'staticCheck.detail.question.unhandled',
                prop: 'unsolvedIssueCount',
            },
            {
                id: 6,
                isSort: true,
                label: 'staticCheck.detail.question.ignored',
                prop: 'ignoredIssueCount',
            },
        ],
    },
    {
        id: 7,
        label: 'common.LastInspection',
        prop: 'latestCheckTime',
    },
    {
        id: 8,
        label: 'common.operated',
        prop: 'operate',
    },
]);
</script>

<style scoped lang="less">
.version-check {
    height: 100%;
    width: 100%;
    overflow-y: auto;
    background-color: #fff;
    padding: 20px 20px 0;
}
</style>
