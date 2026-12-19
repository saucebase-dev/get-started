import '@modules/get-started/resources/css/style.css';
import { registerGlobalComponent } from '@saucebase/react/lib/globalComponents';
import { GetStartedDashboardSlot } from './components/GetStartedDashboardSlot';
import { GetStartedSlot } from './components/GetStartedSlot';

/**
 * GetStarted module setup
 * Called before the first render, on the server too
 */
export function setup() {
    // The app's root, not a layout: the guide follows the developer onto pages of their own.
    // Above the auth module's impersonation alert (100), which keeps the corner.
    registerGlobalComponent('app::corner.bottom-right', GetStartedSlot, {
        order: 200,
    });
    registerGlobalComponent(
        'dashboard::content.before',
        GetStartedDashboardSlot,
    );
}
