import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CopyField } from '@/components/ui/saucebase';
import { useT } from '@saucebase/react/i18n';
import { CircleCheck, Rocket } from 'lucide-react';
import { nextStep } from '../../lib/steps';
import type { GetStartedStep } from '../../types';

type Props = {
    /** The steps, each with its answer: `done`, and the link or command that does it. */
    steps: GetStartedStep[];
    /** "See all steps" was clicked: open the guide's sheet. */
    onOpen?: () => void;
};

/**
 * The step to do next, in the page: its title, what it is for, and the link or command
 * that does it. With every step done, it says how to remove the guide.
 */
export function GetStartedNextStep({ steps, onOpen }: Props) {
    const t = useT();
    const done = steps.filter((step) => step.done).length;
    const key = nextStep(steps);
    const step = steps.find((candidate) => candidate.key === key);

    return (
        <Card
            className="flex flex-row items-start gap-4 p-5"
            data-testid="get-started-next-step"
        >
            <span className="bg-primary text-primary-foreground flex size-11 shrink-0 items-center justify-center rounded-full">
                {step ? (
                    <Rocket className="size-5" aria-hidden="true" />
                ) : (
                    <CircleCheck className="size-5" aria-hidden="true" />
                )}
            </span>

            <div className="flex min-w-0 flex-1 flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-muted-foreground text-xs font-medium">
                        {step && <>{t('Next step')} · </>}
                        {t(':done of :total done', {
                            done: String(done),
                            total: String(steps.length),
                        })}
                    </p>
                    <Button variant="outline" size="sm" onClick={onOpen}>
                        {t('See all steps')}
                    </Button>
                </div>

                {step ? (
                    <>
                        <div>
                            <h2 className="text-lg font-semibold">
                                {step.title}
                            </h2>
                            <p className="text-muted-foreground mt-1 text-sm">
                                {step.description}
                            </p>
                        </div>
                        {step.action.url && (
                            <Button size="sm" className="self-start" asChild>
                                <a href={step.action.url}>
                                    {step.action.label ?? t('Open')}
                                </a>
                            </Button>
                        )}
                        {step.action.command && (
                            <CopyField
                                className="max-w-md"
                                testId="get-started-next-command"
                                label={t('Command')}
                                value={step.action.command}
                            />
                        )}
                    </>
                ) : (
                    <>
                        <div>
                            <h2 className="text-lg font-semibold">
                                {t('You are set up')}
                            </h2>
                            <p className="text-muted-foreground mt-1 text-sm">
                                {t(
                                    'This page is yours now. This removes the guide from your app:',
                                )}
                            </p>
                        </div>
                        <CopyField
                            className="max-w-md"
                            testId="get-started-next-remove"
                            label={t('Command that removes the guide')}
                            value="php artisan saucebase:module-remove get-started"
                        />
                    </>
                )}
            </div>
        </Card>
    );
}
