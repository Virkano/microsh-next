<script setup lang="ts">
import type { MenuNode } from "@microsh/contracts";
import { ArtIcon, ElMenuItem, ElSubMenu } from "@microsh/ui";

defineOptions({ name: "PlatformMenuItem" });
defineProps<{ node: MenuNode; depth?: number; showItemIcons?: boolean }>();
</script>

<template>
  <ElSubMenu
    v-if="node.children?.length"
    :index="node.path"
    :aria-label="node.title"
    class="platform-menu-group"
  >
    <template #title>
      <div class="platform-menu-icon"><ArtIcon :name="node.icon" /></div>
      <div class="platform-menu-label">{{ node.title }}</div>
    </template>
    <PlatformMenuItem
      v-for="child in node.children"
      :key="child.path"
      :node="child"
      :depth="(depth || 0) + 1"
      :show-item-icons="showItemIcons"
    />
  </ElSubMenu>
  <ElMenuItem v-else :index="node.path" :aria-label="node.title" class="platform-menu-leaf">
    <div v-if="showItemIcons" class="platform-menu-icon">
      <ArtIcon :name="node.icon" />
    </div>
    <div class="platform-menu-label">{{ node.title }}</div>
  </ElMenuItem>
</template>
