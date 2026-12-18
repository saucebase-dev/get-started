<?php

namespace Modules\GetStarted\Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Collection;
use Inertia\Testing\AssertableInertia;
use Saucebase\Core\Navigation\Navigation;
use Saucebase\Core\Settings\GeneralSettings;
use Tests\TestCase;

/**
 * The guide for whoever just installed the app: every page carries the setup steps,
 * on the developer's machine only.
 */
class GetStartedTest extends TestCase
{
    use RefreshDatabase;

    public function test_pages_carry_the_steps_on_a_developers_machine(): void
    {
        $this->app->detectEnvironment(fn (): string => 'local');

        $this->get('/')->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page
            ->where('getStarted.steps', fn (Collection $steps): bool => $steps->firstWhere('key', 'get-started.brand')['group'] === 'get-started'
                && $steps->firstWhere('key', 'get-started.brand')['done'] === false));
    }

    public function test_the_brand_step_is_done_once_a_logo_or_an_icon_is_uploaded(): void
    {
        $this->app->detectEnvironment(fn (): string => 'local');

        $brand = app(GeneralSettings::class);
        $brand->site_icon_on_light = 'site-branding/icon.png';
        $brand->save();

        $this->get('/')->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page
            ->where('getStarted.steps', fn (Collection $steps): bool => $steps->firstWhere('key', 'get-started.brand')['done'] === true));
    }

    public function test_there_is_no_guide_anywhere_else(): void
    {
        foreach (['production', 'staging', 'testing'] as $environment) {
            $this->app->detectEnvironment(fn (): string => $environment);

            $this->get('/')->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page
                ->where('getStarted', null));
        }
    }

    /** `GET_STARTED_ENABLED` decides instead of the environment: off at home, or on for the E2E run. */
    public function test_the_setting_overrides_the_environment(): void
    {
        $this->app->detectEnvironment(fn (): string => 'local');
        config(['get-started.enabled' => false]);
        $this->get('/')->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page->where('getStarted', null));

        $this->app->detectEnvironment(fn (): string => 'e2e');
        config(['get-started.enabled' => true]);
        $this->get('/')->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page->has('getStarted.steps'));
    }

    /** Links for the developer, not for their users: they come and go with the guide. */
    public function test_the_sidebar_links_to_the_docs_and_to_github_only_where_the_guide_shows(): void
    {
        $links = fn (): string => (string) json_encode(app(Navigation::class)->treeGrouped());

        $this->app->detectEnvironment(fn (): string => 'local');
        $this->assertStringContainsString('docs.saucebase.dev', $links());
        $this->assertStringContainsString('github.com\\/saucebase-dev', $links());

        $this->app->detectEnvironment(fn (): string => 'production');
        $this->assertStringNotContainsString('docs.saucebase.dev', $links());
        $this->assertStringNotContainsString('github.com', $links());
    }
}
