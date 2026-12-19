## Get Started module

`modules/get-started` (namespace `Modules\GetStarted`) is the setup guide a new app shows its developer: a
bubble on every page that opens a sheet of first steps, each ticked from the app's real state, and a
next-step panel on the dashboard. It has no pages, tables or settings; the bubble mounts in core's
`app::corner.bottom-right` slot and the panel in `dashboard::content.before`.

- Local only: the `getStarted` prop is null unless `APP_ENV` is `local` (or `get-started.enabled` says otherwise), and no check runs.
- Every step lives in `src/Steps.php`, other modules' included. Core and those modules know nothing of the guide.
- A step for another module shows only where that module is installed; name its classes inside callbacks.
- The module must stay removable with nothing left behind: no migration, setting, patch or core change.

Activate the `saucebase-get-started-development` skill before changing this module.
