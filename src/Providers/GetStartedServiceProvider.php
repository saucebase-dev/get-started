<?php

namespace Modules\GetStarted\Providers;

use Inertia\Inertia;
use Modules\GetStarted\Steps;
use Saucebase\Core\Providers\ModuleServiceProvider;

class GetStartedServiceProvider extends ModuleServiceProvider
{
    /**
     * The setup steps, for the launcher on every page. On the developer's machine only, unless
     * `get-started.enabled` says otherwise: where it is off the prop is null, and no check runs.
     */
    protected function shareInertiaData(): void
    {
        Inertia::share('getStarted', fn (): ?array => Steps::shown() ? ['steps' => app(Steps::class)->all()] : null);
    }
}
