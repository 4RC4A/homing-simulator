// A one-dimensional teaching model. All positions in mm and times in seconds.
function simulate({start = 60, speed = 35, period = 0.02, fault = "none"} = {}) {
  if (![start, speed, period].every(Number.isFinite) ||
      start < 0 || start > 90 || speed < 1 || speed > 100 ||
      period < 0.005 || period > 0.1 || !["none","high","low"].includes(fault)) {
    throw new RangeError("Input outside the simulated envelope");
  }
  const samples = [];
  let x = start, state = "SEEK", origin = start;
  const sensor = () => fault === "high" || (fault === "none" && x <= 0);
  function record(t, reason = "") {
    samples.push({t, x, active: sensor(), state, reason});
    return samples;
  }
  if (sensor()) state = "CLEAR";
  record(0);
  for (let step = 1; step <= 20000; step++) {
    const t = step * period;
    const dx = state === "SEEK" ? -speed : state === "CLEAR" ? speed : -5;
    x += dx * period;
    // A virtual travel limit takes priority over a sensor transition.
    if (x < -12 || x > 100) {
      state = "FAULT";
      return record(t, "Virtual travel limit reached");
    }
    if (state === "SEEK" && sensor()) {
      state = "CLEAR";
      origin = x;
    } else if (state === "CLEAR") {
      if (!sensor() && x >= 3) {
        state = "LOCATE";
      } else if (x - origin > 20) {
        state = "FAULT";
        return record(t, "Sensor did not release");
      }
    } else if (state === "LOCATE" && sensor()) {
      state = "HOME";
      return record(t, "Slow approach detected the edge");
    }
    record(t);
  }
  state = "FAULT";
  return record(20000 * period, "Simulation step budget exceeded");
}
if (typeof module !== "undefined") module.exports = {simulate};
