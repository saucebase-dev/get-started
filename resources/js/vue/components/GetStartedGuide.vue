<script setup lang="ts">
import { Button } from '@/components/ui/button';
import { CopyField } from '@/components/ui/saucebase';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { ChevronDown, Circle, CircleCheck, Rocket, X } from '@lucide/vue';
import { onClickOutside, onKeyStroke } from '@vueuse/core';
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue';
import { groupSteps, nextStep } from '../../lib/steps';
import type { GetStartedStep } from '../../types';

/**
 * The setup guide: a launcher in the corner of the page, and a sheet beside the page with
 * the steps. A step is ticked by the server, from the app's real state.
 */
const props = defineProps<{
    /** The steps, each with its answer: `done`, and the link or command that does it. */
    steps: GetStartedStep[];
}>();

/** Whether the sheet is open. Closed, the launcher shows in its place. */
const open = defineModel<boolean>('open', { default: false });

const done = computed(() => props.steps.filter((step) => step.done).length);
const groups = computed(() => groupSteps(props.steps));

// One step open at a time: the first that is still to do.
const shown = ref<string | null>(null);
watch(
    () => nextStep(props.steps),
    (key) => (shown.value = key),
    { immediate: true },
);

// The launcher: a bubble, and a card naming the next step once clicked.
const next = computed(() =>
    props.steps.find((step) => step.key === nextStep(props.steps)),
);
const expanded = ref(false);
const launcher = useTemplateRef<HTMLElement>('launcher');
onClickOutside(launcher, () => (expanded.value = false));
onKeyStroke('Escape', () => (expanded.value = false));
// The bubble and the card replace each other: focus goes to whichever is there now, when
// it was on the one that left (and not where an outside click put it).
watch(expanded, () => {
    const inside = launcher.value?.contains(document.activeElement);
    void nextTick(() => {
        if (inside || document.activeElement === document.body) {
            launcher.value?.querySelector('button')?.focus();
        }
    });
});
</script>

<template>
    <!--
        As the auth module's impersonation alert: a bubble, and a card when clicked. Where
        it sits is the page's: core's corner slot stacks it with the alert.
    -->
    <div v-show="!open" ref="launcher" data-get-started-launcher>
        <button
            v-if="!expanded"
            type="button"
            class="bg-primary text-primary-foreground animate-in fade-in zoom-in-95 ring-foreground relative flex size-10 cursor-pointer items-center justify-center rounded-xl shadow-lg ring-2 inset-shadow-sm inset-shadow-black/25 transition-all duration-300 hover:shadow-xl"
            data-testid="get-started-launcher"
            :title="$t('Get started')"
            :aria-expanded="false"
            @click="expanded = true"
        >
            <Rocket class="size-5" aria-hidden="true" />
            <span class="sr-only">
                {{
                    $t('Get started: :done of :total done', {
                        done: String(done),
                        total: String(steps.length),
                    })
                }}
            </span>
            <!-- Its badge, where the alert has its mask: how far along the setup is. -->
            <span
                class="bg-foreground text-background absolute -top-3 -left-3 flex h-7 min-w-7 items-center justify-center rounded-xl px-1.5 text-xs font-semibold tabular-nums shadow-lg"
                aria-hidden="true"
            >
                {{ done }}/{{ steps.length }}
            </span>
        </button>

        <div
            v-else
            class="bg-foreground text-background animate-in fade-in slide-in-from-right-5 relative w-80 rounded-xl shadow-2xl duration-300"
            data-testid="get-started-card"
        >
            <button
                type="button"
                class="flex w-full cursor-pointer items-center gap-3 rounded-xl p-3 pr-10 text-left"
                data-testid="get-started-open"
                @click="
                    expanded = false;
                    open = true;
                "
            >
                <span
                    class="bg-primary text-primary-foreground flex size-11 shrink-0 items-center justify-center rounded-full"
                >
                    <Rocket class="size-5" aria-hidden="true" />
                </span>
                <span class="min-w-0 flex-1">
                    <span class="text-background/80 block text-xs">
                        {{ next ? $t('Next up') : $t('Get started') }}
                        ·
                        {{
                            $t(':done of :total done', {
                                done: String(done),
                                total: String(steps.length),
                            })
                        }}
                    </span>
                    <span class="block truncate text-sm font-semibold">
                        {{ next?.title ?? $t('You are set up') }}
                    </span>
                </span>
            </button>
            <button
                type="button"
                class="text-background/80 hover:bg-background/10 hover:text-background absolute top-2 right-2 cursor-pointer rounded-lg p-1 transition-colors"
                :aria-label="$t('Close')"
                @click="expanded = false"
            >
                <X class="size-4" aria-hidden="true" />
            </button>
        </div>
    </div>

    <Sheet v-model:open="open" :modal="false">
        <SheetContent
            data-get-started-sheet
            class="overflow-y-auto"
            @interact-outside.prevent
        >
            <SheetHeader>
                <SheetTitle>{{ $t('Get started') }}</SheetTitle>
                <SheetDescription>
                    {{
                        $t(
                            ':done of :total done. Only you see this: it shows on your machine.',
                            {
                                done: String(done),
                                total: String(steps.length),
                            },
                        )
                    }}
                </SheetDescription>
            </SheetHeader>

            <div class="flex flex-col gap-6 px-4">
                <section
                    v-for="group in groups"
                    :key="group.name"
                    class="flex flex-col gap-2"
                >
                    <h3
                        v-if="group.name !== 'get-started'"
                        class="text-muted-foreground text-xs font-medium tracking-wide uppercase"
                    >
                        {{ $t('Set up :module', { module: group.name }) }}
                    </h3>
                    <ol class="flex flex-col gap-2">
                        <li
                            v-for="step in group.steps"
                            :key="step.key"
                            class="rounded-lg border"
                            :data-testid="`get-started-step-${step.key}`"
                            :data-done="step.done ? '' : undefined"
                        >
                            <button
                                type="button"
                                class="flex w-full items-center gap-3 p-3 text-left text-sm font-medium"
                                :aria-expanded="shown === step.key"
                                @click="
                                    shown = shown === step.key ? null : step.key
                                "
                            >
                                <CircleCheck
                                    v-if="step.done"
                                    class="size-5 shrink-0 text-emerald-600"
                                    aria-hidden="true"
                                />
                                <Circle
                                    v-else
                                    class="text-muted-foreground size-5 shrink-0"
                                    aria-hidden="true"
                                />
                                <span
                                    class="flex-1"
                                    :class="{
                                        'text-muted-foreground line-through':
                                            step.done,
                                    }"
                                >
                                    {{ step.title }}
                                </span>
                                <span class="sr-only">
                                    {{ step.done ? $t('Done') : $t('To do') }}
                                </span>
                                <ChevronDown
                                    class="text-muted-foreground size-4 shrink-0 transition-transform"
                                    :class="{
                                        'rotate-180': shown === step.key,
                                    }"
                                    aria-hidden="true"
                                />
                            </button>
                            <div
                                v-if="shown === step.key"
                                class="flex flex-col gap-3 px-3 pb-3 pl-11"
                            >
                                <p class="text-muted-foreground text-sm">
                                    {{ step.description }}
                                </p>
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
                                    :test-id="`get-started-command-${step.key}`"
                                    :label="$t('Command')"
                                    :value="step.action.command"
                                />
                            </div>
                        </li>
                    </ol>
                </section>
            </div>

            <SheetFooter>
                <p class="text-muted-foreground text-xs">
                    {{ $t('Finished? This removes the guide from your app:') }}
                </p>
                <CopyField
                    test-id="get-started-remove"
                    :label="$t('Command that removes the guide')"
                    value="php artisan saucebase:module-remove get-started"
                />
            </SheetFooter>
        </SheetContent>
    </Sheet>
</template>
