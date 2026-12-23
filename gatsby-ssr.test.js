"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const Module = require("node:module");

const core = require("./hitsteps-core.js");
const plugin = require("./gatsby-ssr.js");

const KEY = "0123456789abcdef0123456789abcdef";

function fakeReact() {
  const calls = [];
  return {
    calls,
    createElement(type, props) {
      const component = { type, props };
      calls.push(component);
      return component;
    },
  };
}

function withFakeReact(fn) {
  const originalLoad = Module._load;
  const react = fakeReact();
  Module._load = function (request, parent, isMain) {
    if (request === "react") return react;
    return originalLoad.call(this, request, parent, isMain);
  };
  try {
    return fn(react);
  } finally {
    Module._load = originalLoad;
  }
}

test("defaults enabled to true and trims the site key", () => {
  assert.deepEqual(core.normalizeOptions({ siteKey: `  ${KEY}  ` }), {
    siteKey: KEY,
    enabled: true,
  });
});

test("accepts the siteCode compatibility alias", () => {
  assert.deepEqual(core.normalizeOptions({ siteCode: KEY }), {
    siteKey: KEY,
    enabled: true,
  });
});

test("accepts matching siteKey and siteCode values", () => {
  assert.deepEqual(core.normalizeOptions({ siteKey: KEY, siteCode: KEY }), {
    siteKey: KEY,
    enabled: true,
  });
});

test("rejects conflicting siteKey and siteCode values", () => {
  assert.throws(
    () => core.normalizeOptions({ siteKey: KEY, siteCode: "a".repeat(32) }),
    (error) => error instanceof TypeError && /must match/.test(error.message),
  );
});

test("requires a site key while enabled", () => {
  assert.throws(
    () => core.normalizeOptions({}),
    (error) => error instanceof TypeError && /"siteKey" is required/.test(error.message),
  );
});

test("rejects malformed site keys", () => {
  for (const siteKey of ["YOUR_SITE_CODE", KEY.toUpperCase(), "a".repeat(31), `${KEY}0`, 42]) {
    assert.throws(
      () => core.normalizeOptions({ siteKey }),
      (error) => error instanceof TypeError && /32-character lowercase hexadecimal/.test(error.message),
      `expected ${String(siteKey)} to be rejected`,
    );
  }
});

test("rejects non-object and non-boolean options", () => {
  assert.throws(() => core.normalizeOptions(null), TypeError);
  assert.throws(() => core.normalizeOptions([]), TypeError);
  assert.throws(
    () => core.normalizeOptions({ enabled: "yes", siteKey: KEY }),
    (error) => error instanceof TypeError && /"enabled" must be a boolean/.test(error.message),
  );
});

test("enabled false injects nothing and needs no site key", () => {
  assert.deepEqual(core.normalizeOptions({ enabled: false }), {
    siteKey: "",
    enabled: false,
  });
  assert.deepEqual(core.normalizeOptions({ enabled: false, siteKey: "bad" }), {
    siteKey: "",
    enabled: false,
  });
});

test("builds the exact current tracker URL", () => {
  assert.equal(core.buildTrackerUrl(KEY), `https://hitsteps.dev/code?code=${KEY}`);
});

test("creates the exact async script component", () => {
  const react = fakeReact();
  const component = core.createHeadComponent(react, KEY);

  assert.equal(react.calls.length, 1);
  assert.equal(react.calls[0].type, "script");
  assert.deepEqual(react.calls[0].props, {
    key: "gatsby-plugin-hitsteps-tracking",
    "data-cfasync": "false",
    src: `https://hitsteps.dev/code?code=${KEY}`,
    async: true,
  });
  // Rocket Loader only honours the opt-out before src: the attribute must
  // lead src in the props object, which React renders in object order.
  const propKeys = Object.keys(react.calls[0].props);
  assert.ok(
    propKeys.indexOf("data-cfasync") < propKeys.indexOf("src"),
    "data-cfasync must render before src",
  );
  assert.equal(component, react.calls[0]);
});

test("requires a React-like module for the component", () => {
  assert.throws(
    () => core.createHeadComponent({}, KEY),
    (error) => error instanceof TypeError && /React is required/.test(error.message),
  );
});

test("onRenderBody injects exactly one component when enabled", () => {
  withFakeReact((react) => {
    const components = [];
    plugin.onRenderBody(
      {
        setHeadComponents(values) {
          components.push(...values);
        },
      },
      { siteKey: KEY },
    );

    assert.equal(components.length, 1);
    assert.equal(components[0].type, "script");
    assert.equal(components[0].props.src, `https://hitsteps.dev/code?code=${KEY}`);
    assert.equal(components[0].props.async, true);
    assert.equal(react.calls.length, 1);
  });
});

test("onRenderBody injects nothing when disabled", () => {
  withFakeReact((react) => {
    let calls = 0;
    plugin.onRenderBody(
      {
        setHeadComponents() {
          calls += 1;
        },
      },
      { enabled: false },
    );

    assert.equal(calls, 0);
    assert.equal(react.calls.length, 0);
  });
});