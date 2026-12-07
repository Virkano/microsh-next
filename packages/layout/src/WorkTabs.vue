<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import type { MenuNode } from "@microsh/core";
import {
  ArtIcon,
  ElDropdown,
  ElDropdownItem,
  ElDropdownMenu,
} from "@microsh/ui";
import { WORK_TABS_STORAGE_KEY } from './work-tabs-storage'

interface WorkTab {
  path: string;
  title: string;
}
type TabCommand = "refresh" | "current" | "left" | "right" | "others" | "all";
const exceptionPaths = new Set(['/login', '/forbidden', '/403', '/404', '/500']);

const props = defineProps<{
  menus: MenuNode[];
  activePath: string;
  pageTitle: string;
  homePath: string;
  persist: boolean;
}>();
const emit = defineEmits<{ navigate: [path: string]; refresh: [] }>();
const tabs = ref<WorkTab[]>(props.persist ? readTabs() : []);
const listRef = ref<HTMLElement | null>(null);
const scrollLeft = ref(false);
const scrollRight = ref(false);
const context = ref<{ path: string; x: number; y: number } | null>(null);
let resizeObserver: ResizeObserver | undefined;

function readTabs(): WorkTab[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(WORK_TABS_STORAGE_KEY) || "[]");
    return Array.isArray(value)
      ? value
          .filter(
            (tab): tab is WorkTab =>
              !!tab &&
              typeof tab.path === "string" &&
              tab.path.startsWith("/") &&
              !tab.path.startsWith("//") &&
              typeof tab.title === "string" &&
              !exceptionPaths.has(tab.path) &&
              tab.title !== '页面不存在' && tab.title !== '访问受限' && tab.title !== '页面加载失败',
          )
          .slice(-24)
      : [];
  } catch {
    return [];
  }
}
function findNode(nodes: MenuNode[], path: string): MenuNode | undefined {
  for (const node of nodes) {
    if (node.path === path) return node;
    const child = findNode(node.children || [], path);
    if (child) return child;
  }
}
function collectPaths(
  nodes: MenuNode[],
  paths = new Set<string>(),
): Set<string> {
  for (const node of nodes) {
    if (!node.children?.length) paths.add(node.path);
    else collectPaths(node.children, paths);
  }
  return paths;
}
const contextIndex = computed(() =>
  tabs.value.findIndex(
    (tab) => tab.path === (context.value?.path || props.activePath),
  ),
);
const contextPath = computed(() => context.value?.path || props.activePath);
const menuItems = computed<
  { command: TabCommand; title: string; icon: string; disabled: boolean }[]
>(() => [
  {
    command: "refresh",
    title: "刷新当前页面",
    icon: "ri:refresh-line",
    disabled: contextPath.value !== props.activePath,
  },
  {
    command: "current",
    title: "关闭当前标签",
    icon: "ri:close-line",
    disabled: tabs.value.length <= 1,
  },
  {
    command: "left",
    title: "关闭左侧标签",
    icon: "ri:arrow-left-line",
    disabled: contextIndex.value <= 0,
  },
  {
    command: "right",
    title: "关闭右侧标签",
    icon: "ri:arrow-right-line",
    disabled:
      contextIndex.value < 0 || contextIndex.value >= tabs.value.length - 1,
  },
  {
    command: "others",
    title: "关闭其他标签",
    icon: "ri:close-circle-line",
    disabled: tabs.value.length <= 1,
  },
  {
    command: "all",
    title: "关闭全部标签",
    icon: "ri:delete-bin-line",
    disabled: tabs.value.length <= 1,
  },
]);

function activate(path: string) {
  context.value = null;
  emit("navigate", path);
}
function homeTab(): WorkTab {
  return (
    tabs.value.find((tab) => tab.path === props.homePath) || {
      path: props.homePath,
      title: findNode(props.menus, props.homePath)?.title || "首页",
    }
  );
}
function close(path: string) {
  const index = tabs.value.findIndex((tab) => tab.path === path);
  if (index < 0 || tabs.value.length <= 1) return;
  tabs.value.splice(index, 1);
  if (props.activePath === path)
    activate(
      tabs.value[Math.min(index, tabs.value.length - 1)]?.path ||
        props.homePath,
    );
}
function command(value: TabCommand, path = contextPath.value) {
  context.value = null;
  const index = tabs.value.findIndex((tab) => tab.path === path);
  if (value === "refresh") {
    if (path === props.activePath) emit("refresh");
    return;
  }
  if (value === "current") {
    close(path);
    return;
  }
  if (index < 0) return;
  if (value === "all") {
    tabs.value = [homeTab()];
    activate(props.homePath);
    return;
  }
  tabs.value = tabs.value.filter((tab, tabIndex) =>
    value === "others"
      ? tab.path === path
      : value === "left"
        ? tabIndex >= index
        : tabIndex <= index,
  );
  if (!tabs.value.some((tab) => tab.path === props.activePath)) activate(path);
}
function updateScroll() {
  const list = listRef.value;
  if (!list) return;
  scrollLeft.value = list.scrollLeft > 2;
  scrollRight.value = list.scrollLeft + list.clientWidth < list.scrollWidth - 2;
}
function scrollByTab(direction: -1 | 1) {
  listRef.value?.scrollBy({ left: direction * 250, behavior: "smooth" });
}
function onWheel(event: WheelEvent) {
  const list = listRef.value;
  if (!list || list.scrollWidth <= list.clientWidth) return;
  event.preventDefault();
  list.scrollLeft +=
    Math.abs(event.deltaX) > Math.abs(event.deltaY)
      ? event.deltaX
      : event.deltaY;
}
async function revealActive() {
  await nextTick();
  const element = [...(listRef.value?.children || [])].find(
    (child) => (child as HTMLElement).dataset.path === props.activePath,
  );
  element?.scrollIntoView({ block: "nearest", inline: "nearest" });
  updateScroll();
}
function openContext(event: MouseEvent, path: string) {
  context.value = {
    path,
    x: Math.min(event.clientX, window.innerWidth - 170),
    y: Math.min(event.clientY, window.innerHeight - 250),
  };
}
function closeContext() {
  context.value = null;
}

watch(
  [() => props.activePath, () => props.pageTitle],
  ([path, title]) => {
    if (
      !path ||
      ["/", ...exceptionPaths].includes(path) ||
      ["页面", "页面不存在", "访问受限", "页面加载失败"].includes(title)
    )
      return;
    const existing = tabs.value.find((tab) => tab.path === path);
    if (existing) existing.title = title;
    else tabs.value.push({ path, title });
    if (tabs.value.length > 24) tabs.value.splice(0, tabs.value.length - 24);
    void revealActive();
  },
  { immediate: true },
);
watch(
  () => props.menus,
  (menus) => {
    const allowed = collectPaths(menus);
    tabs.value = tabs.value.filter(
      (tab) => !exceptionPaths.has(tab.path) && (allowed.has(tab.path) || tab.path === props.activePath),
    );
    void revealActive();
  },
  { immediate: true },
);
watch(
  tabs,
  () => {
    if (!props.persist) return;
    try {
      localStorage.setItem(WORK_TABS_STORAGE_KEY, JSON.stringify(tabs.value));
    } catch {
      /* 浏览器存储不可用时保持当前标签状态 */
    }
    void nextTick(updateScroll);
  },
  { deep: true, immediate: true },
);
onMounted(() => {
  resizeObserver = new ResizeObserver(updateScroll);
  if (listRef.value) resizeObserver.observe(listRef.value);
  document.addEventListener("click", closeContext);
  document.addEventListener("keydown", onKeydown);
  void revealActive();
});
function onKeydown(event: KeyboardEvent) {
  if (event.key === "Escape") closeContext();
}
onUnmounted(() => {
  resizeObserver?.disconnect();
  document.removeEventListener("click", closeContext);
  document.removeEventListener("keydown", onKeydown);
});
</script>

<template>
  <div class="art-work-tab" aria-label="工作标签">
    <button
      v-if="scrollLeft"
      type="button"
      class="art-tab-scroll"
      aria-label="标签向左滚动"
      @click="scrollByTab(-1)"
    >
      <ArtIcon name="ri:arrow-left-s-line" />
    </button>
    <div
      ref="listRef"
      class="art-work-tab-list"
      role="tablist"
      @scroll="updateScroll"
      @wheel="onWheel"
    >
      <div
        v-for="tab in tabs"
        :key="tab.path"
        class="art-work-tab-item"
        :class="{ 'is-active': tab.path === activePath }"
        :data-path="tab.path"
        @contextmenu.prevent="openContext($event, tab.path)"
      >
        <button
          type="button"
          role="tab"
          :aria-selected="tab.path === activePath"
          class="art-work-tab-link"
          @click="activate(tab.path)"
        >
          <ArtIcon
            v-if="tab.path === activePath"
            :name="findNode(menus, tab.path)?.icon || 'ri:home-4-line'"
          />
          <span>{{ tab.title }}</span>
        </button>
        <button
          v-if="tabs.length > 1"
          type="button"
          class="art-tab-close"
          :aria-label="`关闭 ${tab.title}`"
          @click="close(tab.path)"
        >
          <ArtIcon name="ri:close-line" />
        </button>
      </div>
    </div>
    <button
      v-if="scrollRight"
      type="button"
      class="art-tab-scroll"
      aria-label="标签向右滚动"
      @click="scrollByTab(1)"
    >
      <ArtIcon name="ri:arrow-right-s-line" />
    </button>
    <ElDropdown
      v-if="tabs.length"
      trigger="click"
      @visible-change="
        (visible) => {
          if (visible) context = null;
        }
      "
      @command="(value) => command(value as TabCommand)"
    >
      <button type="button" class="art-tab-more" aria-label="标签操作">
        <ArtIcon name="ri:arrow-down-s-line" />
      </button>
      <template #dropdown
        ><ElDropdownMenu
          ><ElDropdownItem
            v-for="item in menuItems"
            :key="item.command"
            :command="item.command"
            :disabled="item.disabled"
            ><ArtIcon :name="item.icon" class="art-dropdown-icon" />{{
              item.title
            }}</ElDropdownItem
          ></ElDropdownMenu
        ></template
      >
    </ElDropdown>
    <div
      v-if="context"
      class="art-tab-context"
      :style="{ left: `${context.x}px`, top: `${context.y}px` }"
      role="menu"
      @click.stop
    >
      <button
        v-for="item in menuItems"
        :key="item.command"
        type="button"
        role="menuitem"
        :disabled="item.disabled"
        @click="command(item.command, context.path)"
      >
        <ArtIcon :name="item.icon" />{{ item.title }}
      </button>
    </div>
  </div>
</template>
