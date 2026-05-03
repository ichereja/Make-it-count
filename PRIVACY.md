# Privacy Policy — Make It Count

_Last updated: 2026-05-03_

Make It Count is a Chrome extension that replaces the new tab page with a
life-expectancy countdown.

## Data we collect

The only data the extension stores is what you enter on the Settings page:

- **Birth date** — used to calculate elapsed time and the countdown.
- **Life expectancy (years)** — used to calculate remaining time.

Both values are stored locally on your device using Chrome's
`chrome.storage.local` API. They never leave your browser.

## Data we do not collect

- We do not collect personal information beyond the two fields above.
- We do not use analytics, telemetry, tracking pixels, or third-party
  scripts.
- We do not transmit any data to any server. The extension makes no
  network requests at runtime — all assets (HTML, CSS, JavaScript, fonts,
  icons) are bundled in the extension package.
- We do not share, sell, or disclose any data, because we do not collect
  any data that leaves your device.

## Permissions

The extension requests only the `storage` permission, which is required to
save your birth date and life expectancy across browser sessions.

## Changes

If this policy changes, the updated version will be published in the
extension's GitHub repository at
<https://github.com/ichereja/Make-it-count>.

## Contact

Open an issue at <https://github.com/ichereja/Make-it-count/issues>.
