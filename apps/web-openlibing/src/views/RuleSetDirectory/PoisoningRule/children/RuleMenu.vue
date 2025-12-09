<template>
  <div class="rule-menu-container">
    <div class="filters">
      <div class="center">
        <div class="title">{{ $t('staticCheck.filter') }}</div>
      </div>
      <div class="clear" @click.stop="clear">
        <img :src="deletePng" alt="" />
        <span>{{ $t('staticCheck.clear') }}</span>
      </div>
    </div>

    <div class="elInput">
      <el-input
        v-model="searchRuleName"
        :placeholder="$t('ruleConfigure.SearchRuleName')"
        suffix-icon="el-icon-search"
        @change="(e) => handleKey(e, 'ruleName')"
      />
    </div>

    <el-tree
      ref="tree"
      :data="filterNodes"
      :props="defaultProps"
      :default-expanded-keys="defaultExpandKeys"
      :empty-text="$t('common.empty')"
      highlight-current
      node-key="type"
      class="filter-tree"
    >
      <template #default="{ node, data }">
        <div
          :class="[
            'custom-tree-node',
            {
              active: isNodeActive(node, data),
              isLeaf: node.isLeaf && !data.mode,
              disabled: node.isLeaf && !data.mode && !data.count,
            },
          ]"
          @click.stop="handleNodeClick(node, data)">
          <template v-if="!node.parent.data.mode">
            <div class="search">
              <span :title="isI18n(node) ? $t(node.label) : node.label">
                <i
                  v-if="node.isLeaf && node.parent.data.showIcon"
                  :class="handleBg(data.value)"
                  class="icon-image"
                />
                <span>{{ isI18n(node) ? $t(node.label) : node.label }}</span>
              </span>
            </div>
            <div v-if="node.level !== 1 && data.mode !== 2">
              <span style="color: #999; font-size: 12px">{{
                data.count || 0
              }}</span>
            </div>
          </template>

          <template v-if="node.parent.data.mode === 2">
            <div v-if="data.mode === 1" class="input">
              <el-input
                :ref="data.type"
                v-model="searchTagName"
                :placeholder="$t('ruleConfigure.searchTagNames')"
                suffix-icon="el-icon-search"
                @change="(e) => handleKey(e, 'tagName')"
              />
            </div>
            <div v-if="!data.mode" class="search">
              <span :title="isI18n(node) ? $t(node.label) : node.label">
                <i
                  v-if="node.isLeaf && node.parent.data.showIcon"
                  :class="handleBg(data.value)"
                  class="icon-image"
                />
                <span>{{ isI18n(node) ? $t(node.label) : node.label }}</span>
              </span>
            </div>
          </template>
        </div>
      </template>
    </el-tree>
  </div>
</template>

<script setup>
import { ref } from 'vue';

import deletePng from '@/assets/images/management/delete.png';

const props = defineProps({
  filterNodes: { type: Array, default: () => [] },
  showCheckbox: { type: Boolean, default: true },
  defaultExpandKeys: { type: Array, default: () => [] },
  defaultNodeClass: { type: Array, default: () => [] },
});

const emit = defineEmits(['handleSelectNode', 'handleSearch']);

const defaultProps = { children: 'children', label: 'label' };
const searchRuleName = ref('');
const searchTagName = ref('');
const highLightNodeClass = ref([...props.defaultNodeClass]);
const tree = ref(null);

function isNodeActive(node, data) {
  const nodeClass = computedNodeClass(node, data);
  return data.count && highLightNodeClass.value.includes(nodeClass);
}

function computedNodeClass(node, data) {
  const { parent } = node;
  return `${parent.data.type}-|-${data.type}`;
}

function computedHeightNode(nodeType) {
  const nodeTypeList = nodeType.split('-|-');
  const isLevel = highLightNodeClass.value.some(
    (item) => item.split('-|-')[0] === nodeTypeList[0],
  );
  if (isLevel) {
    highLightNodeClass.value = highLightNodeClass.value.filter(
      (item) => item.split('-|-')[0] !== nodeTypeList[0],
    );
    highLightNodeClass.value.push(nodeType);
  } else {
    highLightNodeClass.value.push(nodeType);
  }
}

function multiSelectNode(nodeType) {
  const nodeTypeList = nodeType.split('-|-');
  const tempHightClass = highLightNodeClass.value.filter(
    (item) => !item.includes(nodeTypeList[0]),
  );
  highLightNodeClass.value = [...tempHightClass, nodeType];
}

function isI18n(node) {
  return node.level === 1 || (node.data.pType && node.data.pType !== 1);
}

function handleNodeClick(node, data) {
  if (node.isLeaf && data.disabled) return;
  if (node.isLeaf && data.count) {
    const nodeClass = computedNodeClass(node, data);
    const index = highLightNodeClass.value.findIndex((x) => x === nodeClass);
    if (index === -1) {
      window.event.ctrlKey
        ? multiSelectNode(nodeClass)
        : computedHeightNode(nodeClass);
    } else {
      highLightNodeClass.value = highLightNodeClass.value.filter(
        (item) => item !== nodeClass,
      );
    }
    emit('handleSelectNode', highLightNodeClass.value);
  } else {
    node.expanded = !node.expanded;
    setTimeout(() => {
      const refEl = node.data.type && tree.value?.$refs?.[node.data.type];
      const inputDOM = refEl?.$el?.children?.[0];
      inputDOM && inputDOM.focus();
    }, 0);
  }
}

function handleBg(value) {
  const map = {
    0: 'critical',
    1: 'major',
    2: 'minor',
    3: 'suggestion',
  };
  return map[value] || '';
}

function handleKey(value, searchType) {
  emit('handleSearch', { label: searchType, value });
}

function clear() {
  highLightNodeClass.value = [];
  searchTagName.value = '';
  searchRuleName.value = '';
  emit('handleSelectNode', highLightNodeClass.value, 'clear');
}

defineExpose({
  highLightNodeClass,
});
</script>
