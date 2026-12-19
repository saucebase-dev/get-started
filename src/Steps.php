<?php

namespace Modules\GetStarted;

use Closure;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use InterNACHI\Modular\Support\ModuleConfig;
use InterNACHI\Modular\Support\ModuleRegistry;
use Modules\AiChat\Settings\AiChatSettings;
use Modules\Billing\Filament\Resources\Products\ProductResource;
use Modules\Billing\Models\Product;
use Modules\Billing\Services\PaymentGatewayManager;
use Saucebase\Core\Filament\Pages\GeneralSettings as GeneralSettingsPage;
use Saucebase\Core\Settings\GeneralSettings;
use Throwable;

/**
 * The guide's steps: its own, then the setup each installed Saucebase module needs.
 *
 * They all live here, so removing this module removes the guide whole: core and the other
 * modules know nothing of it. The price is that a step names another module's config key,
 * class or command: when that module renames one, fix it here. A module's classes are
 * named only inside callbacks, which run only where the module is installed.
 */
class Steps
{
    public function __construct(private readonly ModuleRegistry $modules) {}

    /**
     * Whether the guide shows: on the developer's machine only, unless
     * `get-started.enabled` says otherwise.
     */
    public static function shown(): bool
    {
        return (bool) (config('get-started.enabled') ?? app()->isLocal());
    }

    /**
     * Each step with its answers worked out: links built, and `done` read from the app's
     * state as it is now. A step's group is its key up to the first dot.
     *
     * @return list<array{key: string, group: string, title: string, description: string, action: array<string, string>, done: bool}>
     */
    public function all(): array
    {
        return collect($this->definitions())
            ->map(fn (array $step): array => $step + ['group' => Str::before($step['key'], '.')])
            ->filter(fn (array $step): bool => $step['group'] === 'get-started' || $this->installed($step['group']))
            ->map(fn (array $step): array => [
                'key' => $step['key'],
                'group' => $step['group'],
                'title' => __($step['title']),
                'description' => __($step['description'] ?? ''),
                'action' => array_filter(array_map($this->resolve(...), $step['action'] ?? []), is_string(...)),
                'done' => $this->check($step['done']),
            ])
            ->values()
            ->all();
    }

    protected function installed(string $module): bool
    {
        return $this->modules->module($module) !== null;
    }

    /**
     * A link the app can no longer build (a renamed route, a panel it dropped) is left out
     * and reported, as a failing check is.
     */
    private function resolve(mixed $value): mixed
    {
        try {
            return $value instanceof Closure ? $value() : $value;
        } catch (Throwable $e) {
            report($e);

            return null;
        }
    }

    /**
     * A check that throws leaves its step to do, and is reported: one faulty step must not
     * take down every page the guide is on.
     */
    private function check(Closure $done): bool
    {
        try {
            return (bool) $done();
        } catch (Throwable $e) {
            report($e);

            return false;
        }
    }

    /**
     * In the order the guide lists them. `action` holds a `url` with its `label`, a
     * `command` to copy, or both; a link is a callback, as its route is built when read.
     *
     * @return list<array{key: string, title: string, description?: string, action?: array<string, string|Closure>, done: Closure}>
     */
    protected function definitions(): array
    {
        return [
            [
                'key' => 'get-started.brand',
                'title' => 'Add your logo',
                'description' => 'The name is set. Upload a logo or an icon and it shows on every page.',
                'action' => ['url' => fn (): string => GeneralSettingsPage::getUrl(panel: 'admin'), 'label' => 'Open brand settings'],
                'done' => function (): bool {
                    $brand = app(GeneralSettings::class);

                    return filled($brand->site_logo_on_light) || filled($brand->site_logo_on_dark)
                        || filled($brand->site_icon_on_light) || filled($brand->site_icon_on_dark);
                },
            ],
            [
                'key' => 'get-started.module',
                'title' => 'Create your first module',
                'description' => 'Your own feature lives in its own module, with a page in the sidebar.',
                'action' => ['command' => 'php artisan saucebase:recipe'],
                // A module Saucebase publishes is a `saucebase-module`, and a template's own is a
                // `saucebase-template`; one made from a recipe is neither.
                'done' => fn (): bool => $this->modules->modules()->contains(
                    fn (ModuleConfig $module): bool => ! in_array(json_decode((string) @file_get_contents($module->path('composer.json')), true)['type'] ?? null, ['saucebase-module', 'saucebase-template'], true),
                ),
            ],
            [
                'key' => 'auth.admin',
                'title' => 'Create your admin account',
                'description' => 'Register, then make that account an admin with the command below.',
                'action' => ['url' => fn (): string => route('register'), 'label' => 'Register', 'command' => 'php artisan auth:make-admin you@example.com'],
                // Read from the tables: the `roles` relation only sees the roles of the workspace
                // being visited (teams, with the tenancy module), where nobody is admin.
                'done' => function (): bool {
                    $tables = config('permission.table_names');

                    return DB::table($tables['model_has_roles'])
                        ->whereIn(
                            config('permission.column_names.role_pivot_key') ?? 'role_id',
                            DB::table($tables['roles'])->where('name', 'admin')->select('id'),
                        )
                        ->exists();
                },
            ],
            [
                'key' => 'billing.stripe',
                'title' => 'Connect Stripe',
                'description' => 'Set STRIPE_SECRET_KEY, STRIPE_PUBLISHABLE_KEY and STRIPE_WEBHOOK_SECRET in .env, with your test keys.',
                'action' => ['url' => 'https://dashboard.stripe.com/test/apikeys', 'label' => 'Get your test keys'],
                'done' => fn (): bool => app(PaymentGatewayManager::class)->isConfigured('stripe'),
            ],
            [
                'key' => 'billing.plan',
                'title' => 'Put a plan on the pricing page',
                'description' => 'Import your Stripe products with the command below, then mark one as visible.',
                'action' => [
                    'url' => fn (): string => ProductResource::getUrl(panel: 'admin'),
                    'label' => 'Open products',
                    'command' => 'php artisan billing:sync-catalog',
                ],
                'done' => fn (): bool => Product::displayable()->exists(),
            ],
            [
                'key' => 'ai-chat.provider',
                'title' => 'Give the chat a provider key',
                'description' => 'Add a key in the AI chat settings. With no key yet, AI_CHAT_TEST_MODE=true in .env answers with a demo provider.',
                'action' => ['url' => fn (): string => \Modules\AiChat\Filament\Pages\AiChatSettings::getUrl(panel: 'admin'), 'label' => 'Open AI chat settings'],
                // A key for the default provider, or for the provider of any model the chat offers.
                'done' => fn (): bool => config('ai-chat.test_mode') || app(AiChatSettings::class)->hasKey(null) || app(AiChatSettings::class)->available() !== [],
            ],
        ];
    }
}
