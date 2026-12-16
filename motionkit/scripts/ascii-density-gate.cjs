#!/usr/bin/env node
// Hard gate for the shared ASCII art field. Sparse or unstructured glyph carpets are BLOCKED.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'runtime/ascii-art.js'), 'utf8');
const ASCII_ART = vm.runInNewContext(source + '\nASCII_ART');
const LIMITS = Object.freeze({ coverage: .27, focalCoverage: .44, maxWindowCoverage: .56, largestCluster: .035, uniqueGlyphs: 7, motionDifference: .055, deconstructionMaskChange: .025, reassemblyMaskChange: .025 });
function auditGrid(rows) {
  const chars = rows.map(row => typeof row === 'string' ? Array.from(row) : row.slice());
  if (!chars.length || !chars[0].length || chars.some(row => row.length !== chars[0].length)) return { status: 'BLOCK', issues: [{ code: 'ASCII_INVALID_GRID', message: 'ASCII grid must be a non-empty rectangular character matrix.' }] };
  const metrics = ASCII_ART.measure({ chars, cols: chars[0].length, rows: chars.length });
  const issues = [];
  for (const key of ['coverage', 'focalCoverage', 'maxWindowCoverage', 'largestCluster', 'uniqueGlyphs']) {
    if (metrics[key] < LIMITS[key]) issues.push({ code: key === 'coverage' ? 'ASCII_LOW_DENSITY' : 'ASCII_' + key.replace(/[A-Z]/g, m => '_' + m.toUpperCase()).toUpperCase(), metric: key, value: metrics[key], min: LIMITS[key] });
  }
  return { status: issues.length ? 'BLOCK' : 'PASS', issues, metrics };
}
function auditRuntime() {
  const report = ASCII_ART.audit();
  const issues = report.issues.map(issue => ({ ...issue, message: issue.code + ' at t=' + (issue.time ?? (issue.from + '→' + issue.to)) + ': ' + (issue.metric || 'change') + '=' + (issue.value ?? issue.deconstructionMaskChange) + ', required ' + issue.min }));
  return { ...report, limits: LIMITS, status: issues.length ? 'BLOCK' : 'PASS', issues };
}
module.exports = { LIMITS, auditGrid, auditRuntime };
if (require.main === module) {
  const result = auditRuntime();
  console.log(JSON.stringify(result, null, 2));
  if (result.status === 'BLOCK') process.exitCode = 1;
}