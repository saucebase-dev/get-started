import preview from '@/.storybook/preview';
import { expect, fn } from 'storybook/test';
import { steps } from '../../lib/steps.fixture';
import { GetStartedNextStep } from './GetStartedNextStep';

/**
 * The guide on the dashboard: the one step to do next, in the page itself, so a new
 * developer who signs in sees an action and not a welcome message. The other steps are
 * a click away, in the guide's sheet.
 *
 * `GetStartedDashboardSlot` puts it above the dashboard's own content.
 */
const meta = preview.meta({
    title: 'GetStarted/GetStartedNextStep',
    component: GetStartedNextStep,
    args: { steps, onOpen: fn() },
    decorators: [
        (Story) => (
            <div className="w-3xl">
                <Story />
            </div>
        ),
    ],
});
export default meta;

/** The first step to do, with its link, and how far along the setup is. */
export const Default = meta.story({
    play: async ({ canvas }) => {
        await expect(
            canvas.getByRole('heading', { name: 'Add your logo' }),
        ).toBeVisible();
        await expect(canvas.getByText(/1 of 4 done/)).toBeVisible();
        await expect(
            canvas.getByRole('link', { name: 'Open brand settings' }),
        ).toBeVisible();
    },
});

/** A step done with a command: it can be copied from the page. */
export const WithCommand = meta.story({
    args: {
        steps: steps.map((step, index) => ({ ...step, done: index === 0 })),
    },
    play: async ({ canvas }) => {
        await expect(
            canvas.getByDisplayValue('php artisan saucebase:recipe'),
        ).toBeVisible();
    },
});

/** "See all steps" asks for the guide's sheet. */
export const SeeAllSteps = meta.story({
    play: async ({ args, canvas, userEvent }) => {
        await userEvent.click(
            canvas.getByRole('button', { name: 'See all steps' }),
        );

        await expect(args.onOpen).toHaveBeenCalledOnce();
    },
});

/** Everything done: the page says so, and how to remove the guide. */
export const AllDone = meta.story({
    args: { steps: steps.map((step) => ({ ...step, done: true })) },
    play: async ({ canvas }) => {
        await expect(
            canvas.getByRole('heading', { name: 'You are set up' }),
        ).toBeVisible();
        await expect(
            canvas.getByDisplayValue(
                'php artisan saucebase:module-remove get-started',
            ),
        ).toBeVisible();
    },
});
