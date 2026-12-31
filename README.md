# gatsby-plugin-hitsteps

See who is on your site right now, where they came from and which pages they open. Click heatmaps show you what gets their attention.

Hitsteps web analytics for [Gatsby](https://www.gatsbyjs.com). Adds the Hitsteps
tracking snippet to every page of your site with your Hitsteps site key — one
option, no build-time network calls.

![Hitsteps live visitors and visitor journey, example data](https://raw.githubusercontent.com/Hitsteps/gatsby-plugin-hitsteps/main/docs/images/live-visitors.png)

![Hitsteps click heatmap on a page, example data](https://raw.githubusercontent.com/Hitsteps/gatsby-plugin-hitsteps/main/docs/images/click-heatmap.png)

See each step for Gatsby, including how to check your first visit, in the [Gatsby install guide](https://www.hitsteps.com/plugin/?type=gatsby).

New to Hitsteps? [Create your account](https://www.hitsteps.com/register.php?utm_source=gatsby&utm_medium=plugin&utm_campaign=gatsby_plugin),
add your website and copy the tracking snippet from Setup or **Settings → Tracking code**.

New accounts start on the permanent Free plan, no card needed, and the dashboard
is open right away.

The 7-day Premium trial of Growth, Pro or Business is optional and needs a card.

## Install

From npm:

```sh
npm install gatsby-plugin-hitsteps
```

Remove any existing manual Hitsteps snippet from your layouts before enabling
the plugin, so the tracker loads exactly once.

Then add the plugin to `gatsby-config.js`:

```js
module.exports = {
  // ...your existing config
  plugins: [
    {
      resolve: "gatsby-plugin-hitsteps",
      options: {
        siteKey: "PASTE-YOUR-32-CHAR-HEX-CODE",
      },
    },
  ],
};
```

Your site key is the 32-character lowercase hexadecimal value (the `code=`
parameter) of the tracking snippet under **Settings → Tracking code**. The
placeholder above is rejected on purpose: your site must be configured with a
real key, so a misconfigured site never ships silently untracked.

## Options

| Option     | Type    | Default | Description |
| ---------- | ------- | ------- | ----------- |
| `siteKey`  | string  | —       | Required while enabled. Your Hitsteps site key: 32-character lowercase hexadecimal from **Settings → Tracking code**. |
| `siteCode` | string  | —       | Compatibility alias for `siteKey`. If both are present, they must match. |
| `enabled`  | boolean | `true`  | Set to `false` to pause tracking without removing the plugin. |

`enabled: false` keeps the plugin installed but injects nothing, which is the
quick way to pause tracking without touching the config structure.

## What it injects

The standard async Hitsteps script from the install step, pointing at
`https://hitsteps.dev/code?code=<your key>`, added to the `<head>` of every page
through Gatsby's `onRenderBody` SSR API.

The injected element is equivalent to:

```html
<script async src="https://hitsteps.dev/code?code=YOUR_SITE_KEY"></script>
```

The standard tracker tracks page changes automatically, so client-side
navigation between Gatsby pages is counted without extra configuration.

The manual snippet you paste into a CMS also carries an identification comment
and a `<noscript>` 1×1 image fallback. Those are properties of the paste-in
snippet; Gatsby plugins add components through the SSR API, so this package
injects the script element itself.

## Verify the first recorded visit

- Open the site once in a normal browser after the plugin is installed and the
  site is rebuilt or redeployed.
- New account on Free, or already have dashboard access? Open the site's
  dashboard or **Recent visitors** and confirm the visit there. Dashboard reports
  show individual visits and page paths.
- If your dashboard is locked because your account is still waiting for a trial,
  look under **Verify installation** for **First visit recorded** within seven
  days of signup. A script can load and the site can show as tracking without any
  visit. Only **First visit recorded** confirms that Hitsteps received your visit
  in Setup.

## Privacy and build behaviour

- No network calls at build time: the plugin builds a static URL from your
  options. The plugin makes no HTTP requests during a Gatsby build.
- No extra tracking: only the standard Hitsteps tracker loads in the visitor's
  browser, exactly as with a manual install.
- The site key is validated against `^[a-f0-9]{32}$`, so it can never break out
  of the injected script URL.

## Compatibility

Designed for Gatsby 5 on Node.js 20 or newer. The package has no runtime
dependencies; Gatsby provides React, which the SSR API uses to render the script
component.

## Uninstall

1. Remove the plugin entry from `gatsby-config.js`.
2. Run `npm uninstall gatsby-plugin-hitsteps`.
3. Rebuild or redeploy. Built pages no longer carry the plugin's tracker; a
   manual snippet you added yourself stays under your control.

## License

MIT © Hitsteps. See [LICENSE](LICENSE).