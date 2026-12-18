import { expect, test } from '@e2e/fixtures';

test.describe('Get started guide', () => {
    test('it does not show where the guide is off, as in this run', async ({
        page,
    }) => {
        await page.goto('/');

        await expect(page.getByTestId('get-started-launcher')).toHaveCount(0);
        await expect(page.locator('[data-get-started-sheet]')).toHaveCount(0);
    });

    test.describe('turned on', () => {
        test.describe.configure({ mode: 'serial' });

        test.beforeEach(async ({ laravel }) => {
            await laravel.config('get-started.enabled', true);
            await laravel.callFunction(
                'Modules\\GetStarted\\Tests\\Support\\GuideTestHelper::clean',
            );
        });

        test('it opens by itself on the first page, once', async ({ page }) => {
            await page.goto('/');

            const sheet = page.locator('[data-get-started-sheet]');
            await expect(
                sheet.getByRole('heading', { name: 'Get started' }),
            ).toBeVisible();
            await expect(page.getByTestId('get-started-launcher')).toBeHidden();

            await page.reload();

            await expect(
                page.getByTestId('get-started-launcher'),
            ).toBeVisible();
            await expect(sheet).toHaveCount(0);
        });

        test('the launcher opens the guide, with the first step to do expanded', async ({
            page,
        }) => {
            await page.addInitScript(() =>
                localStorage.setItem('get-started:seen', '1'),
            );
            await page.goto('/');

            await page.getByTestId('get-started-launcher').click();
            await page.getByTestId('get-started-open').click();

            const sheet = page.locator('[data-get-started-sheet]');
            await expect(
                sheet.getByRole('link', { name: 'Open brand settings' }),
            ).toBeVisible();
            await expect(sheet.getByTestId('get-started-remove')).toHaveValue(
                'php artisan saucebase:module-remove get-started',
            );
        });

        test('closing the guide brings the launcher back', async ({ page }) => {
            await page.goto('/');

            const sheet = page.locator('[data-get-started-sheet]');
            await sheet.getByRole('button', { name: 'Close' }).click();

            // In core's corner slot, where what modules float stacks instead of overlapping.
            await expect(
                page
                    .locator('[data-corner="bottom-right"]')
                    .getByTestId('get-started-launcher'),
            ).toBeVisible();
        });

        // Needs the auth module, for a signed-in page.
        test('the dashboard names the next step, and opens the guide', async ({
            page,
            credentials,
            loginAs,
        }) => {
            await page.addInitScript(() =>
                localStorage.setItem('get-started:seen', '1'),
            );
            await loginAs(credentials.user);
            await page.goto('/dashboard');

            const panel = page.getByTestId('get-started-next-step');
            await expect(
                panel.getByRole('heading', { name: 'Add your logo' }),
            ).toBeVisible();

            await panel.getByRole('button', { name: 'See all steps' }).click();

            await expect(
                page
                    .locator('[data-get-started-sheet]')
                    .getByRole('heading', { name: 'Get started' }),
            ).toBeVisible();
        });

        test('a step is ticked once the app is set up for it', async ({
            page,
            laravel,
        }) => {
            await page.addInitScript(() =>
                localStorage.setItem('get-started:seen', '1'),
            );
            await page.goto('/');
            await page.getByTestId('get-started-launcher').click();
            await page.getByTestId('get-started-open').click();

            const brand = page.getByTestId(
                'get-started-step-get-started.brand',
            );
            await expect(brand).not.toHaveAttribute('data-done');

            await laravel.callFunction(
                'Modules\\GetStarted\\Tests\\Support\\GuideTestHelper::uploadLogo',
            );
            await page.reload();
            await page.getByTestId('get-started-launcher').click();
            await page.getByTestId('get-started-open').click();

            await expect(brand).toHaveAttribute('data-done');
        });
    });
});
