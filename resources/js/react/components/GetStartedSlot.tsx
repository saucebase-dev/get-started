import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { GetStartedGuide } from './GetStartedGuide';

const SEEN = 'get-started:seen';

/**
 * The guide on every page: the server shares the steps as the `getStarted` page prop, on
 * the developer's machine only. Covered by the module's E2E tests, not by stories.
 */
export function GetStartedSlot() {
    const steps = usePage().props.getStarted?.steps ?? [];
    const hasSteps = steps.length > 0;
    const [open, setOpen] = useState(false);

    // The dashboard's next-step panel (`GetStartedDashboardSlot`) asks for the sheet with this.
    useEffect(() => {
        const show = () => setOpen(true);

        window.addEventListener('get-started:open', show);
        return () => window.removeEventListener('get-started:open', show);
    }, []);

    // Opens by itself once, on the first page a new app shows; after that, on a click.
    // In an effect: the server renders it closed, and has no storage to read.
    useEffect(() => {
        if (hasSteps && !localStorage.getItem(SEEN)) {
            localStorage.setItem(SEEN, '1');
            setOpen(true);
        }
    }, [hasSteps]);

    if (!hasSteps) {
        return null;
    }

    return <GetStartedGuide steps={steps} open={open} onOpenChange={setOpen} />;
}
