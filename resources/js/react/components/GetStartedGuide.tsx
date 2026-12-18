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
import { cn } from '@/lib/utils';
import { useT } from '@saucebase/react/i18n';
import { ChevronDown, Circle, CircleCheck, Rocket, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { groupSteps, nextStep } from '../../lib/steps';
import type { GetStartedStep } from '../../types';

type Props = {
    /** The steps, each with its answer: `done`, and the link or command that does it. */
    steps: GetStartedStep[];
    /** Whether the sheet is open. Closed, the launcher shows in its place. */
    open?: boolean;
    /** The launcher and the sheet's close button. Whoever shows the guide holds `open`. */
    onOpenChange?: (open: boolean) => void;
};

/**
 * The setup guide: a launcher in the corner of the page, and a sheet beside the page with
 * the steps. A step is ticked by the server, from the app's real state.
 */
export function GetStartedGuide({ steps, open = false, onOpenChange }: Props) {
    const t = useT();
    const done = steps.filter((step) => step.done).length;
    const groups = groupSteps(steps);

    // One step open at a time: the first that is still to do.
    const nextKey = nextStep(steps);
    const [shown, setShown] = useState(nextKey);
    const [followed, setFollowed] = useState(nextKey);
    if (nextKey !== followed) {
        setFollowed(nextKey);
        setShown(nextKey);
    }

    // The launcher: a bubble, and a card naming the next step once clicked.
    const next = steps.find((step) => step.key === nextKey);
    const [expanded, setExpanded] = useState(false);
    const launcher = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!expanded) return;

        function handleClickOutside(e: MouseEvent) {
            if (
                launcher.current &&
                !launcher.current.contains(e.target as Node)
            ) {
                setExpanded(false);
            }
        }

        function handleKeyDown(e: KeyboardEvent) {
            if (e.key === 'Escape') setExpanded(false);
        }

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [expanded]);

    // The bubble and the card replace each other: focus goes to whichever is there now.
    // Not on the first render, and not where an outside click put it.
    const swapped = useRef(false);
    useEffect(() => {
        if (!swapped.current) {
            swapped.current = true;
            return;
        }

        if (
            document.activeElement === document.body ||
            launcher.current?.contains(document.activeElement)
        ) {
            launcher.current?.querySelector('button')?.focus();
        }
    }, [expanded]);

    return (
        <>
            {/*
                As the auth module's impersonation alert: a bubble, and a card when clicked.
                Where it sits is the page's: core's corner slot stacks it with the alert.
            */}
            <div
                ref={launcher}
                style={open ? { display: 'none' } : undefined}
                data-get-started-launcher
            >
                {!expanded ? (
                    <button
                        type="button"
                        className="bg-primary text-primary-foreground animate-in fade-in zoom-in-95 ring-foreground relative flex size-10 cursor-pointer items-center justify-center rounded-xl shadow-lg ring-2 inset-shadow-sm inset-shadow-black/25 transition-all duration-300 hover:shadow-xl"
                        data-testid="get-started-launcher"
                        title={t('Get started')}
                        aria-expanded={false}
                        onClick={() => setExpanded(true)}
                    >
                        <Rocket className="size-5" aria-hidden="true" />
                        <span className="sr-only">
                            {t('Get started: :done of :total done', {
                                done: String(done),
                                total: String(steps.length),
                            })}
                        </span>
                        {/* Its badge, where the alert has its mask: how far along the setup is. */}
                        <span
                            className="bg-foreground text-background absolute -top-3 -left-3 flex h-7 min-w-7 items-center justify-center rounded-xl px-1.5 text-xs font-semibold tabular-nums shadow-lg"
                            aria-hidden="true"
                        >
                            {done}/{steps.length}
                        </span>
                    </button>
                ) : (
                    <div
                        className="bg-foreground text-background animate-in fade-in slide-in-from-right-5 relative w-80 rounded-xl shadow-2xl duration-300"
                        data-testid="get-started-card"
                    >
                        <button
                            type="button"
                            className="flex w-full cursor-pointer items-center gap-3 rounded-xl p-3 pr-10 text-left"
                            data-testid="get-started-open"
                            onClick={() => {
                                setExpanded(false);
                                onOpenChange?.(true);
                            }}
                        >
                            <span className="bg-primary text-primary-foreground flex size-11 shrink-0 items-center justify-center rounded-full">
                                <Rocket className="size-5" aria-hidden="true" />
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="text-background/80 block text-xs">
                                    {next ? t('Next up') : t('Get started')} ·{' '}
                                    {t(':done of :total done', {
                                        done: String(done),
                                        total: String(steps.length),
                                    })}
                                </span>
                                <span className="block truncate text-sm font-semibold">
                                    {next?.title ?? t('You are set up')}
                                </span>
                            </span>
                        </button>
                        <button
                            type="button"
                            className="text-background/80 hover:bg-background/10 hover:text-background absolute top-2 right-2 cursor-pointer rounded-lg p-1 transition-colors"
                            aria-label={t('Close')}
                            onClick={() => setExpanded(false)}
                        >
                            <X className="size-4" aria-hidden="true" />
                        </button>
                    </div>
                )}
            </div>

            <Sheet open={open} onOpenChange={onOpenChange} modal={false}>
                <SheetContent
                    data-get-started-sheet
                    className="overflow-y-auto"
                    onInteractOutside={(event) => event.preventDefault()}
                >
                    <SheetHeader>
                        <SheetTitle>{t('Get started')}</SheetTitle>
                        <SheetDescription>
                            {t(
                                ':done of :total done. Only you see this: it shows on your machine.',
                                {
                                    done: String(done),
                                    total: String(steps.length),
                                },
                            )}
                        </SheetDescription>
                    </SheetHeader>

                    <div className="flex flex-col gap-6 px-4">
                        {groups.map((group) => (
                            <section
                                key={group.name}
                                className="flex flex-col gap-2"
                            >
                                {group.name !== 'get-started' && (
                                    <h3 className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                                        {t('Set up :module', {
                                            module: group.name,
                                        })}
                                    </h3>
                                )}
                                <ol className="flex flex-col gap-2">
                                    {group.steps.map((step) => (
                                        <li
                                            key={step.key}
                                            className="rounded-lg border"
                                            data-testid={`get-started-step-${step.key}`}
                                            data-done={
                                                step.done ? '' : undefined
                                            }
                                        >
                                            <button
                                                type="button"
                                                className="flex w-full items-center gap-3 p-3 text-left text-sm font-medium"
                                                aria-expanded={
                                                    shown === step.key
                                                }
                                                onClick={() =>
                                                    setShown(
                                                        shown === step.key
                                                            ? null
                                                            : step.key,
                                                    )
                                                }
                                            >
                                                {step.done ? (
                                                    <CircleCheck
                                                        className="size-5 shrink-0 text-emerald-600"
                                                        aria-hidden="true"
                                                    />
                                                ) : (
                                                    <Circle
                                                        className="text-muted-foreground size-5 shrink-0"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                                <span
                                                    className={cn(
                                                        'flex-1',
                                                        step.done &&
                                                            'text-muted-foreground line-through',
                                                    )}
                                                >
                                                    {step.title}
                                                </span>
                                                <span className="sr-only">
                                                    {step.done
                                                        ? t('Done')
                                                        : t('To do')}
                                                </span>
                                                <ChevronDown
                                                    className={cn(
                                                        'text-muted-foreground size-4 shrink-0 transition-transform',
                                                        shown === step.key &&
                                                            'rotate-180',
                                                    )}
                                                    aria-hidden="true"
                                                />
                                            </button>
                                            {shown === step.key && (
                                                <div className="flex flex-col gap-3 px-3 pb-3 pl-11">
                                                    <p className="text-muted-foreground text-sm">
                                                        {step.description}
                                                    </p>
                                                    {step.action.url && (
                                                        <Button
                                                            size="sm"
                                                            className="self-start"
                                                            asChild
                                                        >
                                                            <a
                                                                href={
                                                                    step.action
                                                                        .url
                                                                }
                                                            >
                                                                {step.action
                                                                    .label ??
                                                                    t('Open')}
                                                            </a>
                                                        </Button>
                                                    )}
                                                    {step.action.command && (
                                                        <CopyField
                                                            testId={`get-started-command-${step.key}`}
                                                            label={t('Command')}
                                                            value={
                                                                step.action
                                                                    .command
                                                            }
                                                        />
                                                    )}
                                                </div>
                                            )}
                                        </li>
                                    ))}
                                </ol>
                            </section>
                        ))}
                    </div>

                    <SheetFooter>
                        <p className="text-muted-foreground text-xs">
                            {t(
                                'Finished? This removes the guide from your app:',
                            )}
                        </p>
                        <CopyField
                            testId="get-started-remove"
                            label={t('Command that removes the guide')}
                            value="php artisan saucebase:module-remove get-started"
                        />
                    </SheetFooter>
                </SheetContent>
            </Sheet>
        </>
    );
}
