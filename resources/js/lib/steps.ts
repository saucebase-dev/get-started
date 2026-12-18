import type { GetStartedStep } from '../types';

export interface GetStartedGroup {
    /** `get-started` for the guide's own steps, else a module's name. */
    name: string;
    steps: GetStartedStep[];
}

/** The guide's own steps first, then each module's setup under its name. */
export function groupSteps(steps: GetStartedStep[]): GetStartedGroup[] {
    const names = [...new Set(steps.map((step) => step.group))].sort(
        (a, b) =>
            Number(b === 'get-started') - Number(a === 'get-started') ||
            a.localeCompare(b),
    );

    return names.map((name) => ({
        name,
        steps: steps.filter((step) => step.group === name),
    }));
}

/** The key of the first step still to do, in the order the guide lists them. */
export function nextStep(steps: GetStartedStep[]): string | null {
    return (
        groupSteps(steps)
            .flatMap((group) => group.steps)
            .find((step) => !step.done)?.key ?? null
    );
}
