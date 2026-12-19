<?php

use Modules\GetStarted\Steps;
use Saucebase\Core\Facades\Navigation;
use Saucebase\Core\Navigation\Section;

/*
|--------------------------------------------------------------------------
| Get Started Navigation
|--------------------------------------------------------------------------
|
| Links for the developer, not for their users: they show where the guide
| shows, and go when the module is removed.
|
*/

Navigation::addWhen(
    fn (): bool => Steps::shown(),
    'Star us on Github',
    'https://github.com/saucebase-dev/saucebase',
    function (Section $section) {
        $section->attributes([
            'group' => 'secondary',
            'slug' => 'github',
            'icon' => 'github',
            'external' => true,
            'newPage' => true,
            'order' => 0,
        ]);
    }
);

Navigation::addWhen(
    fn (): bool => Steps::shown(),
    'Documentation',
    'https://docs.saucebase.dev/',
    function (Section $section) {
        $section->attributes([
            'group' => 'secondary',
            'slug' => 'documentation',
            'icon' => 'documentation',
            'external' => true,
            'newPage' => true,
            'order' => 0,
        ]);
    }
);
