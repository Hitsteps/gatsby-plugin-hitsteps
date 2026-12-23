/**
 * Pure helpers for gatsby-plugin-hitsteps.
 *
 * This file is not a Gatsby API module. Gatsby only allows known APIs from
 * gatsby-ssr.js, so the SSR entry point stays limited to onRenderBody and the
 * testable helpers live here.
 */

"use strict";

/** Canonical Hitsteps tracker origin from the current install step. */
const TRACKER_BASE = "https://hitsteps.dev/code";

/**
 * The supported Hitsteps site-key format: the site's 32-character lowercase
 * hexadecimal code, exactly as shown under Settings → Tracking code. Strict
 * hexadecimal input cannot break out of the script URL and rejects placeholders
 * such as YOUR_SITE_CODE, which would otherwise ship silently untracked.
 */
const SITE_KEY_PATTERN = /^[a-f0-9]{32}$/;

/**
 * Validate and normalize plugin options.
 *
 * @param {{ siteKey?: string, siteCode?: string, enabled?: boolean }} [options]
 * @returns {{ siteKey: string, enabled: boolean }} normalized options
 * @throws {TypeError} on missing or invalid options while enabled
 */
function normalizeOptions(options = {}) {
  if (typeof options !== "object" || options === null || Array.isArray(options)) {
    throw new TypeError("gatsby-plugin-hitsteps: options must be an object");
  }

  const enabled = options.enabled === undefined ? true : options.enabled;
  if (typeof enabled !== "boolean") {
    throw new TypeError('gatsby-plugin-hitsteps: "enabled" must be a boolean');
  }

  if (!enabled) {
    // Disabled: nothing is injected, so no site key is needed.
    return { siteKey: "", enabled: false };
  }

  const siteKey = typeof options.siteKey === "string" ? options.siteKey.trim() : "";
  const siteCode = typeof options.siteCode === "string" ? options.siteCode.trim() : "";

  if (siteKey && siteCode && siteKey !== siteCode) {
    throw new TypeError(
      'gatsby-plugin-hitsteps: "siteKey" and the compatibility alias "siteCode" must match',
    );
  }

  const code = siteKey || siteCode;
  if (!SITE_KEY_PATTERN.test(code)) {
    throw new TypeError(
      'gatsby-plugin-hitsteps: "siteKey" is required and must be the ' +
        "32-character lowercase hexadecimal code from your Hitsteps " +
        "Settings → Tracking code (the code= value of the tracking snippet)",
    );
  }

  return { siteKey: code, enabled: true };
}

/**
 * Build the exact tracker URL for a validated site key.
 *
 * @param {string} siteKey validated site key
 * @returns {string} tracker URL
 */
function buildTrackerUrl(siteKey) {
  const { siteKey: code } = normalizeOptions({ siteKey });
  return TRACKER_BASE + "?code=" + code;
}

/**
 * Create the React head component for the standard async script.
 *
 * React is provided by the Gatsby site, so this package keeps zero runtime
 * dependencies. The injected element matches the install-step snippet plus
 * the Cloudflare Rocket Loader opt-out:
 * `<script data-cfasync="false" src="https://hitsteps.dev/code?code=<key>" async></script>`.
 * 'data-cfasync' leads src in the props object: React renders attributes in
 * object order, and Rocket Loader only honours the opt-out before src.
 *
 * @param {{ createElement: function(string, object): object }} react React module
 * @param {string} siteKey validated site key
 * @returns {object} React element
 */
function createHeadComponent(react, siteKey) {
  if (!react || typeof react.createElement !== "function") {
    throw new TypeError("gatsby-plugin-hitsteps: React is required to render the tracking script");
  }

  return react.createElement("script", {
    key: "gatsby-plugin-hitsteps-tracking",
    "data-cfasync": "false",
    src: buildTrackerUrl(siteKey),
    async: true,
  });
}

module.exports = {
  TRACKER_BASE,
  SITE_KEY_PATTERN,
  normalizeOptions,
  buildTrackerUrl,
  createHeadComponent,
};