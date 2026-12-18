const assert = require("node:assert/strict");
const {simulate} = require("./model.js");
let cases = 0;
for (const start of [0, 1, 38, 60, 90])
for (const speed of [1, 25, 70, 100])
for (const period of [.005, .02, .05, .1]) {
  const run = simulate({start, speed, period});
  const last = run.at(-1);
  assert.equal(last.state, "HOME");
  assert.ok(last.x <= 0 && last.x >= -5 * period - 1e-9);
  assert.deepEqual([...new Set(run.map(s => s.state))],
    start ? ["SEEK","CLEAR","LOCATE","HOME"] : ["CLEAR","LOCATE","HOME"]);
  cases++;
}
for (const fault of ["low","high"]) {
  const last = simulate({fault}).at(-1);
  assert.equal(last.state, "FAULT");
  assert.match(last.reason, fault === "low" ? /travel limit/ : /release/);
}
assert.throws(() => simulate({period:0}), RangeError);
console.log(cases + " nominal runs, 2 sensor faults and 1 invalid input passed.");
