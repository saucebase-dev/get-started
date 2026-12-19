<?php

return [
    /*
    | Whether the guide shows. Unset, it shows on the developer's machine only
    | (`APP_ENV=local`). Set it to hide the guide at home without removing the
    | module, or to show it somewhere else. The steps say what is set up and what
    | is not, so think twice before turning it on where visitors can see it.
    */
    'enabled' => env('GET_STARTED_ENABLED'),
];
