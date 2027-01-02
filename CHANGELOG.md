# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Fixed

- The app no longer hangs forever when the refresh token has expired: the session ends and the original error is reported.
- Losing the connection while the session is being renewed no longer signs the user out.
- Two open tabs no longer end each other's session: each renewal uses the refresh token stored by the latest tab, and tabs renew one at a time.
- Unknown addresses under a locale, such as `/en/xyz`, show a not found page instead of redirecting forever.
- The header wraps on narrow screens instead of making the page scroll sideways.
- A page whose file fails to download reloads the app once to pick up a new version, then shows an error message instead of doing nothing.
- Every page has one first level heading with its title, so screen reader users can find it.
