<script setup>
// VitePress doesn't export its nav group, but this version is pinned exactly, so the path
// can't move under us. Reusing it keeps the menu identical to the rest of the nav bar, in
// the bar, its overflow menu, and the phone menu alike. A moved file fails the site build;
// renamed props wouldn't, so a VitePress bump checks this menu in all three places.
import { useRoute } from 'vitepress';
import VPNavMenuGroup from 'vitepress/dist/client/theme-default/components/VPNavMenuGroup.vue';
import { computed } from 'vue';

const props = defineProps({
    currentReleaseLabel: { type: String, required: true },
    legacyLabel: { type: String, required: true },
    items: { type: Array, required: true },
    screenMenu: { type: Boolean, default: false },
    menu: { type: Boolean, default: false }
});

const route = useRoute();

// The label names the version of the page being read, since the menu turns green on any
// version's page and a fixed label would claim 2.x on the 1.x docs.
const item = computed(() => ({
    text: route.data.relativePath.startsWith('v1/') ? props.legacyLabel : props.currentReleaseLabel,
    items: props.items
}));
</script>

<template>
    <VPNavMenuGroup :item="item" :screen="screenMenu" :menu="menu" />
</template>
