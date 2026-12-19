# Saucebase Get Started

<div align="center">

[![Tests](https://github.com/saucebase-dev/get-started/actions/workflows/test.yml/badge.svg)](https://github.com/saucebase-dev/get-started/actions/workflows/test.yml)
[![Release](https://img.shields.io/github/v/release/saucebase-dev/get-started)](https://github.com/saucebase-dev/get-started/releases)
[![Saucebase Core](https://img.shields.io/packagist/dependency-v/saucebase/get-started/saucebase%2Fcore?label=Saucebase%20Core&color=FF6B35)](https://github.com/saucebase-dev/core)
[![License](https://img.shields.io/github/license/saucebase-dev/get-started)](LICENSE)

</div>

> [!TIP]
> **Full documentation:** [docs.saucebase.dev/modules/get-started](https://docs.saucebase.dev/modules/get-started/)

A setup guide for a new Saucebase app: the first steps, ticked as you do them, on Vue or React.

A module for [Saucebase](https://github.com/saucebase-dev/saucebase), the AI-ready Laravel SaaS kit. Modules are Composer packages you add to a Saucebase app; once installed, the code is yours to change.

## Features

- **A bubble on every page** that names the next step and opens the guide beside the page, not over it
- **The next step on the dashboard**, with its link or command, in place of a welcome message
- **Steps that tick themselves**: each is read from the app's real state, so uploading a logo or adding your Stripe keys marks its step done
- **Steps for the modules you installed**: an admin account (auth), Stripe keys and a first plan (billing), a provider key (ai-chat)
- **Only you see it**: it shows where `APP_ENV` is `local`, never to your users
- **Gone with one command** when you no longer need it
- **Vue and React**

## Install

**New to Saucebase?** Start a new app and pick **get-started** when it asks for modules:

```bash
curl -fsSL https://install.saucebase.dev | bash
```

It installs PHP and Composer if they're missing. With the CLI already installed, run `saucebase new my-app` instead.

**Already have a Saucebase app?** Add it with:

```bash
php artisan saucebase:module-install get-started
npm install && npm run build
```

## Configuration

Nothing to set up. The guide shows while `APP_ENV` is `local`.

To decide it yourself, set `GET_STARTED_ENABLED` in `.env`: `false` hides the guide without removing it, `true` shows it in another environment. Leave it off in production: the steps tell a visitor what is and isn't set up.

## Remove

```bash
php artisan saucebase:module-remove get-started
npm install && npm run build
```

Nothing of it stays in the app: the module has no tables, settings or patches. The sidebar's Documentation and GitHub links go with it.

## License

MIT. See [LICENSE](LICENSE).
