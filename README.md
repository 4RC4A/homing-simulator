# Linear axis homing simulator

How far past a sensor can a carriage travel between readings? Open **index.html** locally with **model.js** in the same directory. No installation or hardware is required.

1. Press **Run** and compare the first hit with the final position.
2. Set the seek speed to 70 mm/s and the sample interval to 100 ms. Run again. The carriage first detects the edge at −3 mm. It clears the sensor and returns at 5 mm/s.
3. Choose **Stuck inactive** or **Stuck active**. Inspect the fault with the timeline and **Step**.

## Interpreting the result

With ideal constant speed v and sampling interval T, the axis travels vT between samples. At 70 mm/s and 100 ms, the maximum sampling contribution to error is 7 mm. Reducing the return speed to 5 mm/s lowers that bound to 0.5 mm. A sample that lands exactly on the edge can give zero error even at high speed.

| State | Action | Next state |
| --- | --- | --- |
| SEEK | Move left until the sensor activates | CLEAR |
| CLEAR | Move right until the sensor releases and x reaches at least 3 mm | LOCATE |
| LOCATE | Move left at 5 mm/s until activation | HOME |

The virtual sensor is active at x ≤ 0 mm. An active sensor at startup skips SEEK. Failed release after more than 20 mm of clearance travel or a sample outside [−12, 100] mm produces FAULT. Coordinates represent an ideal reference available to the simulator.

The model omits inertia, braking, sensor hysteresis, electrical noise and backlash. Results describe sampling error only. This is a standalone teaching model, unsuitable for operating physical machinery.

## Tests

Run `node test.js` with Node.js 18 or newer. The tests check the state sequence and final error bound across 80 combinations of start position, velocity and sampling interval, plus two sensor faults and invalid input.
