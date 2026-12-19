<?php

namespace Modules\GetStarted\Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Exceptions;
use InterNACHI\Modular\Support\ModuleConfig;
use InterNACHI\Modular\Support\ModuleRegistry;
use Mockery\MockInterface;
use Modules\AiChat\Settings\AiChatSettings;
use Modules\Billing\Models\Product;
use Modules\GetStarted\Steps;
use RuntimeException;
use Tests\TestCase;

/**
 * The guide's steps, its own and one set per Saucebase module: each is ticked from the
 * app's real state, and a module's steps show only where that module is installed.
 */
class StepsTest extends TestCase
{
    use RefreshDatabase;

    private function done(string $key): bool
    {
        $module = str($key)->before('.')->toString();

        if (app(ModuleRegistry::class)->module($module) === null) {
            $this->markTestSkipped("The {$module} module is not installed.");
        }

        return collect(app(Steps::class)->all())->firstWhere('key', $key)['done'];
    }

    public function test_the_guides_own_steps_come_first(): void
    {
        $this->assertSame(
            ['get-started.brand', 'get-started.module'],
            collect(app(Steps::class)->all())->take(2)->pluck('key')->all(),
        );
    }

    public function test_a_modules_steps_show_only_where_it_is_installed(): void
    {
        $steps = $this->partialMock(Steps::class, fn (MockInterface $mock) => $mock
            ->shouldAllowMockingProtectedMethods()
            ->shouldReceive('installed')->andReturn(false));

        $this->assertSame(['get-started'], collect($steps->all())->pluck('group')->unique()->values()->all());
    }

    /** One faulty check must not take every page down with it. */
    public function test_a_check_that_throws_leaves_its_step_to_do_and_is_reported(): void
    {
        Exceptions::fake();

        $steps = $this->partialMock(Steps::class, fn (MockInterface $mock) => $mock
            ->shouldAllowMockingProtectedMethods()
            ->shouldReceive('definitions')->andReturn([
                ['key' => 'get-started.broken', 'title' => 'Broken', 'done' => fn () => throw new RuntimeException('no such table')],
            ]));

        $this->assertFalse($steps->all()[0]['done']);
        Exceptions::assertReported(RuntimeException::class);
    }

    /** A link to a page the app renamed or dropped: the step stays, without the link. */
    public function test_a_link_that_cannot_be_built_is_dropped_and_reported(): void
    {
        Exceptions::fake();

        $steps = $this->partialMock(Steps::class, fn (MockInterface $mock) => $mock
            ->shouldAllowMockingProtectedMethods()
            ->shouldReceive('definitions')->andReturn([[
                'key' => 'get-started.gone',
                'title' => 'Gone',
                'action' => ['url' => fn () => throw new RuntimeException('Route [register] not defined.'), 'command' => 'php artisan about'],
                'done' => fn () => false,
            ]]));

        $this->assertSame(['command' => 'php artisan about'], $steps->all()[0]['action']);
        Exceptions::assertReported(RuntimeException::class);
    }

    /** A template's own module comes with the app: it is not the developer's first module. */
    public function test_the_first_module_is_one_the_developer_made(): void
    {
        $with = function (string $type): bool {
            $path = sys_get_temp_dir().'/get-started-'.uniqid();
            mkdir($path);
            file_put_contents("{$path}/composer.json", json_encode(['type' => $type]));

            $this->partialMock(ModuleRegistry::class, fn (MockInterface $mock) => $mock
                ->shouldReceive('modules')->andReturn(collect([new ModuleConfig('mine', $path)]))
                ->shouldReceive('module')->andReturn(null));

            return collect(app(Steps::class)->all())->firstWhere('key', 'get-started.module')['done'];
        };

        $this->assertFalse($with('saucebase-module'));
        $this->assertFalse($with('saucebase-template'));
        $this->assertTrue($with('laravel-module'));
    }

    public function test_auth_an_admin_account(): void
    {
        $user = $this->createUser();
        $this->assertFalse($this->done('auth.admin'));

        $this->artisan('auth:make-admin', ['email' => $user->email])->assertSuccessful();
        $this->assertTrue($this->done('auth.admin'));

        // With teams on (the tenancy module), roles are read per workspace: still found from inside one.
        setPermissionsTeamId('a-workspace');
        $this->assertTrue($this->done('auth.admin'));
    }

    public function test_billing_stripe_keys(): void
    {
        config(['services.stripe.secret_key' => null, 'services.stripe.webhook_secret' => null]);
        $this->assertFalse($this->done('billing.stripe'));

        config(['services.stripe.secret_key' => 'sk_test_x']);
        $this->assertFalse($this->done('billing.stripe'));

        config(['services.stripe.webhook_secret' => 'whsec_x']);
        $this->assertTrue($this->done('billing.stripe'));
    }

    public function test_billing_a_plan_on_the_pricing_page(): void
    {
        $this->assertFalse($this->done('billing.plan'));

        Product::factory()->create(['is_active' => true, 'is_visible' => false]);
        $this->assertFalse($this->done('billing.plan'));

        Product::factory()->create(['is_active' => true, 'is_visible' => true]);
        $this->assertTrue($this->done('billing.plan'));
    }

    public function test_ai_chat_a_provider_key_or_test_mode(): void
    {
        config(['ai-chat.test_mode' => false, 'ai.providers.'.config('ai.default').'.key' => null]);
        $this->assertFalse($this->done('ai-chat.provider'));

        config(['ai-chat.test_mode' => true]);
        $this->assertTrue($this->done('ai-chat.provider'));

        config(['ai-chat.test_mode' => false, 'ai.providers.'.config('ai.default').'.key' => 'sk-x']);
        $this->assertTrue($this->done('ai-chat.provider'));
        // A key for the provider of an offered model, not the default one: the chat works.
        config(['ai.providers.'.config('ai.default').'.key' => null]);
        $settings = app(AiChatSettings::class);
        $other = collect(array_keys(config('ai.providers')))->first(fn (string $provider): bool => $provider !== config('ai.default'));
        $settings->models = [['provider' => $other, 'model' => 'x']];
        $settings->api_keys = [$other => 'sk-y'];
        $settings->save();
        $this->assertTrue($this->done('ai-chat.provider'));
    }
}
