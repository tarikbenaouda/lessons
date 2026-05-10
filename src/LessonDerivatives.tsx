/**
 * LessonDerivatives.tsx
 *
 * Lesson: "Derivatives from First Principles"
 * Interactive: draggable point on f(x) = x² with live secant → tangent as h → 0
 *
 * Dependencies:
 *   npm install mafs
 *   shadcn/ui + tailwindcss (assumed)
 */

import { useState } from "react";
import {
  Mafs,
  Coordinates,
  Plot,
  Point,
  Line,
  Text,
  Theme,
  useMovablePoint,
} from "mafs";
import "mafs/core.css";
import { Lesson } from "./Lesson";

// ─────────────────────────────────────────────────────────────────────────────
// The function we differentiate throughout the lesson
// ─────────────────────────────────────────────────────────────────────────────

const f = (x: number) => x * x; // f(x) = x²
const fPrime = (x: number) => 2 * x; // f′(x) = 2x  (the truth we are deriving)

// ─────────────────────────────────────────────────────────────────────────────
// SecantTangentExplorer
// ─────────────────────────────────────────────────────────────────────────────

function SecantTangentExplorer() {
  // h slider: 0.01 … 3, step 0.01
  const [h, setH] = useState(2);

  // Draggable base point — constrained to the curve y = x²
  const base = useMovablePoint([1, 1], {
    constrain: ([x]) => [x, f(x)],
  });

  const x0 = base.x;
  const y0 = f(x0); // = x0²
  const x1 = x0 + h;
  const y1 = f(x1); // = (x0 + h)²

  // Secant slope  =  [f(x+h) − f(x)] / h
  const secantSlope = (y1 - y0) / h;

  // True derivative (tangent slope) at x0
  const tangentSlope = fPrime(x0);

  // Secant line: passes through (x0, y0) with secantSlope
  const secantAt = (x: number) => y0 + secantSlope * (x - x0);

  // Tangent line: passes through (x0, y0) with tangentSlope
  const tangentAt = (x: number) => y0 + tangentSlope * (x - x0);

  // Colour the secant from red (h large) to blue (h small, ≈ tangent)
  const secantColor =
    h < 0.15 ? Theme.blue : h < 0.6 ? Theme.yellow : Theme.red;

  // How close is the secant slope to the true derivative?
  const error = Math.abs(secantSlope - tangentSlope);
  const isConverged = error < 0.05;

  return (
    <div className="flex flex-col gap-4">
      {/* ── Graph ─────────────────────────────────────────── */}
      <div className="w-full overflow-hidden rounded-xl border border-border">
        <Mafs
          viewBox={{ x: [-3, 4], y: [-1, 9] }}
          preserveAspectRatio={false}
          pan={false}
          zoom={false}
          height={400}
        >
          <Coordinates.Cartesian
            xAxis={{
              lines: 1,
              labels: (v) => (Number.isInteger(v) ? String(v) : ""),
            }}
            yAxis={{
              lines: 1,
              labels: (v) => (Number.isInteger(v) && v >= 0 ? String(v) : ""),
            }}
          />

          {/* f(x) = x² curve */}
          <Plot.OfX y={f} color={Theme.indigo} />

          {/* Secant line (coloured by proximity to tangent) */}
          <Line.ThroughPoints
            point1={[x0 - 1, secantAt(x0 - 1)]}
            point2={[x1 + 0.5, secantAt(x1 + 0.5)]}
            color={secantColor}
            opacity={0.85}
          />

          {/* Tangent line (always shown, faint until secant merges) */}
          <Line.ThroughPoints
            point1={[x0 - 1.5, tangentAt(x0 - 1.5)]}
            point2={[x0 + 1.5, tangentAt(x0 + 1.5)]}
            color={Theme.blue}
            opacity={isConverged ? 0.9 : 0.25}
            style="dashed"
          />

          {/* The two points defining the secant */}
          <Point x={x0} y={y0} color={Theme.blue} />
          <Point x={x1} y={y1} color={secantColor} />

          {/* h bracket — horizontal distance on the x-axis */}
          <Line.Segment
            point1={[x0, -0.4]}
            point2={[x1, -0.4]}
            color={Theme.pink}
            opacity={0.8}
          />
          <Text x={(x0 + x1) / 2} y={-0.75} size={13} color={Theme.pink}>
            h = {h.toFixed(2)}
          </Text>

          {/* Rise bracket — vertical distance */}
          <Line.Segment
            point1={[x1, y0]}
            point2={[x1, y1]}
            color={Theme.green}
            opacity={0.8}
          />
          <Text x={x1 + 0.15} y={(y0 + y1) / 2} size={13} color={Theme.green}>
            Δy
          </Text>

          {/* Labels */}
          <Text x={x0 - 0.15} y={y0 + 0.5} size={13} color={Theme.blue}>
            P
          </Text>
          <Text x={x1 + 0.15} y={y1 + 0.4} size={13} color={secantColor}>
            Q
          </Text>

          {/* Draggable base point */}
          {base.element}
        </Mafs>
      </div>

      {/* ── h Slider ──────────────────────────────────────── */}
      <div className="flex flex-col gap-1.5 rounded-lg border border-border bg-muted/40 px-4 py-3 font-sans">
        <div className="flex items-center justify-between text-sm">
          <label htmlFor="h-slider" className="font-medium text-foreground">
            Shrink h — watch the secant collapse onto the tangent
          </label>
          <span className="tabular-nums text-muted-foreground">
            h = <strong className="text-foreground">{h.toFixed(2)}</strong>
          </span>
        </div>
        <input
          id="h-slider"
          type="range"
          min={0.01}
          max={3}
          step={0.01}
          value={h}
          onChange={(e) => setH(parseFloat(e.target.value))}
          className="w-full accent-blue-500"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>h → 0 (tangent)</span>
          <span>h = 3 (wide secant)</span>
        </div>
      </div>

      {/* ── Live formula panel ────────────────────────────── */}
      <div className="grid grid-cols-1 gap-2 font-sans text-sm sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-muted/30 px-4 py-3">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Difference quotient
          </p>
          <p className="font-mono text-foreground">[f(x+h) − f(x)] / h</p>
          <p className="mt-1 font-mono text-foreground">
            = [{y1.toFixed(3)} − {y0.toFixed(3)}] / {h.toFixed(2)}
          </p>
          <p className="mt-1 font-mono font-bold text-foreground">
            = {secantSlope.toFixed(4)}
          </p>
        </div>

        <div className="rounded-lg border border-border bg-muted/30 px-4 py-3">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            True derivative f′(x)
          </p>
          <p className="font-mono text-foreground">f′(x) = 2x</p>
          <p className="mt-1 font-mono text-foreground">
            f′({x0.toFixed(2)}) = {tangentSlope.toFixed(4)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            (what the secant approaches as h → 0)
          </p>
        </div>

        <div
          className={`rounded-lg border px-4 py-3 transition-colors ${
            isConverged
              ? "border-green-400 bg-green-50 dark:bg-green-950/30"
              : "border-border bg-muted/30"
          }`}
        >
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Error |secant − tangent|
          </p>
          <p
            className={`font-mono font-bold ${
              isConverged
                ? "text-green-700 dark:text-green-400"
                : "text-foreground"
            }`}
          >
            {error.toFixed(4)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {isConverged
              ? "✓ Secant ≈ tangent — derivative found!"
              : "Reduce h to converge"}
          </p>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Lesson
// ─────────────────────────────────────────────────────────────────────────────

export default function LessonDerivatives() {
  return (
    <Lesson>
      {/* ── Header ───────────────────────────────────────── */}
      <Lesson.Header
        subject="Calculus · Unit 1"
        title="Derivatives from First Principles"
        subtitle="What is a slope at a single point — and how do you find it?"
        estimatedMinutes={18}
      />

      <Lesson.Progress label="Your progress" />

      {/* ══════════════════════════════════════════════════════
          ACT I — Story
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="An ancient problem with a modern answer">
        <Lesson.Text>
          Around 1629, the French lawyer and mathematician{" "}
          <strong>Pierre de Fermat</strong> wanted to find the highest point of
          a curve — the peak of a parabola, the crest of a hill. To do it, he
          invented a strange trick he called <em>adequality</em>: he treated two
          nearby points on the curve as if they were "almost equal," did algebra
          on them, and then — at the very last step — set the tiny gap between
          them to zero.
        </Lesson.Text>

        <Lesson.Text>
          It was controversial. Critics asked:{" "}
          <em>
            how can you divide by a number and then pretend it was zero? Isn't
            that illegal?
          </em>{" "}
          Fermat could not fully answer the objection. It would take another
          fifty years — and the independent genius of Newton and Leibniz — to
          make the argument rigorous. What they built is called{" "}
          <strong>differential calculus</strong>, and the central object is the{" "}
          <strong>derivative</strong>.
        </Lesson.Text>

        <Lesson.Callout variant="note" title="What we are building toward">
          The derivative answers one question:{" "}
          <em>what is the slope of a curve at a single, specific point?</em>{" "}
          This sounds simple. As you will see, making it precise requires a
          genuinely new idea — the limit.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ══════════════════════════════════════════════════════
          ACT II — Slope on a straight line
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="Slope — what you already know">
        <Lesson.Text>
          For a straight line, slope is simple. Pick any two points{" "}
          <code>(x₁, y₁)</code> and <code>(x₂, y₂)</code> on the line. The slope
          is the ratio of the vertical change to the horizontal change:
        </Lesson.Text>

        <Lesson.Callout variant="definition" title="Slope of a straight line">
          <code>m = (y₂ − y₁) / (x₂ − x₁) = Δy / Δx</code>
          <br />
          <br />
          It doesn't matter which two points you pick — the answer is always the
          same. That's the defining property of a line: constant slope
          everywhere.
        </Lesson.Callout>

        <Lesson.Text>
          Now ask the same question about a <strong>curve</strong>. Take{" "}
          <code>f(x) = x²</code>. What is its slope at <code>x = 1</code>? The
          curve is steeper at <code>x = 3</code> than at <code>x = 1</code>, and
          it's flat at <code>x = 0</code>. The slope is{" "}
          <em>different at every point</em> — there is no single number that
          describes the whole curve. We need a way to talk about slope{" "}
          <em>at a point</em>.
        </Lesson.Text>

        <Lesson.Callout variant="warning" title="The fundamental problem">
          A slope requires <em>two</em> points. But "slope at a point" means we
          only have <em>one</em>. How do you divide by the distance between two
          points when that distance is zero?
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ══════════════════════════════════════════════════════
          ACT III — The secant line
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="The secant line — a slope we can calculate">
        <Lesson.Text>
          Here is the key move. Instead of asking for the slope at exactly one
          point <strong>P</strong>, we pick a second nearby point{" "}
          <strong>Q</strong> on the curve and draw the line through both. That
          line is called the <strong>secant line</strong>.
        </Lesson.Text>

        <Lesson.Text>
          Let <strong>P</strong> be at <code>x = x₀</code>, so{" "}
          <code>P = (x₀, f(x₀))</code>. Let <strong>Q</strong> sit a horizontal
          distance <code>h</code> to the right, so{" "}
          <code>Q = (x₀ + h, f(x₀ + h))</code>. The slope of the secant through
          P and Q is:
        </Lesson.Text>

        <Lesson.Callout variant="definition" title="The difference quotient">
          <code>m_secant = [f(x₀ + h) − f(x₀)] / [(x₀ + h) − x₀]</code>
          <br />
          <br />
          Simplifying the denominator:
          <br />
          <br />
          <code>m_secant = [f(x₀ + h) − f(x₀)] / h</code>
          <br />
          <br />
          This expression is called the <strong>difference quotient</strong>. It
          is the foundation of every derivative.
        </Lesson.Callout>

        <Lesson.Text>
          The numerator <code>f(x₀ + h) − f(x₀)</code> is the vertical rise
          between P and Q. The denominator <code>h</code> is the horizontal run.
          So the difference quotient is literally rise over run — exactly the
          slope formula you already know, applied to two points on the curve.
        </Lesson.Text>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ══════════════════════════════════════════════════════
          ACT IV — Why h → 0
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="Why h → 0 — the limit that defines everything">
        <Lesson.Text>
          The secant gives us a slope, but it is the slope of a chord — the
          straight line connecting two distinct points. That is not the same as
          the slope of the curve <em>at</em> P. So what do we do?
        </Lesson.Text>

        <Lesson.Text>
          We slide Q toward P. As <code>h</code> gets smaller, the secant line
          rotates and tilts, chasing the curve. When <code>h</code> is very
          small, the secant is almost indistinguishable from the line that just{" "}
          <em>grazes</em> the curve at P — the <strong>tangent line</strong>.
          The slope of the tangent is the slope we are after.
        </Lesson.Text>

        <Lesson.Callout
          variant="definition"
          title="The derivative — formal definition"
        >
          The <strong>derivative</strong> of f at x₀, written f′(x₀), is the
          limit of the difference quotient as h → 0:
          <br />
          <br />
          <code>f′(x₀) = lim_(h→0) [f(x₀ + h) − f(x₀)] / h</code>
          <br />
          <br />
          If this limit exists, we say f is <em>differentiable</em> at x₀.
        </Lesson.Callout>

        <Lesson.Text>
          Notice the delicate issue: <em>we cannot simply set h = 0</em>. If h =
          0, the numerator becomes <code>f(x₀) − f(x₀) = 0</code> and the
          denominator is also 0, giving us the meaningless expression 0/0. The
          limit is not about what happens <em>at</em> h = 0 — it is about what
          the expression <em>approaches</em> as h gets arbitrarily close to 0.
          That is the entire point of a limit.
        </Lesson.Text>

        <Lesson.Steps
          steps={[
            {
              title: "h is small but nonzero — the quotient is well-defined",
              content: (
                <>
                  For any <code>h ≠ 0</code>, we can compute{" "}
                  <code>[f(x+h) − f(x)] / h</code> without issue. It is just a
                  slope between two distinct points.
                </>
              ),
            },
            {
              title: "We ask: what value does this approach?",
              content: (
                <>
                  As h → 0, the secant slope converges to a specific number (for
                  smooth functions). That number is the derivative. We never
                  actually reach h = 0; we only take the <em>limit</em>.
                </>
              ),
            },
            {
              title: "The limit exists — or it doesn't",
              content: (
                <>
                  At a sharp corner or a discontinuity, the secant from the left
                  and the secant from the right approach different values. The
                  limit does not exist — and the function is{" "}
                  <em>not differentiable</em> at that point. Smooth curves are
                  differentiable everywhere; jagged ones are not.
                </>
              ),
            },
          ]}
        />

        <Lesson.Callout variant="hint">
          Think of h → 0 like a zoom lens. The secant line is what you see when
          zoomed out — a chord across the curve. As you zoom in, the chord
          shortens and rotates until it perfectly hugs the curve at P. That
          perfectly hugging line is the tangent. Its slope is the derivative.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ══════════════════════════════════════════════════════
          ACT V — Interactive
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="Interactive: watch h → 0 in real time">
        <Lesson.Text>
          Below is the curve <code>f(x) = x²</code>. Point <strong>P</strong>{" "}
          (blue) is draggable along the curve — move it left and right to change{" "}
          <code>x₀</code>. The slider controls <code>h</code>, the distance from
          P to Q. The <strong>red/yellow line</strong> is the secant through P
          and Q. The <strong>dashed blue line</strong> is the true tangent at P.
          Drag h toward zero and watch the secant collapse onto the tangent —
          and watch the difference quotient in the panel below converge to the
          exact derivative.
        </Lesson.Text>

        <SecantTangentExplorer />

        <Lesson.Callout variant="hint" className="mt-4">
          Drag P to <code>x = 2</code>, then slowly reduce h to 0.01. The
          difference quotient should converge to exactly 4. Try{" "}
          <code>x = −1</code>: it converges to −2. Do you see the pattern? The
          derivative of x² at any point x is always <strong>2x</strong>.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ══════════════════════════════════════════════════════
          ACT VI — Deriving f′(x) = 2x by hand
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="Deriving f′(x) for x² — the algebra in full">
        <Lesson.Text>
          Let's do what the interactive showed, but symbolically. We apply the
          definition directly to <code>f(x) = x²</code>:
        </Lesson.Text>

        <Lesson.Steps
          steps={[
            {
              title: "Write the difference quotient",
              content: (
                <>
                  <code>[f(x + h) − f(x)] / h = [(x + h)² − x²] / h</code>
                </>
              ),
            },
            {
              title: "Expand (x + h)²",
              content: (
                <>
                  <code>(x + h)² = x² + 2xh + h²</code>
                  <br />
                  So the numerator becomes:
                  <br />
                  <code>(x² + 2xh + h²) − x² = 2xh + h²</code>
                </>
              ),
            },
            {
              title: "Simplify the quotient",
              content: (
                <>
                  <code>(2xh + h²) / h = h(2x + h) / h = 2x + h</code>
                  <br />
                  We cancelled one factor of h from numerator and denominator.
                  This is legal because <code>h ≠ 0</code> at this stage.
                </>
              ),
            },
            {
              title: "Take the limit as h → 0",
              content: (
                <>
                  <code>lim_(h→0) (2x + h) = 2x + 0 = 2x</code>
                  <br />
                  <br />
                  Therefore: <strong>f′(x) = 2x</strong>
                </>
              ),
            },
          ]}
        />

        <Lesson.Callout variant="note">
          The key moment was step 3: cancelling h. Before cancellation we had a
          0/0 problem waiting to happen. After cancellation the expression{" "}
          <code>2x + h</code> is perfectly well-behaved at h = 0 — we can simply
          substitute. That algebraic simplification is what makes limits
          computable in practice.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ══════════════════════════════════════════════════════
          ACT VII — What the slope represents
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="What does the slope actually represent?">
        <Lesson.Text>
          The derivative <code>f′(x₀)</code> is a number — but what does that
          number <em>mean</em>? It has two equally valid and important
          interpretations.
        </Lesson.Text>

        <Lesson.Callout variant="definition" title="Geometric interpretation">
          <code>f′(x₀)</code> is the <strong>slope of the tangent line</strong>{" "}
          to the graph of f at the point <code>(x₀, f(x₀))</code>.
          <br />
          <br />A positive derivative means the curve is rising at that point. A
          negative derivative means it is falling. A derivative of zero means
          the tangent is horizontal — a potential maximum, minimum, or saddle
          point.
        </Lesson.Callout>

        <Lesson.Callout
          variant="definition"
          title="Physical interpretation — instantaneous rate of change"
        >
          If f(t) is any quantity that changes with time (position, temperature,
          population, cost…), then <code>f′(t₀)</code> is the{" "}
          <strong>instantaneous rate of change</strong> of that quantity at the
          moment t₀.
          <br />
          <br />
          The difference quotient <code>[f(t+h) − f(t)] / h</code> is the
          <em> average</em> rate of change over the interval h. As h → 0, the
          average over a shrinking window becomes the instantaneous value.
        </Lesson.Callout>

        <Lesson.Text>
          These two interpretations are the same mathematical object seen from
          different angles:
        </Lesson.Text>

        <Lesson.Steps
          steps={[
            {
              title: "Position → velocity",
              content: (
                <>
                  If <code>s(t)</code> is position, then <code>s′(t)</code> is
                  velocity. The speedometer in a car reads the derivative of
                  your position at each instant.
                </>
              ),
            },
            {
              title: "Velocity → acceleration",
              content: (
                <>
                  If <code>v(t)</code> is velocity, then <code>v′(t)</code> is
                  acceleration. Gravity gives falling objects a constant
                  acceleration of 9.8 m/s² — meaning velocity changes by 9.8 m/s
                  every second.
                </>
              ),
            },
            {
              title: "Cost → marginal cost",
              content: (
                <>
                  In economics, if <code>C(q)</code> is the cost of producing q
                  units, <code>C′(q)</code> is the <em>marginal cost</em> — the
                  cost of producing one additional unit. Companies minimise cost
                  by finding where marginal cost equals marginal revenue:
                  setting the derivative to zero.
                </>
              ),
            },
            {
              title: "Temperature → rate of cooling",
              content: (
                <>
                  Newton's Law of Cooling states that the rate of change of
                  temperature is proportional to the temperature difference.
                  That "rate of change" is a derivative:{" "}
                  <code>T′(t) = −k(T − T_ambient)</code>.
                </>
              ),
            },
          ]}
        />

        <Lesson.Callout variant="note">
          Every time you see the phrase <em>"rate of"</em> anything, there is
          almost certainly a derivative hiding inside it.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ══════════════════════════════════════════════════════
          ACT VIII — Notation
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="The notation — two languages, one idea">
        <Lesson.Text>
          Newton and Leibniz invented calculus independently, and they chose
          completely different notation. Both notations are still in use today,
          and you need to recognise both.
        </Lesson.Text>

        <Lesson.Steps
          steps={[
            {
              title: "Lagrange notation — f′(x)",
              content: (
                <>
                  The prime symbol means "derivative of". <code>f′(x)</code> is
                  read "f prime of x". A second derivative is <code>f″(x)</code>
                  , a third is <code>f‴(x)</code>. Clean and compact, preferred
                  in pure mathematics and when talking about functions
                  abstractly.
                </>
              ),
            },
            {
              title: "Leibniz notation — dy/dx",
              content: (
                <>
                  Written as a fraction: <code>dy/dx</code> or{" "}
                  <code>d/dx [f(x)]</code>. It makes the variables explicit —
                  you are differentiating y with respect to x. This notation is
                  preferred in physics and engineering because it makes the
                  chain rule and related rates look like natural multiplication
                  of fractions.
                </>
              ),
            },
            {
              title: "Newton's dot notation — ẋ",
              content: (
                <>
                  A dot above a variable means the derivative with respect to
                  time. <code>ẋ</code> = velocity, <code>ẍ</code> =
                  acceleration. Still used in physics and control theory when
                  time is the independent variable.
                </>
              ),
            },
          ]}
        />

        <Lesson.Callout variant="hint">
          <code>dy/dx</code> looks like a fraction, and in many contexts it
          behaves like one — but it is not a fraction in the usual sense. It is
          the limit of the fraction <code>Δy/Δx</code> as <code>Δx → 0</code>.
          The notation is deliberately chosen to remind you of that origin.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ══════════════════════════════════════════════════════
          ACT IX — Quiz
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="Check your understanding">
        {/* Q1 */}
        <Lesson.Choice
          label="What is the difference quotient?"
          answer="b"
          options={[
            {
              value: "a",
              label: "The slope of the tangent line at a point",
              explanation:
                "Close — but the difference quotient gives the slope of the secant between two points. The tangent slope is the limit of the difference quotient as h → 0.",
            },
            {
              value: "b",
              label:
                "[f(x + h) − f(x)] / h — the slope of the secant through P and Q",
              explanation:
                "Correct. It is the slope of the line connecting two points on the curve, separated by horizontal distance h.",
            },
            {
              value: "c",
              label: "f(x + h) − f(x), the vertical rise between two points",
              explanation:
                "That's only the numerator — the rise. The difference quotient also divides by h (the run) to get a slope.",
            },
            {
              value: "d",
              label: "The area under the curve between x and x + h",
              explanation:
                "That's an integral, not a derivative. The difference quotient is about slope, not area.",
            },
          ]}
        />

        {/* Q2 */}
        <Lesson.Choice
          label="Why can't we simply set h = 0 in the difference quotient to find the derivative?"
          answer="a"
          options={[
            {
              value: "a",
              label:
                "Setting h = 0 gives 0/0, which is undefined — we must take a limit",
              explanation:
                "Correct. 0/0 is an indeterminate form. The limit asks what the expression approaches as h → 0, which is well-defined even though h = 0 itself is not.",
            },
            {
              value: "b",
              label: "h = 0 would make the secant line vertical",
              explanation:
                "When h = 0, P and Q coincide — there is no line at all, not a vertical one.",
            },
            {
              value: "c",
              label: "h must stay positive to keep Q to the right of P",
              explanation:
                "h can approach 0 from either side. The direction doesn't cause the problem — the division by zero does.",
            },
            {
              value: "d",
              label: "The function f is not defined at x + 0",
              explanation:
                "f(x + 0) = f(x), which is perfectly defined. The problem is dividing by h = 0.",
            },
          ]}
        />

        {/* Q3 */}
        <Lesson.Field
          label="Using first principles, what is the derivative of f(x) = x² at x = 3?"
          answer="6"
          placeholder="Enter a number…"
          hint="f′(x) = 2x. Substitute x = 3."
        />

        {/* Q4 */}
        <Lesson.Choice
          label="As h → 0, the secant line through P and Q approaches which line?"
          answer="c"
          options={[
            {
              value: "a",
              label: "The x-axis",
              explanation:
                "The x-axis has slope 0 everywhere. The secant approaches the tangent at P, not the x-axis.",
            },
            {
              value: "b",
              label: "The normal line (perpendicular to the curve at P)",
              explanation:
                "The normal is perpendicular to the tangent. The secant approaches the tangent, not the normal.",
            },
            {
              value: "c",
              label: "The tangent line at P",
              explanation:
                "Correct. As Q slides toward P (h → 0), the secant rotates until it perfectly grazes the curve at P — that is the tangent.",
            },
            {
              value: "d",
              label: "A horizontal line through P",
              explanation:
                "Only if f′(x₀) = 0 (a local extremum). In general the tangent has whatever slope the derivative gives.",
            },
          ]}
        />

        {/* Q5 */}
        <Lesson.Choice
          label="If f(t) represents the position of a car at time t, what does f′(t) represent?"
          answer="b"
          options={[
            {
              value: "a",
              label: "The total distance travelled",
              explanation:
                "Total distance is an integral. The derivative gives the instantaneous rate of change.",
            },
            {
              value: "b",
              label: "The instantaneous velocity at time t",
              explanation:
                "Correct. The derivative of position with respect to time is velocity — the instantaneous rate of change of position.",
            },
            {
              value: "c",
              label: "The acceleration",
              explanation:
                "Acceleration is the second derivative f″(t) — the derivative of the derivative.",
            },
            {
              value: "d",
              label: "The average speed over the journey",
              explanation:
                "Average speed is [f(b) − f(a)] / (b − a) — the difference quotient over a finite interval, not the limit.",
            },
          ]}
        />

        {/* Q6 */}
        <Lesson.Choice
          label="Which of the following correctly expresses the definition of the derivative using Leibniz notation?"
          answer="d"
          options={[
            {
              value: "a",
              label: "dy/dx = f(x + h) − f(x)",
              explanation:
                "This is missing the denominator h and the limit. It's just the numerator of the difference quotient.",
            },
            {
              value: "b",
              label: "dy/dx = [f(x + h) − f(x)] / h for some small h",
              explanation:
                "For a fixed h this is the difference quotient (secant slope), not the derivative. The limit h → 0 is essential.",
            },
            {
              value: "c",
              label: "dy/dx = f(x) / x",
              explanation:
                "This has no connection to the definition of the derivative.",
            },
            {
              value: "d",
              label: "dy/dx = lim_(h→0) [f(x + h) − f(x)] / h",
              explanation:
                "Correct. This is the definition: the limit of the difference quotient as h approaches zero.",
            },
          ]}
        />

        {/* Q7 */}
        <Lesson.Field
          label="At a local maximum of f(x), what is the value of f′(x)?"
          answer="0"
          placeholder="Enter a number…"
          hint="The tangent line is horizontal at a peak. What slope does a horizontal line have?"
        />

        <Lesson.Callout variant="note">
          Once all questions are correct your progress bar reaches 100%. Every
          question can be retried as many times as you like.
        </Lesson.Callout>
      </Lesson.Section>
    </Lesson>
  );
}
