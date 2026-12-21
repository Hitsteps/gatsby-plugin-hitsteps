/**
 * gatsby-plugin-hitsteps — Hitsteps web analytics plugin for Gatsby.
 *
 * Adds the standard Hitsteps tracking snippet to the <head> of every page
 * Gatsby renders, using the official `onRenderBody` SSR API.
 *
 * Design limits, on purpose:
 * - The only options are `siteKey` (with `siteCode` as a compatibility
 *   alias), `enabled` and their documented interaction.
 * - No network calls at build time: the plugin only builds a static script
 *   URL. The tracker itself loads in the visitor's browser, exactly like the
 *   manual install.
 * - No extra tracking, cookies or storage of its own.
 */

"use strict";

const { normalizeOptions, createHeadComponent } = require("./hitsteps-core.js");

/**
 * Gatsby SSR API: add the Hitsteps script to every rendered page.
 *
 * @param {{ setHeadComponents: function(Array<object>): void }} params
 * @param {{ siteKey?: string, siteCode?: string, enabled?: boolean }} [options]
 */
exports.onRenderBody = function onRenderBody(params, options = {}) {
  const normalized = normalizeOptions(options);

  if (!normalized.enabled) {
    return;
  }

  // Lazy require: a real Gatsby build uses the site's React. The package
  // itself keeps zero runtime dependencies.
  const react = require("react");
  params.setHeadComponents([createHeadComponent(react, normalized.siteKey)]);
};