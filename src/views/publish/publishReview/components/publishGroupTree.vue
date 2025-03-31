<template>
  <ul id="publish-review-tree">
    <li
      v-for="(item, index) in treeData"
      :key="index"
      :style="item.groupName !== '全部分组' ? 'margin-left: 18px' : ''"
    >
      <div class="parent-node" :class="{ active: item.id === currentReview.id }">
        <div class="icon">
          <img
            v-if="item.child && !item.expand"
            src="@/assets/images/management/treeUp.png"
            @click="toggleIcon(item)"
          />
          <img
            v-else-if="item.child && item.expand"
            src="@/assets/images/management/treeDown.png"
            @click="toggleIcon(item)"
          />
          <div v-else class="empty-icon"></div>
        </div>
        <span
          class="title"
          v-uem-record="{ operationModule: item.groupName }"
          @click="handleClick(item)"
        >
          <i class="icon-file-close"></i>
          <span class="ellipsis title-name" :title="item.groupName">{{ item.groupName }}</span>
        </span>
      </div>
      <publishGroupTree
        v-if="item.expand"
        :tree-data="item.child"
        :currentReview="currentReview"
        @choseReview="choseReview"
      ></publishGroupTree>
    </li>
  </ul>
</template>

<script setup>
import { ref, watch, toRefs } from 'vue';
import publishGroupTree from './publishGroupTree';

const props = defineProps(['treeData', 'currentReview']);
const { treeData, currentReview } = toRefs(props);
const emit = defineEmits(['choseReview']);

const toggleIcon = node => {
  node.expand = !node.expand;
};

const choseReview = data => {
  emit('choseReview', data);
};

const handleClick = data => {
  emit('choseReview', data);
};
</script>

<style scoped lang="less">
ul,
li {
  list-style: none;
}

#publish-review-tree {
  padding: 0;
  li {
    position: relative;
    &::before {
      content: '';
      position: absolute;
      display: inline-block;
      left: 6px;
      top: 11px;
      width: 1px;
      height: calc(100% - 32px);
      z-index: 1;
      border-left: 1px dotted #e4e4e4;
    }
  }

  .parent-node {
    display: flex;
    align-items: center;
    margin-bottom: 15px;
    padding-left: 5px;
    border-radius: 2px;

    &.active {
      background-color: #e9edfa;
    }

    &::before {
      content: '';
      position: absolute;
      display: inline-block;
      width: 14px;
      height: 1px;
      left: -12px;
      top: 9px;
      border-bottom: 1px dotted #e4e4e4;
    }
    .title {
      //   margin-left: 8px;
      color: #333333;
      cursor: pointer;
      font-size: 14px;
      display: flex;
      align-items: center;
      width: 100%;

      &:hover {
        color: #4971ff;
      }

      .title-name {
        width: 80%;
      }

      .icon-file-close {
        background-image: url('../../../../assets/images/pipeline/devcloud.png');
        background-size: 512px 487px;
        display: inline-block;
        background-position: -175px -412px;
        width: 32px;
        height: 32px;
        transform: scale(0.6);
      }
    }
    .icon {
      z-index: 99;
      height: 20px;
      img {
        width: 20px;
        height: 20px;
        cursor: pointer;
      }

      .empty-icon {
        width: 20px;
        height: 20px;
      }
    }
  }
}

.ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
