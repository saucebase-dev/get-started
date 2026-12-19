<?php

namespace Modules\GetStarted\Tests\Support;

use Saucebase\Core\Settings\GeneralSettings;

/** What the E2E tests change in the app, called through laravel-playwright. */
class GuideTestHelper
{
    /** The brand as a new app has it: no logo, no icon. */
    public static function clean(): void
    {
        self::brand(null);
    }

    public static function uploadLogo(): void
    {
        self::brand('site-branding/icon.png');
    }

    private static function brand(?string $icon): void
    {
        $brand = app(GeneralSettings::class);
        $brand->site_logo_on_light = null;
        $brand->site_logo_on_dark = null;
        $brand->site_icon_on_light = $icon;
        $brand->site_icon_on_dark = null;
        $brand->save();
    }
}
