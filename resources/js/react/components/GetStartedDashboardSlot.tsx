import { usePage } from '@inertiajs/react';
import { GetStartedNextStep } from './GetStartedNextStep';

// The sheet lives in another slot (`GetStartedSlot`), which listens for this.
const open = () => window.dispatchEvent(new Event('get-started:open'));

/**
 * The next step, above the dashboard's own content. The slot it fills is on every
 * signed-in page, so it shows on the dashboard only.
 */
export function GetStartedDashboardSlot() {
    const page = usePage();
    const steps =
        page.component === 'Dashboard'
            ? (page.props.getStarted?.steps ?? [])
            : [];

    if (!steps.length) {
        return null;
    }

    return (
        <div className="px-6 pt-6">
            <GetStartedNextStep steps={steps} onOpen={open} />
        </div>
    );
}
