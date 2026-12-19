<script setup lang="ts">
import { usePage } from '@inertiajs/vue3';
import { computed, onMounted, onUnmounted, ref } from 'vue';
import GetStartedGuide from './GetStartedGuide.vue';

/**
 * The guide on every page: the server shares the steps as the `getStarted` page prop, on
 * the developer's machine only. Covered by the module's E2E tests, not by stories.
 */
const SEEN = 'get-started:seen';

const page = usePage();
const steps = computed(() => page.props.getStarted?.steps ?? []);
const open = ref(false);

// The dashboard's next-step panel (`GetStartedDashboardSlot`) asks for the sheet with this.
const show = () => (open.value = true);
onMounted(() => window.addEventListener('get-started:open', show));
onUnmounted(() => window.removeEventListener('get-started:open', show));

// Opens by itself once, on the first page a new app shows; after that, on a click.
// Once mounted: the server renders it closed, and has no storage to read.
onMounted(() => {
    if (steps.value.length && !localStorage.getItem(SEEN)) {
        localStorage.setItem(SEEN, '1');
        open.value = true;
    }
});
</script>

<template>
    <GetStartedGuide v-if="steps.length" v-model:open="open" :steps="steps" />
</template>
