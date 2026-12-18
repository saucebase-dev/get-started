<script setup lang="ts">
import { usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import GetStartedNextStep from './GetStartedNextStep.vue';

/**
 * The next step, above the dashboard's own content. The slot it fills is on every
 * signed-in page, so it shows on the dashboard only.
 */
const page = usePage();
const steps = computed(() =>
    page.component === 'Dashboard' ? (page.props.getStarted?.steps ?? []) : [],
);

// The sheet lives in another slot (`GetStartedSlot`), which listens for this.
const open = () => window.dispatchEvent(new Event('get-started:open'));
</script>

<template>
    <div v-if="steps.length" class="px-6 pt-6">
        <GetStartedNextStep :steps="steps" @open="open" />
    </div>
</template>
