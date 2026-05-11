/**
 * LessonTrigonometry.tsx
 *
 * درس: الجيب وجيب التمام — من الصفر إلى الاحتراف
 * Arabic RTL lesson on sine and cosine.
 *
 * الأدوات المطلوبة / Dependencies:
 *   npm install mafs
 *   shadcn/ui + tailwindcss (assumed)
 */

import { useState } from "react";
import {
  Mafs,
  Coordinates,
  Plot,
  Circle,
  Point,
  Line,
  Polygon,
  Text,
  Theme,
  useMovablePoint,
} from "mafs";
import "mafs/core.css";
import { Lesson } from "./Lesson";

// ─────────────────────────────────────────────────────────────────────────────
// Shared helpers
// ─────────────────────────────────────────────────────────────────────────────

const TAU = 2 * Math.PI;

/** Clamp a point to the unit circle */
function toUnitCircle([x, y]: [number, number]): [number, number] {
  const mag = Math.sqrt(x * x + y * y) || 1;
  return [x / mag, y / mag];
}

/** Format radians as a fraction of π for common angles */
function formatAngle(rad: number): string {
  const deg = Math.round((rad * 180) / Math.PI);
  const n = ((deg % 360) + 360) % 360;
  const map: Record<number, string> = {
    0: "0",
    30: "π/6",
    45: "π/4",
    60: "π/3",
    90: "π/2",
    120: "2π/3",
    135: "3π/4",
    150: "5π/6",
    180: "π",
    210: "7π/6",
    225: "5π/4",
    240: "4π/3",
    270: "3π/2",
    300: "5π/3",
    315: "7π/4",
    330: "11π/6",
    360: "2π",
  };
  return map[n] ?? `${n}°`;
}

/** Common angles for dot markers */
const COMMON_ANGLES = [
  0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330,
].map((d) => ({
  deg: d,
  rad: (d * Math.PI) / 180,
  cos: parseFloat(Math.cos((d * Math.PI) / 180).toFixed(4)),
  sin: parseFloat(Math.sin((d * Math.PI) / 180).toFixed(4)),
}));

// ─────────────────────────────────────────────────────────────────────────────
// INTERACTIVE 1 — Unit Circle Explorer
// ─────────────────────────────────────────────────────────────────────────────

function UnitCircleExplorer() {
  const handle = useMovablePoint([1, 0], { constrain: toUnitCircle });

  const cosθ = handle.x;
  const sinθ = handle.y;
  const θ = Math.atan2(sinθ, cosθ);
  const θDeg = ((θ * 180) / Math.PI + 360) % 360;
  const θLabel = formatAngle(θ);

  // Nearest common angle
  const nearest = COMMON_ANGLES.reduce((best, a) => {
    const diff = Math.min(Math.abs(a.deg - θDeg), 360 - Math.abs(a.deg - θDeg));
    const bestDiff = Math.min(
      Math.abs(best.deg - θDeg),
      360 - Math.abs(best.deg - θDeg),
    );
    return diff < bestDiff ? a : best;
  });
  const isNearCommon =
    Math.min(Math.abs(nearest.deg - θDeg), 360 - Math.abs(nearest.deg - θDeg)) <
    4;

  return (
    <div className="flex flex-col gap-4">
      {/* ── Graph — always LTR: coordinate axes must not flip ── */}
      <div
        className="w-full overflow-hidden rounded-xl border border-border"
        dir="ltr"
      >
        <Mafs
          viewBox={{ x: [-1.8, 1.8], y: [-1.8, 1.8] }}
          preserveAspectRatio="contain"
          pan={false}
          zoom={false}
          height={420}
        >
          <Coordinates.Cartesian
            xAxis={{
              lines: 1,
              labels: (v) => (v === 1 || v === -1 ? String(v) : ""),
            }}
            yAxis={{
              lines: 1,
              labels: (v) => (v === 1 || v === -1 ? String(v) : ""),
            }}
          />

          {/* Unit circle */}
          <Circle
            center={[0, 0]}
            radius={1}
            strokeStyle="dashed"
            fillOpacity={0.04}
          />

          {/* Common angle markers */}
          {COMMON_ANGLES.map((a) => (
            <Point
              key={a.deg}
              x={a.cos}
              y={a.sin}
              color="#666"
              opacity={0.35}
            />
          ))}

          {/* cos θ — blue horizontal leg on x-axis */}
          <Line.Segment
            point1={[0, 0]}
            point2={[cosθ, 0]}
            color={Theme.blue}
            opacity={0.9}
          />
          <Line.Segment
            point1={[cosθ, 0]}
            point2={[cosθ, sinθ]}
            color={Theme.blue}
            opacity={0.5}
            style="dashed"
          />

          {/* sin θ — pink vertical leg on y-axis */}
          <Line.Segment
            point1={[0, 0]}
            point2={[0, sinθ]}
            color={Theme.pink}
            opacity={0.9}
          />
          <Line.Segment
            point1={[0, sinθ]}
            point2={[cosθ, sinθ]}
            color={Theme.pink}
            opacity={0.5}
            style="dashed"
          />

          {/* Radius */}
          <Line.Segment
            point1={[0, 0]}
            point2={[cosθ, sinθ]}
            color={Theme.foreground}
            opacity={0.8}
          />

          {/* Labels */}
          <Text x={cosθ / 2} y={-0.14} size={13} color={Theme.blue}>
            cos θ
          </Text>
          <Text x={-0.28} y={sinθ / 2} size={13} color={Theme.pink}>
            sin θ
          </Text>
          <Text
            x={cosθ / 2 + 0.06}
            y={sinθ / 2 + 0.1}
            size={12}
            color={Theme.foreground}
          >
            1
          </Text>
          <Text x={0.2} y={0.12} size={13} color={Theme.yellow}>
            θ
          </Text>

          {/* Degree label near the point for common angles */}
          {isNearCommon && (
            <Text
              x={cosθ * 1.38}
              y={sinθ * 1.38}
              size={12}
              color={Theme.yellow}
            >
              {nearest.deg}°
            </Text>
          )}

          {/* Live point + draggable handle */}
          <Point x={cosθ} y={sinθ} color={Theme.yellow} />
          {handle.element}
        </Mafs>
      </div>

      {/* ── Live readout panel — RTL ── */}
      <div
        className="grid grid-cols-2 gap-2 font-sans text-sm sm:grid-cols-4"
        dir="rtl"
      >
        <div className="rounded-lg border border-border bg-muted/30 px-4 py-3 text-center">
          <p className="mb-1 text-xs text-muted-foreground">الزاوية θ</p>
          <p className="font-mono font-bold text-foreground" dir="ltr">
            {θLabel}
          </p>
          <p className="text-xs text-muted-foreground">{θDeg.toFixed(1)}°</p>
        </div>
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-center dark:border-blue-800 dark:bg-blue-950/30">
          <p className="mb-1 text-xs text-blue-700 dark:text-blue-300">cos θ</p>
          <p
            className="font-mono font-bold text-blue-800 dark:text-blue-200"
            dir="ltr"
          >
            {cosθ.toFixed(4)}
          </p>
          {isNearCommon && (
            <p className="text-xs text-blue-500" dir="ltr">
              ≈ {nearest.cos}
            </p>
          )}
        </div>
        <div className="rounded-lg border border-pink-200 bg-pink-50 px-4 py-3 text-center dark:border-pink-800 dark:bg-pink-950/30">
          <p className="mb-1 text-xs text-pink-700 dark:text-pink-300">sin θ</p>
          <p
            className="font-mono font-bold text-pink-800 dark:text-pink-200"
            dir="ltr"
          >
            {sinθ.toFixed(4)}
          </p>
          {isNearCommon && (
            <p className="text-xs text-pink-500" dir="ltr">
              ≈ {nearest.sin}
            </p>
          )}
        </div>
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-center dark:border-green-800 dark:bg-green-950/30">
          <p className="mb-1 text-xs text-green-700 dark:text-green-300">
            sin²θ + cos²θ
          </p>
          <p
            className="font-mono font-bold text-green-800 dark:text-green-300"
            dir="ltr"
          >
            {(sinθ ** 2 + cosθ ** 2).toFixed(6)}
          </p>
          <p className="text-xs text-green-600">= 1 دائمًا</p>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// INTERACTIVE 2 — Wave Graph (circle → wave)
// ─────────────────────────────────────────────────────────────────────────────

function WaveGraphs() {
  const handle = useMovablePoint([1, 0], { constrain: toUnitCircle });

  const cosθ = handle.x;
  const sinθ = handle.y;
  const θ = Math.atan2(sinθ, cosθ);
  const θNorm = ((θ % TAU) + TAU) % TAU;

  // x-axis label helper
  const xLabel = (v: number) => {
    const candidates: [number, string][] = [
      [0, "0"],
      [Math.PI / 2, "π/2"],
      [Math.PI, "π"],
      [(3 * Math.PI) / 2, "3π/2"],
      [TAU, "2π"],
    ];
    const hit = candidates.find(([val]) => Math.abs(val - v) < 0.05);
    return hit ? hit[1] : "";
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Wave chart — full width, LTR */}
      <div
        className="w-full overflow-hidden rounded-xl border border-border"
        dir="ltr"
      >
        <Mafs
          viewBox={{ x: [-0.3, TAU + 0.3], y: [-1.6, 1.6] }}
          preserveAspectRatio={false}
          pan={false}
          zoom={false}
          height={260}
        >
          <Coordinates.Cartesian
            xAxis={{ lines: Math.PI / 2, labels: xLabel }}
            yAxis={{
              lines: 1,
              labels: (v) => (Math.abs(v) === 1 || v === 0 ? String(v) : ""),
            }}
          />
          <Plot.OfX y={Math.cos} color={Theme.blue} opacity={0.7} />
          <Plot.OfX y={Math.sin} color={Theme.pink} opacity={0.7} />
          {/* Vertical marker at current θ */}
          <Line.Segment
            point1={[θNorm, -1.5]}
            point2={[θNorm, 1.5]}
            color={Theme.yellow}
            opacity={0.5}
            style="dashed"
          />
          <Point x={θNorm} y={cosθ} color={Theme.blue} />
          <Point x={θNorm} y={sinθ} color={Theme.pink} />
          <Text x={0.5} y={1.35} size={13} color={Theme.blue}>
            cos θ
          </Text>
          <Text x={0.5} y={1.1} size={13} color={Theme.pink}>
            sin θ
          </Text>
        </Mafs>
      </div>

      {/* Mini circle + legend row */}
      <div className="flex items-stretch gap-3">
        <div
          className="overflow-hidden rounded-xl border border-border"
          style={{ width: 180, flexShrink: 0 }}
          dir="ltr"
        >
          <Mafs
            viewBox={{ x: [-1.5, 1.5], y: [-1.5, 1.5] }}
            preserveAspectRatio="contain"
            pan={false}
            zoom={false}
            height={180}
          >
            <Coordinates.Cartesian
              xAxis={{ lines: 1, labels: () => "" }}
              yAxis={{ lines: 1, labels: () => "" }}
            />
            <Circle
              center={[0, 0]}
              radius={1}
              strokeStyle="dashed"
              fillOpacity={0.04}
            />
            <Line.Segment
              point1={[0, 0]}
              point2={[cosθ, sinθ]}
              color={Theme.yellow}
            />
            <Line.Segment
              point1={[cosθ, 0]}
              point2={[cosθ, sinθ]}
              color={Theme.blue}
              opacity={0.7}
              style="dashed"
            />
            <Line.Segment
              point1={[0, sinθ]}
              point2={[cosθ, sinθ]}
              color={Theme.pink}
              opacity={0.7}
              style="dashed"
            />
            <Point x={cosθ} y={sinθ} color={Theme.yellow} />
            {handle.element}
          </Mafs>
        </div>
        <div
          className="flex flex-col justify-center gap-2 font-sans text-sm"
          dir="rtl"
        >
          <p className="text-xs text-muted-foreground">
            أدر النقطة الصفراء لترى النقاط تتتبع الموجات
          </p>
          <div className="flex items-center gap-2">
            <span
              className="inline-block h-2.5 w-5 rounded"
              style={{ background: "#3b82f6" }}
            />
            <span className="font-mono text-foreground" dir="ltr">
              cos θ = {cosθ.toFixed(3)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="inline-block h-2.5 w-5 rounded"
              style={{ background: "#ec4899" }}
            />
            <span className="font-mono text-foreground" dir="ltr">
              sin θ = {sinθ.toFixed(3)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// INTERACTIVE 3 — Symmetry Explorer
// ─────────────────────────────────────────────────────────────────────────────

type SymMode = "pythagorean" | "negative" | "supplement" | "cofunction";

const SYM_MODES: { key: SymMode; label: string }[] = [
  { key: "pythagorean", label: "sin²+cos²=1" },
  { key: "negative", label: "cos(−θ) / sin(−θ)" },
  { key: "supplement", label: "sin(π−θ) / cos(π−θ)" },
  { key: "cofunction", label: "sin(π/2−θ) / cos(π/2−θ)" },
];

const SYM_INFO: Record<SymMode, { titleAr: string; formula: string }> = {
  pythagorean: {
    titleAr: "متطابقة فيثاغورس — النقطة دائمًا على دائرة الوحدة",
    formula: "sin²θ + cos²θ = 1",
  },
  negative: {
    titleAr: "الزاوية السالبة — انعكاس حول المحور الأفقي",
    formula: "cos(−θ) = cos θ     sin(−θ) = −sin θ",
  },
  supplement: {
    titleAr: "الزاوية المكمّلة لـ π — انعكاس حول المحور الرأسي",
    formula: "sin(π−θ) = sin θ     cos(π−θ) = −cos θ",
  },
  cofunction: {
    titleAr: "الزاوية التكميلية — انعكاس حول خط y = x",
    formula: "sin(π/2−θ) = cos θ     cos(π/2−θ) = sin θ",
  },
};

function SymmetryExplorer() {
  const [mode, setMode] = useState<SymMode>("pythagorean");

  const handle = useMovablePoint(
    [Math.cos(Math.PI / 4), Math.sin(Math.PI / 4)],
    { constrain: toUnitCircle },
  );

  const cosθ = handle.x;
  const sinθ = handle.y;

  // Reflected point per mode
  const refPoint: Record<SymMode, [number, number]> = {
    pythagorean: [cosθ, sinθ], // same point — highlight the right triangle
    negative: [cosθ, -sinθ],
    supplement: [-cosθ, sinθ],
    cofunction: [sinθ, cosθ],
  };
  const [rx, ry] = refPoint[mode];

  const info = SYM_INFO[mode];

  return (
    <div className="flex flex-col gap-4">
      {/* Mode buttons — RTL order */}
      <div className="flex flex-wrap gap-2" dir="rtl">
        {SYM_MODES.map((m) => (
          <button
            key={m.key}
            onClick={() => setMode(m.key)}
            className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors ${
              mode === m.key
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-muted/40 text-foreground hover:bg-muted"
            }`}
            dir="ltr"
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Identity card */}
      <div
        className="rounded-lg border border-violet-300 bg-violet-50 px-4 py-3 dark:border-violet-700 dark:bg-violet-950/40"
        dir="rtl"
      >
        <p className="mb-1 text-sm font-semibold text-violet-900 dark:text-violet-200">
          {info.titleAr}
        </p>
        <p
          className="font-mono text-sm text-violet-800 dark:text-violet-300"
          dir="ltr"
        >
          {info.formula}
        </p>
      </div>

      {/* Graph */}
      <div
        className="w-full overflow-hidden rounded-xl border border-border"
        dir="ltr"
      >
        <Mafs
          viewBox={{ x: [-1.6, 1.6], y: [-1.6, 1.6] }}
          preserveAspectRatio="contain"
          pan={false}
          zoom={false}
          height={380}
        >
          <Coordinates.Cartesian
            xAxis={{
              lines: 1,
              labels: (v) => (v === 1 || v === -1 ? String(v) : ""),
            }}
            yAxis={{
              lines: 1,
              labels: (v) => (v === 1 || v === -1 ? String(v) : ""),
            }}
          />

          {/* Unit circle */}
          <Circle
            center={[0, 0]}
            radius={1}
            strokeStyle="dashed"
            fillOpacity={0.03}
          />

          {/* Mirror axis */}
          {mode === "negative" && (
            <Line.Segment
              point1={[-1.5, 0]}
              point2={[1.5, 0]}
              color="#aaa"
              opacity={0.4}
              style="dashed"
            />
          )}
          {mode === "supplement" && (
            <Line.Segment
              point1={[0, -1.5]}
              point2={[0, 1.5]}
              color="#aaa"
              opacity={0.4}
              style="dashed"
            />
          )}
          {mode === "cofunction" && (
            <Line.Segment
              point1={[-1.4, -1.4]}
              point2={[1.4, 1.4]}
              color="#aaa"
              opacity={0.4}
              style="dashed"
            />
          )}

          {/* Pythagorean: right-angle filled box */}
          {mode === "pythagorean" && (
            <Polygon
              points={[
                [cosθ, 0],
                [cosθ, sinθ],
                [0, sinθ],
                [0, 0],
              ]}
              color={Theme.indigo}
              fillOpacity={0.1}
            />
          )}

          {/* Original radius — yellow */}
          <Line.Segment
            point1={[0, 0]}
            point2={[cosθ, sinθ]}
            color={Theme.yellow}
            opacity={0.9}
          />
          <Point x={cosθ} y={sinθ} color={Theme.yellow} />
          <Text x={cosθ * 1.3} y={sinθ * 1.3} size={12} color={Theme.yellow}>
            θ
          </Text>

          {/* Reflected radius — pink (skip in pythagorean) */}
          {mode !== "pythagorean" && (
            <>
              <Line.Segment
                point1={[0, 0]}
                point2={[rx, ry]}
                color={Theme.pink}
                opacity={0.85}
              />
              <Point x={rx} y={ry} color={Theme.pink} />
            </>
          )}

          {/* Pythagorean leg labels */}
          {mode === "pythagorean" && (
            <>
              <Line.Segment
                point1={[0, 0]}
                point2={[cosθ, 0]}
                color={Theme.blue}
                opacity={0.85}
              />
              <Line.Segment
                point1={[0, 0]}
                point2={[0, sinθ]}
                color={Theme.pink}
                opacity={0.85}
              />
              <Text x={cosθ / 2} y={-0.14} size={13} color={Theme.blue}>
                cos θ
              </Text>
              <Text x={-0.3} y={sinθ / 2} size={13} color={Theme.pink}>
                sin θ
              </Text>
              <Text
                x={cosθ / 2 + 0.07}
                y={sinθ / 2 + 0.1}
                size={12}
                color={Theme.foreground}
              >
                1
              </Text>
            </>
          )}

          {handle.element}
        </Mafs>
      </div>

      {/* Live value row */}
      <div className="grid grid-cols-2 gap-2 font-sans text-sm" dir="rtl">
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-center dark:border-amber-800 dark:bg-amber-950/30">
          <p className="text-xs text-amber-700 dark:text-amber-300">
            النقطة الأصلية θ
          </p>
          <p className="font-mono text-xs" dir="ltr">
            ({cosθ.toFixed(3)}, {sinθ.toFixed(3)})
          </p>
        </div>
        <div
          className={`rounded-lg border px-4 py-2 text-center ${
            mode === "pythagorean"
              ? "border-green-300 bg-green-50 dark:border-green-700 dark:bg-green-950/30"
              : "border-pink-200 bg-pink-50 dark:border-pink-800 dark:bg-pink-950/30"
          }`}
        >
          <p className="text-xs text-muted-foreground">
            {mode === "pythagorean" ? "sin²θ + cos²θ" : "النقطة المنعكسة"}
          </p>
          {mode === "pythagorean" ? (
            <p
              className="font-mono font-bold text-green-800 dark:text-green-300"
              dir="ltr"
            >
              {(sinθ ** 2 + cosθ ** 2).toFixed(6)} = 1
            </p>
          ) : (
            <p className="font-mono text-xs" dir="ltr">
              ({rx.toFixed(3)}, {ry.toFixed(3)})
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Lesson
// ─────────────────────────────────────────────────────────────────────────────

export default function LessonTrigonometry() {
  return (
    <Lesson dir="rtl">
      <Lesson.Header
        subject="الرياضيات · مثلثات الوحدة"
        title="الجيب وجيب التمام"
        subtitle="من أين تأتيان؟ لماذا هما دوريّتان؟ وما أسرارهما الهندسية؟"
        estimatedMinutes={25}
      />

      <Lesson.Progress label="تقدّمك في الدرس" />

      {/* ════════════════════════════════════════════
          الجزء الأول — ما هو الجيب وجيب التمام؟
      ════════════════════════════════════════════ */}

      <Lesson.Section title="قصة: الظل والنجوم">
        <Lesson.Text>
          منذ آلاف السنين، كان علماء الفلك البابليون والإغريق يراقبون السماء
          ليلاً. كانوا يريدون قياس المسافات بين النجوم، وتحديد مواقع السفن في
          عرض البحر، وبناء معابد محكمة الزوايا. لاحظوا شيئًا بديهيًا:{" "}
          <strong>كلما كانت الزاوية أكبر، كان الظل أطول</strong>. لكنهم احتاجوا
          إلى علاقة رياضية دقيقة تربط الزاوية بالأضلاع.
        </Lesson.Text>
        <Lesson.Text>
          الحل جاء من فكرة عبقرية: بدلاً من دراسة مثلثات مختلفة الأحجام، لماذا
          لا نثبّت طول الوتر على قيمة واحدة دائمًا — <code>r = 1</code> — ونرى
          ما يحدث؟ هكذا وُلدت <strong>دائرة الوحدة</strong>، وهي المفتاح الوحيد
          لفهم الجيب وجيب التمام.
        </Lesson.Text>
        <Lesson.Callout variant="note" title="الفكرة الجوهرية">
          الجيب وجيب التمام ليسا سوى{" "}
          <strong>إحداثيي نقطة على دائرة نصف قطرها 1</strong>. جيب التمام هو
          الإحداثي الأفقي <code>x</code>، والجيب هو الإحداثي الرأسي{" "}
          <code>y</code>. هذا كل شيء.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      <Lesson.Section title="دائرة الوحدة — التعريف">
        <Lesson.Text>
          دائرة الوحدة هي دائرة مركزها نقطة الأصل <code>(0, 0)</code> ونصف قطرها{" "}
          <code>r = 1</code>. معادلتها:
        </Lesson.Text>
        <Lesson.Callout variant="definition" title="معادلة دائرة الوحدة">
          <code dir="ltr">x² + y² = 1</code>
          <br />
          <br />
          كل نقطة <code>(x, y)</code> تقع على هذه الدائرة تحقق هذه المعادلة بلا
          استثناء.
        </Lesson.Callout>
        <Lesson.Text>
          نرسم نصف قطر من المركز إلى نقطة على الدائرة. الزاوية بين هذا النصف
          وبين الاتجاه الموجب لمحور <code>x</code> نسمّيها <code>θ</code>{" "}
          (ثيتا). إذن بالتعريف المباشر:
        </Lesson.Text>
        <Lesson.Callout variant="definition" title="تعريف الجيب وجيب التمام">
          لنقطة <code>(x, y)</code> على دائرة الوحدة عند زاوية <code>θ</code>:
          <br />
          <br />
          <code dir="ltr">cos θ = x</code>
          &nbsp;&nbsp; — الإحداثي الأفقي (الإسقاط على محور x)
          <br />
          <code dir="ltr">sin θ = y</code>
          &nbsp;&nbsp; — الإحداثي الرأسي (الإسقاط على محور y)
          <br />
          <br />
          بمعنى آخر: <code dir="ltr">(cos θ, sin θ)</code> هي إحداثيا النقطة على
          دائرة الوحدة عند الزاوية <code>θ</code>.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      <Lesson.Section title="الزوايا الشائعة وقيمها الدقيقة">
        <Lesson.Text>
          بعض الزوايا لها قيم جيب وجيب تمام يمكن حسابها بدقة تامة دون مقاربة.
          هذه الزوايا تظهر في كل مكان وتستحق الفهم العميق:
        </Lesson.Text>
        <Lesson.Steps
          steps={[
            {
              title: "θ = 0 (أي 0°)",
              content: (
                <span dir="ltr">
                  cos 0 = 1 ، sin 0 = 0 — النقطة: (1, 0) — أقصى اليمين
                </span>
              ),
            },
            {
              title: "θ = π/6 (أي 30°)",
              content: (
                <span dir="ltr">
                  cos(π/6) = √3/2 ≈ 0.866 ، sin(π/6) = 1/2 = 0.5
                </span>
              ),
            },
            {
              title: "θ = π/4 (أي 45°)",
              content: (
                <span dir="ltr">
                  cos(π/4) = sin(π/4) = √2/2 ≈ 0.707 — تناظر تام
                </span>
              ),
            },
            {
              title: "θ = π/3 (أي 60°)",
              content: (
                <span dir="ltr">
                  cos(π/3) = 1/2 = 0.5 ، sin(π/3) = √3/2 ≈ 0.866
                </span>
              ),
            },
            {
              title: "θ = π/2 (أي 90°)",
              content: (
                <span dir="ltr">
                  cos(π/2) = 0 ، sin(π/2) = 1 — النقطة: (0, 1) — القمة العلوية
                </span>
              ),
            },
            {
              title: "θ = π (أي 180°)",
              content: (
                <span dir="ltr">
                  cos π = −1 ، sin π = 0 — النقطة: (−1, 0) — أقصى اليسار
                </span>
              ),
            },
          ]}
        />
        <Lesson.Callout
          variant="hint"
          title="خدعة الحفظ — جيب الزوايا من 0° إلى 90°"
        >
          اكتب القيم كجذور: <code dir="ltr">√0/2, √1/2, √2/2, √3/2, √4/2</code>،
          أي:
          <code dir="ltr"> 0, ½, √2/2, √3/2, 1</code>. قيم جيب التمام هي نفسها
          لكن بالترتيب المعكوس. لاحظ أن زاوية 30° وزاوية 60° قيمهما مقلوبتان —
          وهذا ليس صدفة بل نتيجة التناظر الهندسي.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      <Lesson.Section title="تفاعل: دوّر نصف القطر بيدك">
        <Lesson.Text>
          اسحب النقطة الصفراء حول دائرة الوحدة. <strong>الخط الأزرق</strong> هو
          إسقاط النقطة على المحور الأفقي — وطوله هو <code>cos θ</code>.{" "}
          <strong>الخط الوردي</strong> هو إسقاطها على المحور الرأسي — وطوله هو{" "}
          <code>sin θ</code>. توقف عند الزوايا الشائعة (30°، 45°، 60°، 90°…)
          لترى قيمها في الأسفل.
        </Lesson.Text>

        <UnitCircleExplorer />

        <Lesson.Callout variant="hint">
          أدر النقطة دورة كاملة (0° ← 360°). لاحظ: في الربع الثاني (90° → 180°)
          يصبح <code>cos θ</code> سالبًا لأن النقطة انتقلت إلى يسار المحور
          الرأسي. في الربع الثالث (180° → 270°) يصبح
          <code> sin θ </code> سالبًا أيضًا. وفي الربع الرابع يعود{" "}
          <code>cos θ</code>
          موجبًا بينما يبقى <code>sin θ</code> سالبًا. هذه هي إشارات الأرباع
          الأربعة مباشرةً من الهندسة.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      <Lesson.Section title="لماذا الجيب وجيب التمام دوريّان؟">
        <Lesson.Text>
          عندما يكمل نصف القطر دورة كاملة — أي عندما تزيد <code>θ</code> بمقدار
          <code> 2π</code> — نعود إلى نفس النقطة على الدائرة تمامًا، فتعود
          الإحداثيات إلى نفس قيمها:
        </Lesson.Text>
        <Lesson.Callout
          variant="definition"
          title="الدورية — نتيجة من الهندسة لا من القواعد"
        >
          <code dir="ltr">cos(θ + 2π) = cos θ</code>
          <br />
          <code dir="ltr">sin(θ + 2π) = sin θ</code>
          <br />
          <br />
          الدورة الأساسية هي <code dir="ltr">2π</code> رادیان (أي 360°). الدورية
          ليست خاصية مضافة — إنها نتيجة مباشرة لأن الزاوية تحدد
          <strong> موضعًا على دائرة</strong>، والدوائر لا بداية لها ولا نهاية.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      <Lesson.Section title="تفاعل: من الدائرة إلى الموجة">
        <Lesson.Text>
          الجيب وجيب التمام ليسا "موجتين" بتعريفهما — الموجة هي مجرد{" "}
          <em>أثر الحركة الدائرية</em> حين نرسم قيم الإحداثيات بدلالة الزاوية.
          أدر النقطة الصفراء على الدائرة الصغيرة لترى النقاط الزرقاء والوردية
          تتتبع الموجتين بدقة تامة.
        </Lesson.Text>

        <WaveGraphs />

        <Lesson.Callout variant="note">
          لاحظ أن موجة <code>sin θ</code> هي نفس موجة <code>cos θ</code> لكنها
          مُزاحة بمقدار <code dir="ltr">π/2</code> (ربع دورة) إلى اليمين. سبب
          ذلك هندسي بحت سنفهمه في الجزء التالي: الزاويتان تكميليتان.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ── أسئلة الجزء الأول ── */}
      <Lesson.Section title="تحقّق من فهمك — الجزء الأول">
        <Lesson.Choice
          label="على دائرة الوحدة، ماذا يمثّل cos θ بالضبط؟"
          answer="b"
          options={[
            {
              value: "a",
              label: "الإحداثي الرأسي y للنقطة",
              explanation: "الإحداثي الرأسي هو sin θ، ليس cos θ.",
            },
            {
              value: "b",
              label: "الإحداثي الأفقي x للنقطة",
              explanation:
                "صحيح. cos θ = x، وهو إسقاط النقطة على المحور الأفقي.",
            },
            {
              value: "c",
              label: "طول نصف القطر",
              explanation:
                "نصف القطر دائمًا 1 في دائرة الوحدة — وهو الوتر، ليس cos θ.",
            },
            {
              value: "d",
              label: "الزاوية θ نفسها",
              explanation: "cos θ هو قيمة عددية للإحداثي، ليس الزاوية ذاتها.",
            },
          ]}
        />

        <Lesson.Field
          label="ما قيمة cos(π/2)؟"
          answer="0"
          placeholder="أدخل رقمًا…"
          hint="عند θ = π/2، النقطة على دائرة الوحدة هي (0, 1). ما هو الإحداثي x؟"
        />

        <Lesson.Choice
          label="لماذا الجيب وجيب التمام دوريّان بفترة 2π؟"
          answer="c"
          options={[
            {
              value: "a",
              label: "لأن مجموع مربعيهما يساوي 1",
              explanation:
                "هذه متطابقة فيثاغورس — صحيحة لكنها لا تفسّر الدورية.",
            },
            {
              value: "b",
              label: "لأن قيمهما محصورة دائمًا بين −1 و 1",
              explanation:
                "صحيح كحقيقة، لكنه لا يفسّر سبب التكرار بعد 2π تحديدًا.",
            },
            {
              value: "c",
              label: "لأن الزيادة بمقدار 2π تُعيدنا إلى نفس النقطة على الدائرة",
              explanation: "صحيح تمامًا. الدورية نتيجة مباشرة للشكل الدائري.",
            },
            {
              value: "d",
              label: "لأن الزاوية θ محصورة بين 0 و 2π بتعريفها",
              explanation:
                "يمكن أن تكون θ أكبر من 2π أو سالبة. الدورية تأتي من الهندسة لا من نطاق التعريف.",
            },
          ]}
        />

        <Lesson.Field
          label="ما قيمة sin(π)؟"
          answer="0"
          placeholder="أدخل رقمًا…"
          hint="عند θ = π، النقطة على دائرة الوحدة هي (−1, 0). ما هو الإحداثي y؟"
        />
      </Lesson.Section>

      <Lesson.Divider />

      {/* ════════════════════════════════════════════
          الجزء الثاني — المتطابقات من التناظر
      ════════════════════════════════════════════ */}

      <Lesson.Section title="الجزء الثاني: أسرار التناظر">
        <Lesson.Text>
          الآن بعد أن عرفتَ أن الجيب وجيب التمام هما إحداثيا نقطة على الدائرة،
          يمكنك <em>اشتقاق</em> كل المتطابقات المثلثية الأساسية بمجرد النظر إلى
          تناظر الدائرة — دون حفظ أي شيء. كل متطابقة هي ملاحظة هندسية.
        </Lesson.Text>
        <Lesson.Callout variant="note">
          في هذا الجزء، كل متطابقة لها تبرير هندسي مرئي في التفاعل أدناه. لا حفظ
          — فقط فهم.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      <Lesson.Section title="1 — متطابقة فيثاغورس: sin²θ + cos²θ = 1">
        <Lesson.Text>
          هذه المتطابقة مدمجة في تعريف دائرة الوحدة نفسها. كل نقطة على الدائرة
          تحقق <code dir="ltr">x² + y² = 1</code>. بما أن{" "}
          <code dir="ltr">x = cos θ</code> و <code dir="ltr">y = sin θ</code>،
          إذن مباشرة:
        </Lesson.Text>
        <Lesson.Callout variant="definition" title="متطابقة فيثاغورس">
          <code dir="ltr">sin²θ + cos²θ = 1</code>
          <br />
          <br />
          الدليل الهندسي: النقطة <code>(cos θ, sin θ)</code> دائمًا على دائرة
          الوحدة، ومعادلة الدائرة تعني مباشرة أن مجموع مربعي الإحداثيين يساوي 1.
          هذه ليست صيغة تُحفظ — هي معادلة الدائرة مكتوبة بالرموز المثلثية.
        </Lesson.Callout>
        <Lesson.Text>ومن هذه المتطابقة وحدها تنبثق أخريان بالقسمة:</Lesson.Text>
        <Lesson.Steps
          steps={[
            {
              title: "قسمة الطرفين على cos²θ",
              content: <span dir="ltr">tan²θ + 1 = sec²θ</span>,
            },
            {
              title: "قسمة الطرفين على sin²θ",
              content: <span dir="ltr">1 + cot²θ = csc²θ</span>,
            },
          ]}
        />
      </Lesson.Section>

      <Lesson.Divider />

      <Lesson.Section title="2 — الزاوية السالبة: تناظر حول المحور الأفقي">
        <Lesson.Text>
          الزاوية <code dir="ltr">−θ</code> تعني الدوران في الاتجاه المعاكس (في
          اتجاه عقارب الساعة). هندسيًا هذا انعكاس النقطة حول المحور الأفقي:
          الإحداثي <code>x</code> يبقى، والإحداثي <code>y</code> يُعكس:
        </Lesson.Text>
        <Lesson.Callout variant="definition" title="متطابقات الزاوية السالبة">
          <code dir="ltr">cos(−θ) = cos θ</code>
          &nbsp;&nbsp; — جيب التمام <strong>دالة زوجية</strong> (تناظر حول
          المحور الرأسي للرسم)
          <br />
          <code dir="ltr">sin(−θ) = −sin θ</code>
          &nbsp;&nbsp; — الجيب <strong>دالة فردية</strong> (تناظر حول نقطة
          الأصل)
        </Lesson.Callout>
        <Lesson.Text>
          الدالة الزوجية: رسمها البياني متماثل حول المحور الرأسي (<code>y</code>
          -axis). الدالة الفردية: رسمها متماثل حول نقطة الأصل. يمكنك التحقق
          بالنظر إلى موجتي الجيب وجيب التمام — موجة الجيب تُقلب عند الانعكاس،
          وموجة جيب التمام تبقى كما هي.
        </Lesson.Text>
      </Lesson.Section>

      <Lesson.Divider />

      <Lesson.Section title="3 — الزاوية المكمّلة لـ π: تناظر حول المحور الرأسي">
        <Lesson.Text>
          الزاوية <code dir="ltr">π − θ</code> هي انعكاس الزاوية <code>θ</code>{" "}
          حول المحور الرأسي: الإحداثي <code>y</code> يبقى، والإحداثي{" "}
          <code>x</code> يُعكس:
        </Lesson.Text>
        <Lesson.Callout variant="definition" title="متطابقات π − θ">
          <code dir="ltr">sin(π − θ) = sin θ</code>
          <br />
          <code dir="ltr">cos(π − θ) = −cos θ</code>
        </Lesson.Callout>
        <Lesson.Text>
          هذا يفسّر مثلاً لماذا{" "}
          <code dir="ltr">sin(150°) = sin(30°) = 0.5</code>. الزاويتان 30° و
          150° منعكستان حول المحور الرأسي، فإحداثيهما <code>y</code> متساوٍ — أي
          جيبهما متساوٍ.
        </Lesson.Text>
      </Lesson.Section>

      <Lesson.Divider />

      <Lesson.Section title="4 — الزاوية التكميلية: من أين جاء اسم 'جيب التمام'؟">
        <Lesson.Text>
          الزاوية التكميلية لـ <code>θ</code> هي <code dir="ltr">π/2 − θ</code>.
          هندسيًا، هاتان الزاويتان منعكستان حول خط الميل 45° (أي{" "}
          <code dir="ltr">y = x</code>)، فتتبادل إحداثياتهما:
        </Lesson.Text>
        <Lesson.Callout variant="definition" title="متطابقات الزاوية التكميلية">
          <code dir="ltr">sin(π/2 − θ) = cos θ</code>
          <br />
          <code dir="ltr">cos(π/2 − θ) = sin θ</code>
        </Lesson.Callout>
        <Lesson.Text>
          هذا هو أصل كلمة "جيب <em>التمام</em>": هي جيب{" "}
          <strong>تمام الزاوية</strong>، أي جيب الزاوية المكمّلة لها. لذا{" "}
          <code dir="ltr">cos 30° = sin 60°</code> لأن 30° و 60° زاويتان
          متكاملتان مجموعهما 90°، وانعكاسهما حول خط 45° يُبادل الإحداثيين.
        </Lesson.Text>
      </Lesson.Section>

      <Lesson.Divider />

      <Lesson.Section title="5 — إشارات الدوال في الأرباع الأربعة">
        <Lesson.Text>
          الدائرة مقسّمة إلى أربعة أرباع. في كل ربع تختلف إشارات
          <code> sin θ</code> و <code>cos θ</code> بحسب موضع النقطة:
        </Lesson.Text>
        <Lesson.Steps
          steps={[
            {
              title: "الربع الأول: 0 < θ < π/2",
              content: (
                <span dir="ltr">
                  x &gt; 0 و y &gt; 0 ← cos θ &gt; 0 ، sin θ &gt; 0
                </span>
              ),
            },
            {
              title: "الربع الثاني: π/2 < θ < π",
              content: (
                <span dir="ltr">
                  x &lt; 0 و y &gt; 0 ← cos θ &lt; 0 ، sin θ &gt; 0
                </span>
              ),
            },
            {
              title: "الربع الثالث: π < θ < 3π/2",
              content: (
                <span dir="ltr">
                  x &lt; 0 و y &lt; 0 ← cos θ &lt; 0 ، sin θ &lt; 0
                </span>
              ),
            },
            {
              title: "الربع الرابع: 3π/2 < θ < 2π",
              content: (
                <span dir="ltr">
                  x &gt; 0 و y &lt; 0 ← cos θ &gt; 0 ، sin θ &lt; 0
                </span>
              ),
            },
          ]}
        />
        <Lesson.Callout variant="hint" title="قاعدة CAST — للتذكّر السريع">
          ابدأ من الربع الرابع وتحرّك عكس عقارب الساعة:
          <code dir="ltr"> C (cos+) → A (all+) → S (sin+) → T (tan+)</code>
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      <Lesson.Section title="تفاعل: شاهد التناظر بعينيك">
        <Lesson.Text>
          اختر متطابقة من الأزرار، ثم اسحب النقطة الصفراء. ستظهر النقطة الوردية
          هي الانعكاس المقابل لها على الدائرة. لاحظ كيف تنتج المتطابقات تلقائيًا
          من تناظر الدائرة — دون أي جبر.
        </Lesson.Text>

        <SymmetryExplorer />

        <Lesson.Callout variant="hint">
          ابدأ بـ <code dir="ltr">sin²+cos²=1</code> وحرّك النقطة. ستلاحظ أن
          المربع الأرجواني الصغير داخل الدائرة يتشكّل دائمًا، وأن الوتر (النصف
          القطر) يظل 1 مهما تغيرت الزاوية. ثم انتقل إلى{" "}
          <code dir="ltr">cos(−θ)</code> وشاهد انعكاس النقطة حول المحور الأفقي —{" "}
          <code>x</code> يبقى، <code>y</code> يُعكس.
        </Lesson.Callout>
      </Lesson.Section>

      <Lesson.Divider />

      <Lesson.Section title="6 — ملخّص المتطابقات الأساسية">
        <Lesson.Callout
          variant="definition"
          title="كل المتطابقات — كلها من الهندسة"
        >
          <span dir="ltr" style={{ display: "block", lineHeight: 2 }}>
            sin²θ + cos²θ = 1 (فيثاغورس — معادلة الدائرة)
            <br />
            cos(−θ) = cos θ (دالة زوجية — انعكاس حول x-axis)
            <br />
            sin(−θ) = −sin θ (دالة فردية — انعكاس حول x-axis)
            <br />
            sin(π − θ) = sin θ (انعكاس حول y-axis)
            <br />
            cos(π − θ) = −cos θ (انعكاس حول y-axis)
            <br />
            sin(π/2 − θ) = cos θ (الزاوية التكميلية — y=x)
            <br />
            cos(π/2 − θ) = sin θ (الزاوية التكميلية — y=x)
            <br />
            sin(θ + 2π) = sin θ (الدورية — دورة كاملة)
            <br />
            cos(θ + 2π) = cos θ (الدورية — دورة كاملة)
          </span>
        </Lesson.Callout>
        <Lesson.Text>
          لاحظ أنك لم تحتج إلى حفظ أي من هذه. كل واحدة منها تبرير هندسي بسيط على
          دائرة الوحدة. إذا نسيتَ أيًا منها، ارسم الدائرة وتذكّر ماذا تعني
          الإحداثيات — ستجدها من نفسك.
        </Lesson.Text>
      </Lesson.Section>

      <Lesson.Divider />

      {/* ── أسئلة الجزء الثاني ── */}
      <Lesson.Section title="تحقّق من فهمك — الجزء الثاني">
        <Lesson.Choice
          label="لماذا cos(−θ) = cos θ؟"
          answer="b"
          options={[
            {
              value: "a",
              label: "لأن جيب التمام دالة دورية",
              explanation:
                "الدورية تعني cos(θ + 2π) = cos θ — هذا مختلف تمامًا عن الزاوية السالبة.",
            },
            {
              value: "b",
              label:
                "لأن الزاوية −θ تعكس النقطة حول المحور الأفقي، والإحداثي x لا يتغير",
              explanation:
                "صحيح. الانعكاس حول x-axis يبقي الإحداثي x ثابتًا، وcos θ = x.",
            },
            {
              value: "c",
              label: "لأن sin²θ + cos²θ = 1 دائمًا",
              explanation:
                "متطابقة فيثاغورس صحيحة لكنها لا تفسّر هذه المتطابقة تحديدًا.",
            },
            {
              value: "d",
              label: "لأن جيب التمام موجب دائمًا",
              explanation: "خطأ — cos θ سالب في الربعين الثاني والثالث.",
            },
          ]}
        />

        <Lesson.Field
          label="ما قيمة sin(5π/6)؟ (تلميح: 5π/6 = π − π/6)"
          answer="0.5"
          placeholder="أدخل رقمًا…"
          hint="استخدم sin(π − θ) = sin θ. ما قيمة sin(π/6)؟"
        />

        <Lesson.Choice
          label="في أي ربع يكون cos θ سالبًا و sin θ موجبًا في الوقت ذاته؟"
          answer="b"
          options={[
            {
              value: "a",
              label: "الربع الأول",
              explanation: "في الربع الأول: x > 0 و y > 0، إذن كلاهما موجب.",
            },
            {
              value: "b",
              label: "الربع الثاني",
              explanation:
                "صحيح. في الربع الثاني: x < 0 (cos سالب) و y > 0 (sin موجب).",
            },
            {
              value: "c",
              label: "الربع الثالث",
              explanation: "في الربع الثالث كلاهما سالب.",
            },
            {
              value: "d",
              label: "الربع الرابع",
              explanation:
                "في الربع الرابع: cos موجب و sin سالب — عكس ما يُطلب.",
            },
          ]}
        />

        <Lesson.Field
          label="باستخدام متطابقة الزاوية التكميلية، ما قيمة cos(π/2 − π/3)؟"
          answer="0.5"
          placeholder="أدخل رقمًا…"
          hint="cos(π/2 − θ) = sin θ. ما قيمة sin(π/3)؟"
        />

        <Lesson.Choice
          label="ما الذي يمكن استنتاجه مباشرة من معادلة دائرة الوحدة x² + y² = 1؟"
          answer="a"
          options={[
            {
              value: "a",
              label: "sin²θ + cos²θ = 1 — لأن x = cos θ و y = sin θ",
              explanation:
                "صحيح. متطابقة فيثاغورس هي معادلة الدائرة مكتوبة بالرموز المثلثية.",
            },
            {
              value: "b",
              label: "sin θ = cos θ لكل θ",
              explanation: "هذا صحيح فقط عند θ = π/4، ليس دائمًا.",
            },
            {
              value: "c",
              label: "قيم الجيب وجيب التمام دائمًا موجبة",
              explanation: "كلاهما يأخذ قيمًا سالبة في بعض الأرباع.",
            },
            {
              value: "d",
              label: "sin θ + cos θ = 1 دائمًا",
              explanation:
                "خطأ. المتطابقة الصحيحة هي مجموع المربعات = 1، ليس مجموع القيم.",
            },
          ]}
        />

        <Lesson.Choice
          label="لماذا تسمّى cos θ بـ 'جيب التمام'؟"
          answer="c"
          options={[
            {
              value: "a",
              label: "لأنها تُكمّل قيمة الجيب لتصل إلى 1",
              explanation: "المجموع المربعي يصل إلى 1، ليس المجموع المباشر.",
            },
            {
              value: "b",
              label: "لأنها دائمًا موجبة وتُكمّل الدائرة",
              explanation: "cos θ يمكن أن يكون سالبًا. الاسم له أصل هندسي آخر.",
            },
            {
              value: "c",
              label: "لأن cos θ = sin(π/2 − θ)، أي جيب الزاوية المكمّلة لـ θ",
              explanation:
                "صحيح. 'جيب التمام' = جيب تمام الزاوية = جيب الزاوية المكمّلة لها.",
            },
            {
              value: "d",
              label: "لأنها الدالة المعاكسة للجيب في التحليل الرياضي",
              explanation:
                "الاسم أصله هندسي من العلاقة بين الزاويتين المتكاملتين، ليس من الدراسة التحليلية.",
            },
          ]}
        />

        <Lesson.Callout variant="note">
          بمجرد إجابة كل الأسئلة صحيحة، يصل شريط تقدّمك إلى 100٪. يمكنك إعادة
          محاولة أي سؤال في أي وقت.
        </Lesson.Callout>
      </Lesson.Section>
    </Lesson>
  );
}
