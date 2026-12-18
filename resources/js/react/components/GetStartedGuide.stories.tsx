import preview from '@/.storybook/preview';
import type { Decorator } from '@storybook/react-vite';
import { useState, type ComponentProps, type ComponentType } from 'react';
import { useArgs } from 'storybook/preview-api';
import { expect, waitFor, within } from 'storybook/test';
import { steps } from '../../lib/steps.fixture';
import { GetStartedGuide } from './GetStartedGuide';

type Args = ComponentProps<typeof GetStartedGuide>;

// The sheet is rendered at the end of the page, outside the story's own element.
const sheet = (canvasElement: HTMLElement) =>
    within(
        canvasElement.ownerDocument.querySelector<HTMLElement>(
            '[data-get-started-sheet]',
        )!,
    );

/** Holds `open`, so the launcher opens the sheet even where Controls can't re-render. */
function Opener({
    Story,
    args,
    onChange,
}: {
    Story: ComponentType<{ args: Args }>;
    args: Args;
    onChange: (open: boolean) => void;
}) {
    const [open, setOpen] = useState(args.open);
    const [control, setControl] = useState(args.open);
    if (args.open !== control) {
        setControl(args.open);
        setOpen(args.open);
    }

    return (
        <Story
            args={{
                ...args,
                open,
                onOpenChange: (value) => {
                    setOpen(value);
                    onChange(value);
                },
            }}
        />
    );
}

// Stands in for the slot, which holds `open`. The handler is the decorator's, not an
// arg, so the docs can print the snippet.
const holdOpen: Decorator<Args> = (Story, { args }) => {
    const [, updateArgs] = useArgs();

    return (
        <Opener
            Story={Story as ComponentType<{ args: Args }>}
            args={args}
            onChange={(open) => updateArgs({ open })}
        />
    );
};

/**
 * The setup guide of a new app: a launcher in the corner, and a sheet beside the page
 * listing the first steps. The guide's own steps come first, then each installed
 * module's under its name. A step is ticked by the server, from the app's real state.
 *
 * `GetStartedSlot` puts it on every page, on the developer's machine only, and opens it
 * by itself the first time.
 */
const meta = preview.meta({
    title: 'GetStarted/GetStartedGuide',
    component: GetStartedGuide,
    args: { steps, open: false },
    parameters: { layout: 'fullscreen' },
    decorators: [
        holdOpen,
        // Room for the launcher, which sits in the corner of the window.
        (Story) => (
            <div className="h-96">
                <Story />
            </div>
        ),
    ],
});
export default meta;

/** Closed: a bubble in the corner, small enough to stay out of the page's way, with how many steps are done. */
export const Launcher = meta.story({
    play: async ({ canvas }) => {
        await expect(
            canvas.getByRole('button', { name: 'Get started: 1 of 4 done' }),
        ).toHaveTextContent('1/4');
    },
});

/** Clicked, the bubble becomes a card naming the step to do next. Escape makes it a bubble again. */
export const NextUp = meta.story({
    play: async ({ canvas, userEvent }) => {
        await userEvent.click(
            canvas.getByRole('button', { name: /Get started/ }),
        );

        const card = canvas.getByRole('button', { name: /Next up/ });
        await expect(card).toHaveTextContent('Add your logo');
        // Focus follows the swap: the clicked bubble is gone, and a keyboard user keeps their place.
        await waitFor(() => expect(card).toHaveFocus());

        await userEvent.keyboard('{Escape}');

        // It fades in.
        await waitFor(() =>
            expect(
                canvas.getByRole('button', { name: /Get started/ }),
            ).toBeVisible(),
        );
        await waitFor(() =>
            expect(
                canvas.getByRole('button', { name: /Get started/ }),
            ).toHaveFocus(),
        );
    },
});

/** The card opens the sheet, and the launcher hides while it is open. */
export const Opening = meta.story({
    play: async ({ canvas, canvasElement, userEvent }) => {
        await userEvent.click(
            canvas.getByRole('button', { name: /Get started/ }),
        );
        await userEvent.click(canvas.getByRole('button', { name: /Next up/ }));

        await waitFor(() =>
            expect(
                sheet(canvasElement).getByRole('heading', {
                    name: 'Get started',
                }),
            ).toBeVisible(),
        );
        await expect(
            canvas.queryByRole('button', { name: /Next up/ }),
        ).toBeNull();
    },
});

/** Open: the first step to do is expanded, with its link. Modules follow, by name. */
export const Open = meta.story({
    args: { open: true },
    play: async ({ canvasElement }) => {
        const guide = sheet(canvasElement);

        await expect(
            guide.getByRole('link', { name: 'Open brand settings' }),
        ).toBeVisible();
        await expect(guide.getByText('Set up auth')).toBeVisible();
        await expect(guide.getByText('Set up billing')).toBeVisible();
    },
});

/** Another step, opened by hand: the one before it closes. Its command can be copied. */
export const AnotherStep = meta.story({
    args: { open: true },
    play: async ({ canvasElement, userEvent }) => {
        const guide = sheet(canvasElement);

        await userEvent.click(
            guide.getByRole('button', { name: /Create your first module/ }),
        );

        await expect(
            guide.getByDisplayValue('php artisan saucebase:recipe'),
        ).toBeVisible();
        await expect(
            guide.queryByRole('link', { name: 'Open brand settings' }),
        ).toBeNull();
    },
});

/** Everything done: no step is expanded, and the footer says how to remove the guide. */
export const AllDone = meta.story({
    args: {
        open: true,
        steps: steps.map((step) => ({ ...step, done: true })),
    },
    play: async ({ canvasElement }) => {
        const guide = sheet(canvasElement);

        await expect(guide.getByText(/4 of 4 done/)).toBeVisible();
        await expect(guide.queryByRole('link')).toBeNull();
        await expect(
            guide.getByDisplayValue(
                'php artisan saucebase:module-remove get-started',
            ),
        ).toBeVisible();
    },
});

/** An app with no module installed: the guide's own steps, with no group headings. */
export const OwnStepsOnly = meta.story({
    args: {
        open: true,
        steps: steps.filter((step) => step.group === 'get-started'),
    },
    play: async ({ canvasElement }) => {
        await expect(sheet(canvasElement).queryByText(/Set up/)).toBeNull();
    },
});
