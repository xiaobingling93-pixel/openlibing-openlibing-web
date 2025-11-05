<script setup lang="ts">
import Content from '@/views/Content.vue';
import Container from '@/views/Container.vue';
</script>

<template>
  <Content>
    <Container>
      <slot></slot>
    </Container>
  </Content>
</template>
