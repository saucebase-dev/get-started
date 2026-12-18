import type { GetStartedStep } from '.';

declare module '@inertiajs/core' {
    interface PageProps {
        /** Null everywhere but on the developer's machine. */
        getStarted?: { steps: GetStartedStep[] } | null;
    }
}

export {};
