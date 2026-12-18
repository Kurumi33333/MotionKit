// Static guard for the color-semantics contract on the two generated pages.
// Area follows role: the page base must be the canvas (depth), raw light-blue
// accent roles may never be layout backgrounds, and the accent alias may only
// paint small controls / markers.
const ACCENT_ROLES = ["surface", "pale", "water", "ice", "plate-signal", "plate-cut", "plate-paper", "edge-blue", "edge-ice", "heat-surface", "hover-on-depth"];

// Small, bounded highlight surfaces that may carry the accent fill.
const ALLOWED_ACCENT_BACKGROUNDS = new Set([
  ".state:before",
  ".state.warn:before",
  "::selection",
  ".cta",
  ".tag.warn",
  ".icon-controls button[aria-pressed='true']",
  ".motion-orbit",
  ".layout-col:nth-child(3n)",
  ".ease-knob",
  ".card.active:before",
  ".card.active .state",
  ".confirm",
  ".live.on:before"
]);

function styleBlock(html) {
  const match = /<style>([\s\S]*?)<\/style>/.exec(html);
  return match ? match[1] : "";
}

function rules(css) {
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(match => ({
    selector: match[1].trim().replace(/\s+/g, " "),
    body: match[2]
  }));
}

function backgrounds(body) {
  return [...body.matchAll(/(?:^|;)\s*background(?:-color)?\s*:\s*([^;]+)/g)].map(match => match[1].trim());
}

function auditTemplate(html) {
  const css = styleBlock(html);
  const issues = [];
  const list = rules(css);
  if (!list.some(r => r.selector.split(",").map(s => s.trim()).includes("body") && backgrounds(r.body).some(v => /^var\(--canvas\)$/.test(v)))) {
    issues.push("page base must be background:var(--canvas)");
  }
  for (const rule of list) {
    for (const value of backgrounds(rule.body)) {
      for (const role of ACCENT_ROLES) {
        if (new RegExp("var\\(--" + role + "\\)").test(value)) {
          issues.push("accent role --" + role + " used as a layout background in: " + rule.selector);
        }
      }
      if (/var\(--accent\)/.test(value) && !ALLOWED_ACCENT_BACKGROUNDS.has(rule.selector)) {
        issues.push("accent fill outside the small-control allowlist: " + rule.selector);
      }
      if (/var\(--accent-(?:soft|fill)\)/.test(value) && !/:hover|:focus/.test(rule.selector) && !ALLOWED_ACCENT_BACKGROUNDS.has(rule.selector)) {
        issues.push("accent soft/fill background must be a hover/active state: " + rule.selector);
      }
    }
  }
  return [...new Set(issues)];
}

module.exports = { auditTemplate, ACCENT_ROLES, ALLOWED_ACCENT_BACKGROUNDS };
