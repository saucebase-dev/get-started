<script setup lang="ts">
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CopyField } from '@/components/ui/saucebase';
import { CircleCheck, Rocket } from '@lucide/vue';
import { computed } from 'vue';
import { nextStep } from '../../lib/steps';
import type { GetStartedStep } from '../../types';

/**
 * The step to do next, in the page: its title, what it is for, and the link or command
 * that does it. With every step done, it says how to remove the guide.
 */
const props = defineProps<{
    /** The steps, each with its answer: `done`, and the link or command that does it. */
    steps: GetStartedStep[];
}>();

defineEmits<{
    /** "See all steps" was clicked: open the guide's sheet. */
    open: [];
}>();

const done = computed(() => props.steps.filter((step) => step.done).length);
const step = computed(() => {
    const key = nextStep(props.steps);

    return props.steps.find((candidate) => candidate.key === key);
});
</script>

<template>
    <Card
        class="flex flex-row items-start gap-4 p-5"
        data-testid="get-started-next-step"
    >
        <span
            class="bg-primary text-primary-foreground flex size-11 shrink-0 items-center justify-center rounded-full"
        >
            <Rocket v-if="step" class="size-5" aria-hidden="true" />
            <CircleCheck v-else class="size-5" aria-hidden="true" />
        </span>

        <div class="flex min-w-0 flex-1 flex-col gap-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <p class="text-muted-foreground text-xs font-medium">
                    <template v-if="step">{{ $t('Next step') }} · </template>
                    {{
                        $t(':done of :total done', {
                            done: String(done),
                            total: String(steps.length),
                        })
                    }}
                </p>
                <Button variant="outline" size="sm" @click="$emit('open')">
                    {{ $t('See all steps') }}
                </Button>
            </div>

            <template v-if="step">
                <div>
                    <h2 class="text-lg font-semibold">{{ step.title }}</h2>
                    <p class="text-muted-foreground mt-1 text-sm">
                        {{ step.description }}
                    </p>
                </div>
                <Button
                    v-if="step.action.url"
                    size="sm"
                    class="self-start"
                    as-child
                >
                    <a :href="step.action.url">
                        {{ step.action.label ?? $t('Open') }}
                    </a>
                </Button>
                <CopyField
                    v-if="step.action.command"
                    class="max-w-md"
                    test-id="get-started-next-command"
                    :label="$t('Command')"
                    :value="step.action.command"
                />
            </template>

            <template v-else>
                <div>
                    <h2 class="text-lg font-semibold">
                        {{ $t('You are set up') }}
                    </h2>
                    <p class="text-muted-foreground mt-1 text-sm">
                        {{
                            $t(
                                'This page is yours now. This removes the guide from your app:',
                            )
                        }}
                    </p>
                </div>
                <CopyField
                    class="max-w-md"
                    test-id="get-started-next-remove"
                    :label="$t('Command that removes the guide')"
                    value="php artisan saucebase:module-remove get-started"
                />
            </template>
        </div>
    </Card>
</template>
