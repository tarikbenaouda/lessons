/**
 * LessonProjectile.tsx
 *
 * Lesson: "Projectile Motion — Zero to Hero"
 * Two interactive Mafs components + full narrative arc.
 *
 * Dependencies:
 *   npm install mafs
 *   shadcn/ui + tailwindcss (assumed)
 */

import { useEffect } from "react";
import {
  Mafs,
  Coordinates,
  Plot,
  Point,
  Vector,
  Polygon,
  Text,
  Theme,
  useMovablePoint,
  useStopwatch,
} from "mafs";
import "mafs/core.css";
import { Button } from "@/components/ui/button";
import { Lesson } from "./Lesson";

// ─────────────────────────────────────────────────────────────────────────────
// Shared physics constants
// ─────────────────────────────────────────────────────────────────────────────

const G = 9.8; // gravitational acceleration (m/s²)

// ─────────────────────────────────────────────────────────────────────────────
// ProjectileMotion — the provided interactive (velocity-vector drag)
// ─────────────────────────────────────────────────────────────────────────────

function ProjectileMotion() {
  const xSpan = 1.75;
  const ySpan = 1.75;
  const initialVelocity = useMovablePoint([0.5, 1.5]);

  const vectorScale = 4;
  const xVelocity = initialVelocity.x * vectorScale;
  const yVelocity = initialVelocity.y * vectorScale;
  const velocityAngle = Math.atan(yVelocity / xVelocity);
  const velocityMag = Math.sqrt(xVelocity ** 2 + yVelocity ** 2);
  const timeOfFlight = Math.abs(2 * velocityMag * Math.sin(velocityAngle)) / G;

  function positionAtTime(t: number): [number, number] {
    return [xVelocity * t, yVelocity * t - 0.5 * G * t ** 2];
  }

  const [restingX, restingY] = positionAtTime(timeOfFlight);

  const { time: t, start, stop } = useStopwatch({ endTime: timeOfFlight });

  useEffect(() => {
    stop();
  }, [restingX, restingY, stop]);

  const angleDeg = ((velocityAngle * 180) / Math.PI).toFixed(1);
  const magDisplay = velocityMag.toFixed(1);

  return (
    <div className="flex flex-col gap-3">
      <div className="w-full overflow-hidden rounded-xl border border-border">
        <Mafs
          viewBox={{
            x: [1 - xSpan, 1 + xSpan],
            y: [1 - ySpan, 1 + ySpan],
          }}
          preserveAspectRatio={false}
          height={400}
        >
          {/* Ground */}
          <Polygon
            points={[
              [-100, 0],
              [100, 0],
              [100, -100],
              [-100, -100],
            ]}
            color="green"
          />

          {/* Velocity vector */}
          <Vector tail={[0, 0]} tip={[initialVelocity.x, initialVelocity.y]} />

          {/* Trajectory arc + landing point */}
          {yVelocity > 0 && (
            <>
              <Plot.Parametric
                xy={positionAtTime}
                domain={[0, timeOfFlight]}
                opacity={0.4}
                style="dashed"
              />
              <Point x={restingX} y={restingY} opacity={0.5} />
            </>
          )}

          {/* Animated ball */}
          <Point x={positionAtTime(t)[0]} y={positionAtTime(t)[1]} />

          {/* HUD */}
          <text x={10} y={28} fontSize={14} fill="white">
            t = {t.toFixed(2)} / {yVelocity > 0 ? timeOfFlight.toFixed(2) : "—"}{" "}
            s
          </text>
          <text x={10} y={46} fontSize={14} fill="white">
            θ = {angleDeg}° |v| = {magDisplay} m/s
          </text>

          {initialVelocity.element}
        </Mafs>
      </div>

      {/* Stats */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-4 py-2 font-sans text-sm">
        <span className="text-muted-foreground">
          Angle: <strong className="text-foreground">{angleDeg}°</strong>
        </span>
        <span className="text-muted-foreground">
          Speed: <strong className="text-foreground">{magDisplay} m/s</strong>
        </span>
        <span className="text-muted-foreground">
          Flight time:{" "}
          <strong className="text-foreground">
            {yVelocity > 0 ? `${timeOfFlight.toFixed(2)} s` : "—"}
          </strong>
        </span>
        <span className="text-muted-foreground">
          Range:{" "}
          <strong className="text-foreground">
            {yVelocity > 0 ? `${restingX.toFixed(2)} m` : "—"}
          </strong>
        </span>
        <span className="text-muted-foreground">
          Max height:{" "}
          <strong className="text-foreground">
            {yVelocity > 0 ? `${(yVelocity ** 2 / (2 * G)).toFixed(2)} m` : "—"}
          </strong>
        </span>
      </div>

      {/* Controls */}
      <div className="flex gap-2">
        <Button size="sm" onClick={start} disabled={yVelocity <= 0}>
          ▶ Launch
        </Button>
        <Button size="sm" variant="outline" onClick={stop}>
          ↺ Reset
        </Button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// RangeExplorer — fixed speed, drag angle to see range vs vertex change
// ─────────────────────────────────────────────────────────────────────────────

function RangeExplorer() {
  // The movable point sits on a unit circle — dragging it changes the angle.
  // We constrain it to the upper semicircle (y > 0) by only using atan2.
  const handle = useMovablePoint([
    Math.cos(Math.PI / 4),
    Math.sin(Math.PI / 4),
  ]);

  const SPEED = 14; // fixed launch speed (m/s)

  // Clamp to upper half so the angle stays in (0°, 90°)
  const rawAngle = Math.atan2(Math.max(handle.y, 0.01), Math.abs(handle.x));
  const angleDeg = (rawAngle * 180) / Math.PI;

  const v0x = SPEED * Math.cos(rawAngle);
  const v0y = SPEED * Math.sin(rawAngle);

  // Kinematics
  const T = (2 * v0y) / G; // time of flight
  const R = v0x * T; // range
  const H = (v0y * v0y) / (2 * G); // max height
  const tVertex = v0y / G; // time at vertex

  function pos(t: number): [number, number] {
    return [v0x * t, v0y * t - 0.5 * G * t ** 2];
  }

  const vertexX = pos(tVertex)[0];

  // Optimal range (45°) for reference
  const R_opt = (SPEED * SPEED) / G;

  // Viewport — give headroom above max possible height (v²/2g ≈ 10 for v=14)
  const xMax = Math.ceil(R_opt) + 2;
  const yMax = Math.ceil((SPEED * SPEED) / (2 * G)) + 2;

  return (
    <div className="flex flex-col gap-3">
      <div className="w-full overflow-hidden rounded-xl border border-border">
        <Mafs
          viewBox={{ x: [-0.5, xMax], y: [-0.5, yMax] }}
          preserveAspectRatio={false}
          pan={false}
          zoom={false}
          height={360}
        >
          <Coordinates.Cartesian
            xAxis={{
              lines: 2,
              labels: (v) => (v % 2 === 0 && v >= 0 ? `${v}m` : ""),
            }}
            yAxis={{
              lines: 2,
              labels: (v) => (v % 2 === 0 && v >= 0 ? `${v}m` : ""),
            }}
          />

          {/* Ground fill */}
          <Polygon
            points={[
              [-1, 0],
              [xMax + 1, 0],
              [xMax + 1, -1],
              [-1, -1],
            ]}
            color="green"
          />

          {/* Optimal 45° trajectory for reference (faded) */}
          <Plot.Parametric
            xy={(t) => {
              const vx = SPEED * Math.cos(Math.PI / 4);
              const vy = SPEED * Math.sin(Math.PI / 4);
              return [vx * t, vy * t - 0.5 * G * t ** 2];
            }}
            domain={[0, (2 * SPEED * Math.sin(Math.PI / 4)) / G]}
            opacity={0.18}
            color={Theme.pink}
            style="dashed"
          />

          {/* Current trajectory */}
          {T > 0 && (
            <Plot.Parametric xy={pos} domain={[0, T]} color={Theme.blue} />
          )}

          {/* Vertex dot + label */}
          {T > 0 && (
            <>
              <Point x={vertexX} y={H} color={Theme.yellow} />
              <Text
                x={vertexX + 0.3}
                y={H + 0.5}
                size={13}
                color={Theme.yellow}
              >
                H = {H.toFixed(1)} m
              </Text>
            </>
          )}

          {/* Range label on the x-axis */}
          {T > 0 && (
            <>
              <Point x={R} y={0} color={Theme.blue} />
              <Text x={R + 0.2} y={0.6} size={13} color={Theme.blue}>
                R = {R.toFixed(1)} m
              </Text>
            </>
          )}

          {/* Angle arc label */}
          <Text x={1.2} y={0.7} size={13} color="white">
            θ = {angleDeg.toFixed(1)}°
          </Text>

          {/* Draggable angle handle — on a circle of radius 1 around origin */}
          {handle.element}
        </Mafs>
      </div>

      {/* Stats */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-4 py-2 font-sans text-sm">
        <span className="text-muted-foreground">
          θ ={" "}
          <strong className="text-foreground">{angleDeg.toFixed(1)}°</strong>
        </span>
        <span className="text-muted-foreground">
          Range:{" "}
          <strong
            className={
              Math.abs(angleDeg - 45) < 3
                ? "text-green-600 dark:text-green-400"
                : "text-foreground"
            }
          >
            {R.toFixed(2)} m
          </strong>
          {Math.abs(angleDeg - 45) < 3 && (
            <span className="ml-1 text-green-600 dark:text-green-400">
              ← max!
            </span>
          )}
        </span>
        <span className="text-muted-foreground">
          Max height:{" "}
          <strong className="text-foreground">{H.toFixed(2)} m</strong>
        </span>
        <span className="text-muted-foreground">
          Flight time:{" "}
          <strong className="text-foreground">{T.toFixed(2)} s</strong>
        </span>
      </div>

      <p className="font-sans text-xs text-muted-foreground">
        Faded pink = optimal 45° trajectory (max range = {R_opt.toFixed(1)} m).
        Speed fixed at {SPEED} m/s.
      </p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Lesson
// ─────────────────────────────────────────────────────────────────────────────

export default function LessonProjectile() {
  return (
    <Lesson>
      {/* ── Header ───────────────────────────────────────── */}
      <Lesson.Header
        subject="Physics · Unit 4"
        title="Projectile Motion"
        subtitle="From a thrown stone to a rocket's arc — how gravity sculpts every trajectory."
        estimatedMinutes={20}
      />

      <Lesson.Progress label="Your progress" />

      {/* ══════════════════════════════════════════════════════
          ACT I — Story
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="The cannonball that changed physics">
        <Lesson.Text>
          In 1638, Galileo Galilei published <em>Two New Sciences</em> and made
          a claim that seemed absurd to his contemporaries: a cannonball fired
          horizontally and a cannonball simply dropped from the same height will
          hit the ground <strong>at exactly the same time</strong>. The
          horizontal motion and the vertical fall are completely independent of
          each other.
        </Lesson.Text>

        <Lesson.Text>
          This was revolutionary. Before Galileo, people assumed that a flying
          object "used up" its horizontal push before falling — that the
          trajectory was a straight line forward, then a sudden drop. Galileo
          proved it was a smooth curve: a <strong>parabola</strong>. And the key
          to understanding that curve is realising that the horizontal and
          vertical worlds never talk to each other.
        </Lesson.Text>

        <Lesson.Callout variant="note" title="The core idea">
          Projectile motion is{" "}
          <strong>two independent motions happening at once</strong>: constant
          horizontal velocity (nothing slows it down) and vertical free-fall
          (gravity pulls it down at 9.8 m/s every second). Superimpose them and
          you get a parabola.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ══════════════════════════════════════════════════════
          ACT II — Decomposing velocity
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="Breaking velocity into components">
        <Lesson.Text>
          When you throw a ball at some angle θ above the horizontal with speed{" "}
          <code>v₀</code>, that single velocity vector splits into two
          independent components:
        </Lesson.Text>

        <Lesson.Steps
          steps={[
            {
              title: "Horizontal component — v₀ₓ",
              content: (
                <>
                  <code>v₀ₓ = v₀ · cos θ</code>. This never changes. There is no
                  horizontal force (we ignore air resistance), so the ball
                  covers equal horizontal distances in equal time intervals —
                  forever, if the ground didn't exist.
                </>
              ),
            },
            {
              title: "Vertical component — v₀ᵧ",
              content: (
                <>
                  <code>v₀ᵧ = v₀ · sin θ</code>. This changes every instant.
                  Gravity subtracts 9.8 m/s from the vertical velocity every
                  second, decelerating the ball on the way up and accelerating
                  it on the way down.
                </>
              ),
            },
            {
              title: "Recombine to get the position",
              content: (
                <>
                  At time <code>t</code>, the ball is at:
                  <br />
                  <code>x(t) = v₀ₓ · t</code>
                  <br />
                  <code>y(t) = v₀ᵧ · t − ½ · g · t²</code>
                  <br />
                  These two equations together describe the full parabolic arc.
                </>
              ),
            },
          ]}
        />

        <Lesson.Callout variant="definition" title="The position equations">
          For a projectile launched from the origin with speed v₀ at angle θ:
          <br />
          <br />
          <code>x(t) = v₀ cos θ · t</code>
          <br />
          <code>y(t) = v₀ sin θ · t − ½ g t²</code>
          <br />
          <br />
          These are the two master equations. Everything else — range, height,
          flight time — is derived from them.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ══════════════════════════════════════════════════════
          ACT III — Gravity
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="How gravity works — and what it doesn't touch">
        <Lesson.Text>
          Gravity is a <strong>constant downward acceleration</strong> of g =
          9.8 m/s² near Earth's surface. "Constant" means it doesn't care how
          fast the object is moving, what direction it's going, or how heavy it
          is. It always pulls straight down at exactly the same rate.
        </Lesson.Text>

        <Lesson.Callout variant="warning" title="What gravity does NOT affect">
          Gravity has <strong>zero effect on horizontal motion</strong>. The
          horizontal velocity v₀ₓ stays perfectly constant throughout the
          flight. This is why Galileo's dropped and fired cannonballs land
          simultaneously — gravity acts identically on both, regardless of their
          horizontal state.
        </Lesson.Callout>

        <Lesson.Text>
          What gravity <em>does</em> affect is the vertical velocity. At launch,
          the ball has upward vertical speed v₀ᵧ. Gravity subtracts 9.8 m/s from
          that every second:
        </Lesson.Text>

        <Lesson.Steps
          steps={[
            {
              title: "At launch (t = 0)",
              content: (
                <>
                  Vertical velocity = <code>+v₀ᵧ</code>. The ball is rising.
                </>
              ),
            },
            {
              title: "At the peak",
              content: (
                <>
                  Vertical velocity = <code>0</code>. The ball is momentarily
                  moving <em>purely horizontally</em>. This is the vertex of the
                  parabola.
                </>
              ),
            },
            {
              title: "On the way down",
              content: (
                <>
                  Vertical velocity = <code>−v₀ᵧ</code> (on landing, by
                  symmetry). The ball is falling as fast as it rose. The
                  trajectory is a perfect mirror image around the vertex.
                </>
              ),
            },
          ]}
        />

        <Lesson.Callout variant="hint">
          The vertical velocity follows: <code>vᵧ(t) = v₀ᵧ − g·t</code>. Set
          this to zero and you get the time to reach the peak:{" "}
          <code>t_peak = v₀ᵧ / g</code>. Double it and you get the total flight
          time.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ══════════════════════════════════════════════════════
          ACT IV — Interactive 1: velocity vector explorer
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="Interactive: drag the velocity vector">
        <Lesson.Text>
          Drag the white point to set the launch velocity. The arrow shows the
          direction and magnitude. The dashed arc is the predicted trajectory.
          Hit <strong>Launch</strong> to animate the ball through its flight.
          Notice how a steeper angle produces a higher arc with a shorter range,
          while a shallower angle produces a flatter, longer path.
        </Lesson.Text>

        <ProjectileMotion />

        <Lesson.Callout variant="hint">
          Keep the speed (arrow length) constant and vary only the angle. At
          what angle does the ball travel farthest? Try to find it before
          reading on.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ══════════════════════════════════════════════════════
          ACT V — Flight time
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="Flight time — how long is the ball in the air?">
        <Lesson.Text>
          The ball lands when <code>y(t) = 0</code> again (and{" "}
          <code>t &gt; 0</code>). Substituting into the y equation:
        </Lesson.Text>

        <Lesson.Callout variant="definition" title="Time of flight">
          <code>0 = v₀ᵧ · T − ½ g T²</code>
          <br />
          Factor out T: <code>T (v₀ᵧ − ½ g T) = 0</code>
          <br />
          The non-zero solution is: <code>T = 2 v₀ᵧ / g = 2 v₀ sin θ / g</code>
        </Lesson.Callout>

        <Lesson.Text>
          Two things control flight time: the{" "}
          <strong>vertical component of launch speed</strong> (v₀ᵧ = v₀ sin θ)
          and gravity (g). The horizontal speed has{" "}
          <em>no effect whatsoever</em>. Fire two projectiles with identical
          vertical components but one moving twice as fast horizontally — they
          land at exactly the same time.
        </Lesson.Text>

        <Lesson.Callout variant="note">
          On the Moon (g ≈ 1.6 m/s²), the same throw gives a flight time about
          2.5× longer — and a range 2.5× farther. That's why Apollo astronauts'
          hammer throws looked so slow-motion.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ══════════════════════════════════════════════════════
          ACT VI — Range
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="The range — what makes the ball go farther?">
        <Lesson.Text>
          The <strong>range</strong> R is how far the ball travels horizontally
          before landing. Since x = v₀ₓ · t and the ball lands at T:
        </Lesson.Text>

        <Lesson.Callout variant="definition" title="Range formula">
          <code>R = v₀ₓ · T = (v₀ cos θ) · (2 v₀ sin θ / g)</code>
          <br />
          <br />
          Using the double-angle identity (2 sin θ cos θ = sin 2θ):
          <br />
          <br />
          <code>R = v₀² sin 2θ / g</code>
        </Lesson.Callout>

        <Lesson.Text>
          This single formula tells you everything about range:
        </Lesson.Text>

        <Lesson.Steps
          steps={[
            {
              title: "Speed has a squared effect",
              content: (
                <>
                  R ∝ v₀². Double the launch speed → <strong>four times</strong>{" "}
                  the range. This is why a faster pitch travels so much farther
                  than a slower one.
                </>
              ),
            },
            {
              title: "Gravity shrinks the range",
              content: (
                <>
                  R ∝ 1/g. On the Moon (g ≈ 1.6 m/s²), the same throw goes about
                  6× farther than on Earth. On Jupiter (g ≈ 24.8 m/s²) it lands
                  2.5× closer.
                </>
              ),
            },
            {
              title: "The optimal angle is 45°",
              content: (
                <>
                  R is maximised when sin 2θ = 1, i.e. 2θ = 90°, i.e.{" "}
                  <strong>θ = 45°</strong>. Any other angle — whether 40° or
                  50°, 30° or 60° — gives a shorter range. Notice that
                  complementary angles (e.g. 30° and 60°) give the same range.
                </>
              ),
            },
          ]}
        />

        <Lesson.Callout variant="note">
          The 45° optimum assumes flat ground and no air resistance. In
          practice, air resistance shifts the optimum angle below 45° (closer to
          30–35° for a cricket ball, for example). Olympic shot-put optimum is
          around 42° for the same reason.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ══════════════════════════════════════════════════════
          ACT VII — Max height (vertex)
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="The vertex — what determines the maximum height?">
        <Lesson.Text>
          The <strong>vertex</strong> is the highest point of the arc. It occurs
          at <code>t_peak = v₀ᵧ / g</code> (when vertical velocity = 0).
          Substituting back into y(t):
        </Lesson.Text>

        <Lesson.Callout variant="definition" title="Maximum height formula">
          <code>H = v₀ᵧ · t_peak − ½ g t_peak²</code>
          <br />
          <code>H = v₀ᵧ²/(2g) = (v₀ sin θ)² / (2g)</code>
        </Lesson.Callout>

        <Lesson.Steps
          steps={[
            {
              title: "Only the vertical component matters",
              content: (
                <>
                  H depends on v₀ sin θ, not v₀ cos θ. A perfectly vertical
                  throw (θ = 90°) gives the absolute maximum height for a given
                  speed — but zero range.
                </>
              ),
            },
            {
              title: "Height and range trade off against each other",
              content: (
                <>
                  Increasing θ increases H (more vertical speed) but at some
                  point decreases R (sin 2θ falls after θ = 45°). You cannot
                  simultaneously maximise both with the same launch.
                </>
              ),
            },
            {
              title: "The vertex is always at mid-range horizontally",
              content: (
                <>
                  Because the motion is symmetric, the peak always occurs at
                  exactly x = R/2 — halfway to the landing point. This is a
                  useful check: if the vertex is not at mid-range, something is
                  wrong.
                </>
              ),
            },
          ]}
        />
      </Lesson.Section>

      <Lesson.Divider />

      {/* ══════════════════════════════════════════════════════
          ACT VIII — Interactive 2: angle vs range vs height
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="Interactive: angle, range, and height trade-off">
        <Lesson.Text>
          Drag the handle to change the launch angle while keeping the speed
          fixed at 14 m/s. Watch how range (blue) and max height (yellow) change
          in real time. The faded pink arc shows the optimal 45° trajectory for
          reference. Try to beat it — you can't.
        </Lesson.Text>

        <RangeExplorer />

        <Lesson.Callout variant="hint">
          Find the angle where the range matches the 45° reference arc. Now try
          a complementary angle (e.g. if you found 30°, try 60°). What do you
          notice about the range? What changes?
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ══════════════════════════════════════════════════════
          ACT IX — Real world
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="Projectile motion in the real world">
        <Lesson.Text>
          Every object that moves through the air under gravity follows these
          equations (approximately — air resistance complicates things at high
          speeds). A few striking examples:
        </Lesson.Text>

        <Lesson.Steps
          steps={[
            {
              title: "Basketball free throw",
              content:
                "A typical free throw is launched at about 51° — steeper than 45° because the ball must clear the rim and drop into the hoop, not just travel far.",
            },
            {
              title: "Artillery and ballistics",
              content:
                "Military range tables are just pre-computed versions of the range formula. Long-range artillery shells must also account for Earth's curvature and the Coriolis effect from the planet's rotation.",
            },
            {
              title: "Planetary rovers",
              content:
                "NASA engineers designing Mars rover landings must use g = 3.7 m/s² instead of 9.8 m/s². A parachute that works on Earth would bring the rover down too slowly on Mars — which is why Curiosity used a sky crane.",
            },
            {
              title: "Long jump",
              content:
                "Elite long jumpers take off at about 20–22°, far below the theoretical 45° optimum — because their horizontal runway speed (≈10 m/s) is much larger than the vertical speed they can generate at takeoff, making the effective optimum angle much lower.",
            },
          ]}
        />
      </Lesson.Section>

      <Lesson.Divider />

      {/* ══════════════════════════════════════════════════════
          ACT X — Quiz
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="Check your understanding">
        {/* Q1 */}
        <Lesson.Choice
          label="A ball is launched with speed v₀ at 45°. You double the launch speed to 2v₀ (same angle). What happens to the range?"
          answer="c"
          options={[
            {
              value: "a",
              label: "The range doubles",
              explanation:
                "R ∝ v₀², not v₀. Doubling speed multiplies range by 2² = 4.",
            },
            {
              value: "b",
              label: "The range stays the same",
              explanation: "Speed strongly affects range. R = v₀² sin 2θ / g.",
            },
            {
              value: "c",
              label: "The range quadruples",
              explanation:
                "Correct. R ∝ v₀², so doubling v₀ multiplies R by four.",
            },
            {
              value: "d",
              label: "The range halves",
              explanation:
                "Doubling speed increases range — the formula is R = v₀² sin 2θ / g.",
            },
          ]}
        />

        {/* Q2 */}
        <Lesson.Choice
          label="At what point during its flight is the projectile's vertical velocity exactly zero?"
          answer="b"
          options={[
            {
              value: "a",
              label: "At launch",
              explanation:
                "At launch the projectile has upward vertical velocity v₀ sin θ.",
            },
            {
              value: "b",
              label: "At the peak (vertex) of the arc",
              explanation:
                "Correct. The vertical velocity transitions from positive to negative at the peak, passing through zero.",
            },
            {
              value: "c",
              label: "When it lands",
              explanation:
                "On landing the vertical velocity is −v₀ sin θ (downward), not zero.",
            },
            {
              value: "d",
              label: "Halfway between launch and peak",
              explanation:
                "Halfway up, the ball still has positive vertical velocity; it reaches zero only at the very top.",
            },
          ]}
        />

        {/* Q3 */}
        <Lesson.Field
          label="At what launch angle (in degrees) is the horizontal range maximised on flat ground with no air resistance?"
          answer="45"
          placeholder="Enter degrees…"
          hint="sin 2θ is maximised when 2θ = 90°."
        />

        {/* Q4 */}
        <Lesson.Choice
          label="Two projectiles are fired with the same speed: one at 30° and one at 60°. How do their ranges compare?"
          answer="a"
          options={[
            {
              value: "a",
              label: "They have the same range",
              explanation:
                "Correct. sin(2×30°) = sin 60° = sin 120° = sin(2×60°). Complementary angles always give equal ranges.",
            },
            {
              value: "b",
              label: "The 60° shot travels farther",
              explanation:
                "sin(120°) = sin(60°), so both shots have identical range.",
            },
            {
              value: "c",
              label: "The 30° shot travels farther",
              explanation:
                "sin(60°) = sin(120°). Both angles give R = v₀² sin 60° / g.",
            },
            {
              value: "d",
              label: "The 60° shot travels twice as far",
              explanation:
                "The range formula is R = v₀² sin 2θ / g. Check sin(60°) vs sin(120°).",
            },
          ]}
        />

        {/* Q5 */}
        <Lesson.Choice
          label="You fire a projectile on the Moon (g ≈ 1.6 m/s²) with the same speed and angle as on Earth (g = 9.8 m/s²). What happens to the range?"
          answer="b"
          options={[
            {
              value: "a",
              label: "The range is the same — gravity only affects height",
              explanation:
                "Gravity affects both height and range. R = v₀² sin 2θ / g, so lower g means greater R.",
            },
            {
              value: "b",
              label: "The range is about 6× larger on the Moon",
              explanation:
                "Correct. R ∝ 1/g. Earth g / Moon g ≈ 9.8 / 1.6 ≈ 6.1.",
            },
            {
              value: "c",
              label:
                "The range is smaller because there is no atmosphere to carry the ball",
              explanation:
                "No atmosphere means no air resistance — the ball actually goes farther, not shorter.",
            },
            {
              value: "d",
              label: "The range is 2× larger",
              explanation:
                "The ratio of gravitational accelerations is about 6, not 2.",
            },
          ]}
        />

        {/* Q6 */}
        <Lesson.Field
          label="A projectile is launched at 30 m/s and 90° (straight up). What is its maximum height? (g = 10 m/s², answer in metres)"
          answer="45"
          placeholder="Enter metres…"
          hint="H = v₀ᵧ² / (2g). Here v₀ᵧ = 30 m/s."
        />

        <Lesson.Callout variant="note">
          Once all questions are correct your progress bar reaches 100%. Every
          question can be retried as many times as you like.
        </Lesson.Callout>
      </Lesson.Section>
    </Lesson>
  );
}
