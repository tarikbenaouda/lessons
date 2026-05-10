/**
 * LessonDemo.tsx
 *
 * Example lesson: "Introduction to Quadratic Functions"
 * Demonstrates every Lesson sub-component.
 *
 * Dependencies:
 *   npm install mafs
 *   shadcn/ui + tailwindcss  (already assumed)
 */

import React from "react";
import { Coordinates, Plot, Mafs, Transform, useMovablePoint } from "mafs";
import "mafs/core.css";
import { Lesson } from "./Lesson";

// ─── Interactive parabola (roots + scale draggable) ───────────────────────────
function FancyParabola() {
  const a = useMovablePoint([-2, 0], { constrain: "horizontal" });
  const b = useMovablePoint([2, 0], { constrain: "horizontal" });
  const k = useMovablePoint([0, -1], { constrain: "vertical" });

  const mid = (a.x + b.x) / 2;
  const fn = (x: number) => (x - a.x) * (x - b.x);

  return (
    <Mafs>
      <Coordinates.Cartesian subdivisions={2} />
      <Plot.OfX y={(x) => (k.y * fn(x)) / fn(mid)} />
      {a.element}
      {b.element}
      <Transform translate={[mid, 0]}>{k.element}</Transform>
    </Mafs>
  );
}

// ─── Static comparison: x² vs −x² ────────────────────────────────────────────
function ParabolaComparison() {
  return (
    <Mafs>
      <Coordinates.Cartesian subdivisions={2} />
      <Plot.OfX y={(x) => x * x} />
      <Plot.OfX y={(x) => -x * x} />
    </Mafs>
  );
}

export default function LessonDemo() {
  return (
    <Lesson>
      {/* ── Header ───────────────────────────────────────── */}
      <Lesson.Header
        subject="Algebra · Unit 3"
        title="Quadratic Functions"
        subtitle="Understanding parabolas, their anatomy, and real-world applications."
        estimatedMinutes={15}
      />

      {/* ── Progress tracker ─────────────────────────────── */}
      <Lesson.Progress label="Your progress" />

      {/* ── Section 1: Intro text ────────────────────────── */}
      <Lesson.Section title="What is a quadratic function?">
        <Lesson.Text>
          A <strong>quadratic function</strong> is any function of the form{" "}
          <code>f(x) = ax² + bx + c</code>, where <em>a ≠ 0</em>. The graph of a
          quadratic function is a symmetric curve called a{" "}
          <strong>parabola</strong>.
        </Lesson.Text>

        <Lesson.Callout variant="definition" title="Parabola">
          A parabola is the set of all points equidistant from a fixed point
          (the <em>focus</em>) and a fixed line (the <em>directrix</em>).
        </Lesson.Callout>

        <Lesson.Text>
          The coefficient <code>a</code> controls the <em>direction</em> and{" "}
          <em>width</em> of the parabola. When <code>a &gt; 0</code> the
          parabola opens upward; when <code>a &lt; 0</code> it opens downward.
        </Lesson.Text>

        {/* ── Mafs static graph ────────────────────────────── */}
        <Lesson.Space
          type="mafs"
          height={320}
          caption="Figure 1 — f(x) = x² opens upward; f(x) = −x² opens downward"
          label="Comparison of x² and −x²"
        >
          <ParabolaComparison />
        </Lesson.Space>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ── Section 2: Interactive Mafs ──────────────────── */}
      <Lesson.Section title="Explore the roots and scale">
        <Lesson.Text>
          The <strong>roots</strong> (x-intercepts) of a parabola are the values
          of <code>x</code> where <code>f(x) = 0</code>. Drag the two points on
          the x-axis to move the roots, and drag the middle point vertically to
          scale the parabola up or down.
        </Lesson.Text>

        {/* ── FancyParabola interactive ─────────────────────── */}
        <Lesson.Space
          type="mafs"
          height={400}
          caption="Interactive — drag the root points and the scale handle"
          label="Draggable parabola explorer"
        >
          <FancyParabola />
        </Lesson.Space>

        <Lesson.Callout variant="hint">
          Place the two roots symmetrically around the y-axis (e.g. at −2 and
          2), then drag the scale handle downward. What happens to the
          parabola's direction?
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ── Section 3: Steps ─────────────────────────────── */}
      <Lesson.Section title="Finding the vertex">
        <Lesson.Text>
          For a quadratic in standard form <code>ax² + bx + c</code>, you can
          find the vertex in three steps:
        </Lesson.Text>

        <Lesson.Steps
          steps={[
            {
              title: "Find the x-coordinate of the vertex",
              content: (
                <>
                  Use the formula <code>x = −b / (2a)</code>. This gives the
                  axis of symmetry.
                </>
              ),
            },
            {
              title: "Substitute back to find y",
              content: (
                <>
                  Plug your x value into <code>f(x)</code> to get the
                  y-coordinate: <code>y = f(−b / 2a)</code>.
                </>
              ),
            },
            {
              title: "Write the vertex",
              content: "The vertex is the point (x, y) you just found.",
            },
          ]}
        />

        <Lesson.Callout variant="warning">
          Don&apos;t forget that <code>a</code> is the coefficient of{" "}
          <em>x²</em>, not just the first number you see. Always identify all
          three coefficients before applying the formula.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ── Section 4: Practice fields ───────────────────── */}
      <Lesson.Section title="Check your understanding">
        {/* Free-text field */}
        <Lesson.Field
          label="For f(x) = 2x² − 4x + 1, what is the x-coordinate of the vertex?"
          answer="1"
          hint="Use x = −b / (2a). Here a = 2 and b = −4."
          placeholder="Enter a number…"
        />

        <Lesson.Field
          label="What do we call the lowest (or highest) point of a parabola?"
          answer="vertex"
          hint="It's a five-letter word."
          placeholder="Enter the term…"
        />

        {/* Multiple-choice field */}
        <Lesson.Choice
          label="Which of the following parabolas opens downward?"
          answer="b"
          options={[
            {
              value: "a",
              label: "f(x) = 3x² + 2x − 1",
              explanation: "a = 3 > 0, so this parabola opens upward.",
            },
            {
              value: "b",
              label: "f(x) = −½x² + 4",
              explanation:
                "a = −½ < 0, so this parabola opens downward. Correct!",
            },
            {
              value: "c",
              label: "f(x) = x² − 7",
              explanation: "a = 1 > 0, so this parabola opens upward.",
            },
            {
              value: "d",
              label: "f(x) = 0.1x² + x",
              explanation: "a = 0.1 > 0, so this parabola opens upward.",
            },
          ]}
        />

        <Lesson.Callout variant="note">
          Once you&apos;ve answered all questions correctly your progress bar at
          the top will reach 100%. You can always retry a question.
        </Lesson.Callout>
      </Lesson.Section>
    </Lesson>
  );
}
