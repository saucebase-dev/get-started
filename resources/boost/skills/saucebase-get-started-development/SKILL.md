---
name: saucebase-get-started-development
description: Work on the Get Started module (modules/get-started), the setup guide of a new app - its steps and their checks, the floating bubble and sheet, the dashboard's next-step panel, and where it shows. Use when adding or changing a step, the guide's UI, or its tests.
---

# Get Started Module

Paths are relative to `modules/get-started/` unless they say otherwise. Commands run from the application root.

The setup guide a new app shows its developer: steps that tick themselves from the app's real state. It shows on the developer's machine only, and is removed with `php artisan saucebase:module-remove get-started`.

## Key Files

| Layer | Files |
|-------|-------|
| Steps | `src/Steps.php` - every step (`definitions()`), which ones show (`all()`), and `Steps::shown()`: whether the guide shows at all |
| Provider | `GetStartedServiceProvider` - shares the `getStarted` Inertia prop (`{steps}`, or null where the guide does not show) |
| Navigation | `routes/navigation.php` - the sidebar's Documentation and GitHub links, only where the guide shows |
| Config | `config/config.php` - `enabled` (`GET_STARTED_ENABLED`); unset means local only |
| Shared JS | `resources/js/lib/steps.ts` (`groupSteps`, `nextStep`), `steps.fixture.ts` (stories), `resources/js/types/` |
| Components | `resources/js/{vue,react}/components/`: `GetStartedGuide` (bubble, card, sheet; props only, with stories), `GetStartedNextStep` (the dashboard panel; props only, with stories), `GetStartedSlot` and `GetStartedDashboardSlot` (read the page; covered by E2E) |
| CSS | `resources/css/style.css` - the sheet pushes the page on wide screens |

No routes, pages, controllers, tables, settings or patches.

## Patterns

### Every step lives here
Steps for other modules (auth, billing, ai-chat) are defined in `Steps::definitions()`, not in those modules: core and the modules know nothing of the guide. A step's key is `<group>.<name>`; the group is `get-started` for the guide's own steps (always shown) or a module's name (shown only while that module is installed). Name another module's classes only inside the step's closures, so the file loads without that module.

Only released modules get steps. Add a module's steps when it is released.

### A step answers from real state
`done` is a closure reading what the app really has (a logo uploaded, Stripe configured, a displayable product). No "mark as done", no stored progress. A check that throws is reported and counts as not done, so one module's failure never breaks every page.

The admin check reads `model_has_roles` directly: under tenancy, Spatie's team scoping hides roles of other workspaces and `User::role()` throws for a role the workspace lacks.

### Where it shows
`Steps::shown()`: `config('get-started.enabled')`, or `app()->isLocal()` when unset. The prop is null and no check runs where it is false. The setting exists for E2E (`APP_ENV=e2e`) and to hide the guide without removing it; never turn it on in production, the steps reveal what is configured.

### Frontend placement
- The bubble registers in core's `app::corner.bottom-right` slot (order 200, above auth's impersonation alert at 100). It does not position itself: the slot stacks what modules float there.
- The dashboard panel registers in `dashboard::content.before`, a slot on every signed-in page, so `GetStartedDashboardSlot` renders on the `Dashboard` page only.
- The panel and the sheet are in different slots: the panel dispatches the window event `get-started:open`, and `GetStartedSlot` listens.
- The sheet opens by itself once (localStorage `get-started:seen`), after mount: the server renders it closed.

### Removable with nothing left behind
No migration, setting, patch or core change may be added. `saucebase:module-remove` must leave the app as it was.

## Testing

```bash
php artisan test --testsuite=Modules --filter='^Modules\\GetStarted\\Tests'   # PHPUnit
npx vitest run modules/get-started                                            # lib
npx playwright test --project="@get-started*"                                 # E2E
```

- `tests/Feature/StepsTest.php` skips a module's step tests where that module is not installed; CI installs auth, billing and ai-chat.
- E2E turns the guide on with `laravel.config('get-started.enabled', true)` and resets brand assets through `tests/Support/GuideTestHelper`.
- Stories: `GetStartedGuide` and `GetStartedNextStep`, both stacks.

## Gotchas

- In dev SSR, an edited component registers again as a new object; core's registry replaces an entry from the same file, or dead server-rendered copies would cover the live bubble.
- The sheet is non-modal, with no overlay; outside clicks do not close it.
- `style.css` ships in every environment, so each rule applies only while the sheet is on the page. It moves core's right-hand corners with `--corner-inset-right`.
- With no auth module there is no dashboard, so the panel never shows; the bubble and sheet still do.
