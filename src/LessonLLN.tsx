/**
 * LessonLLN.tsx
 *
 * Lesson: "The Law of Large Numbers"
 * Interactive dice-rolling graph built with Mafs.
 *
 * Dependencies:
 *   npm install mafs
 *   shadcn/ui + tailwindcss (assumed)
 */

import { useState, useCallback } from "react";
import { Mafs, Coordinates, Polyline, Line, Theme, Text } from "mafs";
import "mafs/core.css";
import { Button } from "@/components/ui/button";
import { Lesson } from "./Lesson";

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────

const EXPECTED = 3.5;
const MAX_ROLLS = 150;

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function rollDie(): number {
  return Math.floor(Math.random() * 6) + 1;
}

/**
 * Converts an array of raw rolls into [rollIndex, runningAverage] pairs
 * that Mafs <Polyline> can consume directly.
 */
function toPolylinePoints(rolls: number[]): [number, number][] {
  let sum = 0;
  return rolls.map((v, i) => {
    sum += v;
    return [i + 1, sum / (i + 1)];
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// DiceGraph
// ─────────────────────────────────────────────────────────────────────────────

function DiceGraph() {
  const [rolls, setRolls] = useState<number[]>([]);

  const addRolls = useCallback((count: number) => {
    setRolls((prev) => {
      const remaining = MAX_ROLLS - prev.length;
      if (remaining <= 0) return prev;
      const batch = Array.from({ length: Math.min(count, remaining) }, rollDie);
      return [...prev, ...batch];
    });
  }, []);

  const reset = useCallback(() => setRolls([]), []);

  const n = rolls.length;
  const points = toPolylinePoints(rolls);
  const currentAvg = n > 0 ? points[n - 1][1] : null;
  const atMax = n >= MAX_ROLLS;
  const nearExpected =
    currentAvg !== null && Math.abs(currentAvg - EXPECTED) < 0.15;

  return (
    // Full-width breakout — escapes the lesson's max-w-3xl and the Space flex wrapper.
    // The negative horizontal margins + 50vw width make it span ~half the viewport
    // while staying left-aligned with the lesson text.
    <div className="flex flex-col gap-3">
      {/* ── Mafs graph ──────────────────────────────────────
          viewBox tells Mafs what coordinate range to display.
          preserveAspectRatio=false lets us set an arbitrary height.
          pan/zoom disabled so the viewport stays locked to [0,150] × [0.5,6.5].
      ─────────────────────────────────────────────────────── */}
      <div className="w-full overflow-hidden rounded-xl border border-border">
        <Mafs
          viewBox={{ x: [0, MAX_ROLLS], y: [0.5, 6.5] }}
          preserveAspectRatio={false}
          pan={false}
          zoom={false}
          height={360}
          width="auto"
        >
          {/* Grid + axes */}
          <Coordinates.Cartesian
            xAxis={{
              lines: 25,
              labels: (v) => (v % 25 === 0 && v > 0 ? String(v) : ""),
            }}
            yAxis={{
              lines: 1,
              labels: (v) =>
                Number.isInteger(v) && v >= 1 && v <= 6 ? String(v) : "",
            }}
          />

          {/* Dashed expected-value line at y = 3.5 */}
          <Line.Segment
            point1={[0, EXPECTED]}
            point2={[MAX_ROLLS, EXPECTED]}
            color={Theme.pink}
            opacity={0.75}
            style="dashed"
          />

          {/* "E = 3.5" label, anchored near the right edge */}
          <Text
            x={MAX_ROLLS - 6}
            y={EXPECTED + 0.28}
            size={14}
            color={Theme.pink}
          >
            E = 3.5
          </Text>

          {/* Running-average polyline — drawn only when ≥ 2 points exist */}
          {points.length >= 2 && (
            <Polyline points={points} color={Theme.blue} />
          )}
        </Mafs>
      </div>

      {/* ── Stats row ─────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-4 py-2 font-sans text-sm">
        <span className="text-muted-foreground">
          Rolls: <strong className="text-foreground tabular-nums">{n}</strong> /{" "}
          {MAX_ROLLS}
        </span>

        {currentAvg !== null ? (
          <span className="text-muted-foreground">
            Running average:{" "}
            <strong
              className={
                nearExpected
                  ? "text-green-600 dark:text-green-400"
                  : "text-foreground"
              }
            >
              {currentAvg.toFixed(3)}
            </strong>
            {nearExpected && (
              <span className="ml-1.5 text-green-600 dark:text-green-400">
                ≈ 3.5 ✓
              </span>
            )}
          </span>
        ) : (
          <span className="text-muted-foreground italic">
            Roll the die to start…
          </span>
        )}

        {atMax && (
          <span className="font-semibold text-amber-600 dark:text-amber-400">
            Max rolls reached — reset to restart
          </span>
        )}
      </div>

      {/* ── Controls ──────────────────────────────────────── */}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => addRolls(1)} disabled={atMax}>
          🎲 Roll dice
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => addRolls(10)}
          disabled={atMax}
        >
          Roll ×10
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => addRolls(100)}
          disabled={atMax}
        >
          Roll ×100
        </Button>
        <Button size="sm" variant="outline" onClick={reset} disabled={n === 0}>
          Reset
        </Button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Lesson
// ─────────────────────────────────────────────────────────────────────────────

export default function LessonLLN() {
  return (
    <Lesson>
      {/* ── Header ───────────────────────────────────────── */}
      <Lesson.Header
        subject="Probability · Unit 2"
        title="The Law of Large Numbers"
        subtitle="Why does a casino always win — and what does a dice roll have to do with it?"
        estimatedMinutes={12}
      />

      <Lesson.Progress label="Your progress" />

      {/* ══════════════════════════════════════════════════════
          ACT I — Story
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="A gambler's ruin">
        <Lesson.Text>
          It's 1654. The French nobleman <strong>Chevalier de Méré</strong> is
          puzzled. He has been winning money for years by betting that a six
          will appear at least once in four rolls of a die. But recently he
          switched to a new bet — that a double-six will appear at least once in
          24 rolls of <em>two</em> dice — and he has been losing. Both bets
          seemed equally fair to him. Why was one profitable and the other not?
        </Lesson.Text>

        <Lesson.Text>
          Desperate for an answer, he wrote a letter to the mathematician{" "}
          <strong>Blaise Pascal</strong>. Pascal brought in{" "}
          <strong>Pierre de Fermat</strong>, and together they launched the
          formal study of probability. At the heart of their framework was a
          simple but powerful idea:{" "}
          <em>
            randomness is unpredictable in the short run, but astonishingly
            regular in the long run.
          </em>
        </Lesson.Text>

        <Lesson.Callout variant="note" title="The insight">
          A single die roll is pure chaos — you have no idea what will come up.
          But roll that same die ten thousand times, and the average outcome
          will be almost exactly <strong>3.5</strong>. Every single time.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ══════════════════════════════════════════════════════
          ACT II — Building intuition
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="What is the expected value of a die?">
        <Lesson.Text>
          A standard die has six equally likely faces: 1, 2, 3, 4, 5, and 6. The{" "}
          <strong>expected value</strong> is the long-run average — the number
          the sample mean converges to as you roll more and more times.
        </Lesson.Text>

        <Lesson.Steps
          steps={[
            {
              title: "List all outcomes and their probabilities",
              content: (
                <>
                  Each face has probability <code>1/6</code>. The outcomes are
                  1, 2, 3, 4, 5, 6.
                </>
              ),
            },
            {
              title: "Multiply each outcome by its probability",
              content: (
                <>
                  <code>
                    1×(1/6) + 2×(1/6) + 3×(1/6) + 4×(1/6) + 5×(1/6) + 6×(1/6)
                  </code>
                </>
              ),
            },
            {
              title: "Sum the results",
              content: (
                <>
                  <code>(1+2+3+4+5+6) / 6 = 21 / 6 = 3.5</code>. The expected
                  value is <strong>3.5</strong> — even though 3.5 is not a face
                  that can ever appear!
                </>
              ),
            },
          ]}
        />

        <Lesson.Callout variant="definition" title="Expected Value">
          The <strong>expected value</strong> E(X) of a random variable is the
          probability-weighted average of all possible outcomes. It tells you
          what the sample mean will approach as the number of trials grows
          without bound.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ══════════════════════════════════════════════════════
          ACT III — The Law itself
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="The Law of Large Numbers">
        <Lesson.Text>
          The <strong>Law of Large Numbers</strong> (LLN) formalises the
          intuition above. It states that as the number of independent,
          identically distributed trials <em>n</em> grows to infinity, the
          sample mean converges to the true expected value:
        </Lesson.Text>

        <Lesson.Callout variant="definition" title="Formal statement">
          Let X₁, X₂, … be independent random variables with the same
          distribution and finite expected value μ. Then the sample mean{" "}
          <code>X̄ₙ = (X₁ + X₂ + … + Xₙ) / n</code> converges to μ as n → ∞.
        </Lesson.Callout>

        <Lesson.Text>
          Notice what the LLN does <em>not</em> say. It does not say that
          outcomes "even out" by compensating for past results — that
          misconception is called the <strong>Gambler's Fallacy</strong>. If a
          coin lands heads ten times in a row, the next flip is still 50/50. The
          average converges because the effect of early outliers is{" "}
          <em>diluted</em> by an ever-growing number of new trials, not because
          the die remembers what it did before.
        </Lesson.Text>

        <Lesson.Callout variant="warning" title="Gambler's Fallacy">
          Believing that a "cold streak" makes a win more likely — or that past
          bad luck must be compensated — is a logical error. Each roll is
          completely independent of all previous rolls.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ══════════════════════════════════════════════════════
          ACT IV — Interactive demonstration
          DiceGraph renders outside Lesson.Space intentionally:
          Lesson.Space's flex centering wrapper interferes with
          Mafs's own width:100% sizing.
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="See it for yourself">
        <Lesson.Text>
          The graph below plots the <strong>running average</strong> of your
          dice rolls against the number of rolls so far. The pink dashed line
          marks the expected value of <strong>3.5</strong>. Roll a few times and
          watch the curve thrash wildly. Then hit <strong>Roll ×100</strong> and
          watch it settle — converging toward 3.5 right before your eyes.
        </Lesson.Text>

        <DiceGraph />

        <Lesson.Callout variant="hint" className="mt-4">
          Try this: click <strong>Roll dice</strong> ten times slowly and notice
          how much the average jumps around. Then click{" "}
          <strong>Roll ×100</strong> and see how little it moves. That contrast{" "}
          <em>is</em> the Law of Large Numbers.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ══════════════════════════════════════════════════════
          ACT V — Real-world connections
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="Why casinos always win">
        <Lesson.Text>
          The casino does not need to predict the outcome of any single bet. It
          only needs the Law of Large Numbers to do its work. Every game is
          designed so that the expected value is slightly negative for the
          player — say, −$0.05 per dollar wagered on roulette. One player in one
          session might win big, but across millions of bets per night, the
          casino's average converges reliably to that −5 cent edge. The house
          does not gamble; it runs a statistics engine.
        </Lesson.Text>

        <Lesson.Text>
          The same principle underlies <strong>insurance</strong> (actuaries
          price policies using expected claims across millions of customers),{" "}
          <strong>polling</strong> (larger samples give more reliable averages),
          and <strong>quality control</strong> (measuring a large batch reveals
          the true defect rate of a production line).
        </Lesson.Text>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ══════════════════════════════════════════════════════
          ACT VI — Check your understanding
      ══════════════════════════════════════════════════════ */}
      <Lesson.Section title="Check your understanding">
        <Lesson.Field
          label="What is the expected value of a single roll of a fair six-sided die?"
          answer="3.5"
          placeholder="Enter a number…"
          hint="Add all faces (1 through 6) and divide by 6."
        />

        <Lesson.Choice
          label="You flip a fair coin and get heads 8 times in a row. What is the probability the next flip is heads?"
          answer="b"
          options={[
            {
              value: "a",
              label: "Less than 50% — tails is overdue",
              explanation:
                "This is the Gambler's Fallacy. Past outcomes don't affect future ones.",
            },
            {
              value: "b",
              label: "Exactly 50% — each flip is independent",
              explanation:
                "Correct. Coin flips are independent. The coin has no memory.",
            },
            {
              value: "c",
              label: "More than 50% — the coin is on a hot streak",
              explanation:
                "Also the Gambler's Fallacy, just in the opposite direction.",
            },
            {
              value: "d",
              label: "Impossible to know without more data",
              explanation:
                "We can know: a fair coin always has P(heads) = 0.5 on every flip.",
            },
          ]}
        />

        <Lesson.Choice
          label="As the number of dice rolls grows very large, the running average will…"
          answer="c"
          options={[
            {
              value: "a",
              label: "Become more and more random",
              explanation:
                "The opposite is true — more trials means less variation in the average.",
            },
            {
              value: "b",
              label: "Stay exactly where it started",
              explanation:
                "The starting average is based on very few rolls and is unreliable.",
            },
            {
              value: "c",
              label: "Converge toward 3.5",
              explanation:
                "Correct — this is exactly what the Law of Large Numbers guarantees.",
            },
            {
              value: "d",
              label:
                "Converge toward 3.0 because low numbers appear more often",
              explanation:
                "All six faces are equally likely. There is no bias toward low numbers.",
            },
          ]}
        />

        <Lesson.Field
          label="What do we call the mistaken belief that past random outcomes affect future ones?"
          answer="gambler's fallacy"
          placeholder="Enter the name…"
          hint="It's named after the person most likely to commit it."
        />

        <Lesson.Callout variant="note">
          Once you answer all questions correctly your progress bar reaches
          100%. You can always retry any question.
        </Lesson.Callout>
      </Lesson.Section>
    </Lesson>
  );
}
