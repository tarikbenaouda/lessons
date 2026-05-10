import React from "react";
import "mafs/core.css";

import { Lesson } from "./Lesson";
import { RiemannSum } from "./RiemannSum";

export default function RiemannSumLesson() {
  return (
    <Lesson>
      <Lesson.Header
        subject="Calculus · Foundations"
        title="Riemann Sums: Building Area from Rectangles"
        subtitle="A visual, story-first introduction for complete beginners."
        estimatedMinutes={20}
      />

      <Lesson.Progress label="Your progress" />

      <Lesson.Section title="Start with a story">
        <Lesson.Text>
          Imagine you want to know how much rainwater sits on uneven ground. The edge of the
          water surface looks curved, so you cannot use one simple rectangle formula for the
          entire shape.
        </Lesson.Text>
        <Lesson.Text>
          Instead, you chop the region into many thin pieces. For each piece, you use a rectangle
          to estimate that little bit of area, then add all pieces together. This idea is called a{" "}
          <strong>Riemann sum</strong>.
        </Lesson.Text>
        <Lesson.Callout variant="definition" title="Riemann Sum">
          A Riemann sum is an approximation of area under a curve, made by adding areas of many
          small rectangles.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      <Lesson.Section title="Read the picture before the formula">
        <Lesson.Text>
          In the graph below, the blue curve is the function. Green/red bars are the rectangles
          used for the approximation. Drag the points to change the interval and function position.
          Move the slider to increase partitions.
        </Lesson.Text>

        <Lesson.Space
          type="mafs"
          height={520}
          caption="Interactive midpoint Riemann sum explorer"
          label="Riemann sum interactive graph"
        >
          <div
            className="
              flex w-full flex-col-reverse
              [&_.mafs-view]:w-full
              [&_.mafs-view]:max-w-none
              [&>div:last-child]:mb-3
              [&>div:last-child]:rounded-md
              [&>div:last-child]:border
              [&>div:last-child]:border-border
              [&>div:last-child]:bg-muted/40
              [&>div:last-child]:p-3
              [&>div:last-child]:font-sans
              [&>div:last-child]:text-sm
              [&>div:last-child]:text-foreground
              [&>div:last-child_input]:ml-2
              [&>div:last-child_input]:w-full
              [&>div:last-child_input]:align-middle
            "
          >
            <RiemannSum />
          </div>
        </Lesson.Space>

        <Lesson.Callout variant="hint">
          Set partitions low (around 20), then high (near 200). Compare the midpoint approximation
          to the true area. Notice how the gap gets smaller.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      <Lesson.Section title="From intuition to method">
        <Lesson.Text>
          You can think of a Riemann sum as a three-step recipe:
        </Lesson.Text>

        <Lesson.Steps
          steps={[
            {
              title: "Choose an interval",
              content: (
                <>
                  Pick left and right endpoints, usually called <code>a</code> and <code>b</code>.
                </>
              ),
            },
            {
              title: "Slice into n equal parts",
              content: (
                <>
                  Compute width <code>Δx = (b - a) / n</code>. Each rectangle uses this width.
                </>
              ),
            },
            {
              title: "Add rectangle areas",
              content: (
                <>
                  Pick a sample point in each slice (here: midpoint), evaluate function height,
                  then sum <code>height × Δx</code>.
                </>
              ),
            },
          ]}
        />

        <Lesson.Callout variant="note">
          More rectangles usually means better approximation. In the limit of infinitely many thin
          rectangles, this becomes the definite integral.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      <Lesson.Section title="Quick check: can you explain it?">
        <Lesson.Field
          label="If n gets larger, what happens to each rectangle's width Δx?"
          answer="it gets smaller"
          hint="Think: same interval, more slices."
          placeholder="Type a short phrase..."
        />

        <Lesson.Field
          label="A Riemann sum estimates what geometric quantity under a curve?"
          answer="area"
          hint="One-word answer."
          placeholder="Type one word..."
        />

        <Lesson.Choice
          label="Why does increasing the number of partitions usually improve the approximation?"
          answer="b"
          options={[
            {
              value: "a",
              label: "Because each rectangle gets taller automatically.",
              explanation: "Height depends on the function value, not automatic growth.",
            },
            {
              value: "b",
              label: "Because thinner rectangles fit the curve more closely.",
              explanation:
                "Correct. Smaller widths reduce mismatch between rectangle tops and the curve.",
            },
            {
              value: "c",
              label: "Because the interval [a, b] becomes wider.",
              explanation: "The interval stays the same; only the partition count changes.",
            },
            {
              value: "d",
              label: "Because midpoint sums are always exact for any function.",
              explanation: "Midpoint sums are approximations; exactness is not guaranteed.",
            },
          ]}
        />

        <Lesson.Field
          label="Fill in the blank: Δx = (b - a) / ___"
          answer="n"
          hint="It is the number of partitions."
          placeholder="Type the missing symbol..."
        />

        <Lesson.Callout variant="warning">
          If the function dips below the x-axis, some rectangle areas count as negative signed
          area. The tool colors these differently so you can see the sign.
        </Lesson.Callout>
      </Lesson.Section>
    </Lesson>
  );
}
