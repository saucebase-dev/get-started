import type { GetStartedStep } from '../types';

/** Steps for stories: two of the guide's own, one done auth step, one billing step. */
export const steps: GetStartedStep[] = [
    {
        key: 'get-started.brand',
        group: 'get-started',
        title: 'Add your logo',
        description:
            'The name is set. Upload a logo or an icon and it shows on every page.',
        action: { url: '#', label: 'Open brand settings' },
        done: false,
    },
    {
        key: 'get-started.module',
        group: 'get-started',
        title: 'Create your first module',
        description:
            'Your own feature lives in its own module, with a page in the sidebar.',
        action: { command: 'php artisan saucebase:recipe' },
        done: false,
    },
    {
        key: 'auth.admin',
        group: 'auth',
        title: 'Create your admin account',
        description:
            'Register, then make that account an admin with the command below.',
        action: {
            url: '#',
            label: 'Register',
            command: 'php artisan auth:make-admin you@example.com',
        },
        done: true,
    },
    {
        key: 'billing.stripe',
        group: 'billing',
        title: 'Connect Stripe',
        description:
            'Set STRIPE_SECRET_KEY, STRIPE_PUBLISHABLE_KEY and STRIPE_WEBHOOK_SECRET in .env, with your test keys.',
        action: { url: '#', label: 'Get your test keys' },
        done: false,
    },
];
