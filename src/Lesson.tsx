/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useState,
  useCallback,
  useId,
  useEffect,
  type ReactNode,
  type CSSProperties,
} from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  CheckCircle2,
  XCircle,
  Lightbulb,
  AlertCircle,
  Info,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────

export type FieldStatus = "idle" | "correct" | "incorrect" | "revealed";
export type CalloutVariant = "hint" | "note" | "warning" | "definition";
export type SpaceType = "mafs" | "geogebra" | "custom";
export type LessonDir = "ltr" | "rtl";

// ─────────────────────────────────────────────────────────────────
// Context — carries both progress state AND direction
// ─────────────────────────────────────────────────────────────────

interface LessonContextValue {
  totalFields: number;
  correctFields: number;
  registerField: () => void;
  markFieldCorrect: () => void;
  /** The text direction declared on the root <Lesson> */
  dir: LessonDir;
}

const LessonContext = createContext<LessonContextValue | null>(null);

function useLessonContext() {
  const ctx = useContext(LessonContext);
  if (!ctx)
    throw new Error("Lesson sub-components must be used inside <Lesson>");
  return ctx;
}

/** Convenience hook — returns isRTL bool and the raw dir string */
function useDir() {
  const { dir } = useLessonContext();
  return { dir, isRTL: dir === "rtl" } as const;
}

// ─────────────────────────────────────────────────────────────────
// Root — <Lesson>
// ─────────────────────────────────────────────────────────────────

interface LessonProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /**
   * Text direction for the entire lesson.
   * Pass "rtl" for Arabic (or any RTL language).
   * Defaults to "ltr".
   */
  dir?: LessonDir;
}

function LessonRoot({ children, className, style, dir = "ltr" }: LessonProps) {
  const [totalFields, setTotalFields] = useState(0);
  const [correctFields, setCorrectFields] = useState(0);

  const registerField = useCallback(() => setTotalFields((n) => n + 1), []);
  const markFieldCorrect = useCallback(
    () => setCorrectFields((n) => n + 1),
    [],
  );

  return (
    <LessonContext.Provider
      value={{
        totalFields,
        correctFields,
        registerField,
        markFieldCorrect,
        dir,
      }}
    >
      <article
        dir={dir}
        className={cn(
          "lesson-root mx-auto max-w-3xl px-6 py-10 text-[17px] leading-[1.8] text-foreground",
          // Use a serif font for LTR; switch to a system Arabic font stack for RTL.
          // If you have a custom Arabic font loaded (e.g. Noto Naskh Arabic, Cairo,
          // Amiri) replace the font-sans class below with it.
          dir === "rtl"
            ? "font-sans [font-family:'Cairo','Noto_Naskh_Arabic','Segoe_UI',system-ui,sans-serif]"
            : "font-serif",
          className,
        )}
        style={style}
      >
        {children}
      </article>
    </LessonContext.Provider>
  );
}

// ─────────────────────────────────────────────────────────────────
// <Lesson.Header>
// ─────────────────────────────────────────────────────────────────

interface LessonHeaderProps {
  title: string;
  subtitle?: string;
  subject?: string;
  estimatedMinutes?: number;
  children?: ReactNode;
  className?: string;
}

function LessonHeader({
  title,
  subtitle,
  subject,
  estimatedMinutes,
  children,
  className,
}: LessonHeaderProps) {
  const { isRTL } = useDir();

  return (
    <header className={cn("mb-12 border-b border-border pb-8", className)}>
      {subject && (
        <p
          className={cn(
            "mb-3 font-sans text-xs font-semibold uppercase text-muted-foreground",
            // Arabic doesn't use letter-spacing — omit tracking-widest in RTL
            !isRTL && "tracking-widest",
          )}
        >
          {subject}
        </p>
      )}
      <h1 className="text-4xl font-bold leading-tight tracking-tight text-foreground lg:text-5xl">
        {title}
      </h1>
      {subtitle && (
        <p className="mt-3 font-sans text-lg text-muted-foreground">
          {subtitle}
        </p>
      )}
      <div
        className={cn(
          "mt-5 flex flex-wrap items-center gap-3",
          // In RTL, badges/chips align to the right
          isRTL && "justify-end",
        )}
      >
        {estimatedMinutes && (
          <Badge variant="secondary" className="font-sans text-xs">
            {estimatedMinutes} {isRTL ? "دقيقة" : "min"}
          </Badge>
        )}
        {children}
      </div>
    </header>
  );
}

// ─────────────────────────────────────────────────────────────────
// <Lesson.Progress>
// ─────────────────────────────────────────────────────────────────

interface LessonProgressProps {
  className?: string;
  label?: string;
}

function LessonProgress({ className, label }: LessonProgressProps) {
  const { totalFields, correctFields } = useLessonContext();
  const { isRTL } = useDir();
  const pct =
    totalFields === 0 ? 0 : Math.round((correctFields / totalFields) * 100);

  const defaultLabel = isRTL ? "تقدّمك" : "Progress";
  const correctLabel = isRTL
    ? `${correctFields} / ${totalFields} صحيح`
    : `${correctFields} / ${totalFields} correct`;

  return (
    <div className={cn("mb-8 font-sans", className)}>
      <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
        {/* In RTL the label is on the right, count on the left — flex-row-reverse handles it */}
        <span className={isRTL ? "order-2" : ""}>{label ?? defaultLabel}</span>
        <span className={isRTL ? "order-1" : ""}>{correctLabel}</span>
      </div>
      {/*
        RTL progress bars should fill from the right.
        We use dir="ltr" on the Progress wrapper so the bar always fills left→right
        visually, which is the correct semantic for a completion indicator in both
        directions. If your shadcn Progress supports RTL natively, remove the wrapper.
      */}
      <div dir="ltr">
        <Progress value={pct} className="h-2" />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// <Lesson.Section>
// ─────────────────────────────────────────────────────────────────

interface LessonSectionProps {
  title?: string;
  children: ReactNode;
  className?: string;
}

function LessonSection({ title, children, className }: LessonSectionProps) {
  return (
    <section className={cn("mb-10", className)}>
      {title && (
        <h2 className="mb-4 text-2xl font-semibold tracking-tight text-foreground">
          {title}
        </h2>
      )}
      {children}
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────
// <Lesson.Text>
// ─────────────────────────────────────────────────────────────────

interface LessonTextProps {
  children: ReactNode;
  as?: "p" | "div";
  className?: string;
}

function LessonText({ children, as: Tag = "p", className }: LessonTextProps) {
  return (
    <Tag
      className={cn(
        "mb-5 leading-[1.8] text-foreground",
        "[&_strong]:font-semibold [&_em]:italic",
        // code snippets stay LTR even inside an RTL lesson (they're math/code)
        "[&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-sm [&_code]:dir-ltr",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

// ─────────────────────────────────────────────────────────────────
// <Lesson.Callout>
// ─────────────────────────────────────────────────────────────────

interface CalloutConfig {
  icon: ReactNode;
  label: string;
  labelAr: string;
  classes: string;
}

const CALLOUT_CONFIG: Record<CalloutVariant, CalloutConfig> = {
  hint: {
    icon: <Lightbulb className="h-4 w-4 shrink-0" />,
    label: "Hint",
    labelAr: "تلميح",
    classes:
      "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200",
  },
  note: {
    icon: <Info className="h-4 w-4 shrink-0" />,
    label: "Note",
    labelAr: "ملاحظة",
    classes:
      "border-blue-300 bg-blue-50 text-blue-900 dark:border-blue-700 dark:bg-blue-950/40 dark:text-blue-200",
  },
  warning: {
    icon: <AlertCircle className="h-4 w-4 shrink-0" />,
    label: "Watch out",
    labelAr: "تنبيه",
    classes:
      "border-red-300 bg-red-50 text-red-900 dark:border-red-700 dark:bg-red-950/40 dark:text-red-200",
  },
  definition: {
    icon: <ChevronRight className="h-4 w-4 shrink-0" />,
    label: "Definition",
    labelAr: "تعريف",
    classes:
      "border-violet-300 bg-violet-50 text-violet-900 dark:border-violet-700 dark:bg-violet-950/40 dark:text-violet-200",
  },
};

interface LessonCalloutProps {
  variant?: CalloutVariant;
  title?: string;
  children: ReactNode;
  className?: string;
}

function LessonCallout({
  variant = "note",
  title,
  children,
  className,
}: LessonCalloutProps) {
  const { isRTL } = useDir();
  const { icon, label, labelAr, classes } = CALLOUT_CONFIG[variant];

  // In RTL: border moves to the right side, chevron flips
  const borderSide = isRTL ? "border-r-4 border-l-0" : "border-l-4";

  // The definition callout uses a directional chevron
  const resolvedIcon =
    variant === "definition" ? (
      isRTL ? (
        <ChevronLeft className="h-4 w-4 shrink-0" />
      ) : (
        <ChevronRight className="h-4 w-4 shrink-0" />
      )
    ) : (
      icon
    );

  return (
    <aside
      className={cn(
        "my-6 rounded-lg px-5 py-4 font-sans text-sm leading-relaxed",
        borderSide,
        classes,
        className,
      )}
    >
      <div
        className={cn(
          "mb-1 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide",
          // Icon + label row: in RTL, flex direction is already reversed by dir="rtl"
          // on the ancestor, so we just need to make sure the icon doesn't fight it.
          isRTL && "flex-row-reverse justify-end",
        )}
      >
        {resolvedIcon}
        {title ?? (isRTL ? labelAr : label)}
      </div>
      <div className="leading-relaxed">{children}</div>
    </aside>
  );
}

// ─────────────────────────────────────────────────────────────────
// <Lesson.Field> — free-text answer field
// ─────────────────────────────────────────────────────────────────

interface LessonFieldProps {
  answer: string;
  placeholder?: string;
  hint?: string;
  multiline?: boolean;
  label?: string;
  onCorrect?: () => void;
  className?: string;
}

function LessonField({
  answer,
  placeholder,
  hint,
  multiline = false,
  label,
  onCorrect,
  className,
}: LessonFieldProps) {
  const { registerField, markFieldCorrect } = useLessonContext();
  const { isRTL } = useDir();
  const id = useId();
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<FieldStatus>("idle");

  const defaultPlaceholder = isRTL ? "اكتب إجابتك…" : "Type your answer…";
  const resolvedPlaceholder = placeholder ?? defaultPlaceholder;

  useEffect(() => {
    registerField();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const check = useCallback(() => {
    if (value.trim().toLowerCase() === answer.trim().toLowerCase()) {
      setStatus("correct");
      markFieldCorrect();
      onCorrect?.();
    } else {
      setStatus("incorrect");
    }
  }, [value, answer, markFieldCorrect, onCorrect]);

  const reveal = useCallback(() => {
    setValue(answer);
    setStatus("revealed");
  }, [answer]);

  const reset = () => {
    setValue("");
    setStatus("idle");
  };

  const isLocked = status === "correct" || status === "revealed";

  const inputClass = cn(
    "flex-1 font-sans transition-colors",
    status === "correct" && "border-green-500 bg-green-50 dark:bg-green-950/30",
    status === "incorrect" && "border-red-400 bg-red-50 dark:bg-red-950/30",
    status === "revealed" &&
      "border-amber-400 bg-amber-50 dark:bg-amber-950/30",
  );

  // Status messages
  const msgs = {
    incorrect: isRTL ? "إجابة خاطئة — حاول مجدداً!" : "Not quite — try again!",
    correct: isRTL ? "صحيح! أحسنت." : "Correct! Well done.",
    revealed: isRTL
      ? "تمّ كشف الإجابة. تأكّد من فهمها."
      : "Answer revealed. Make sure you understand why this is correct.",
  };

  // Button labels
  const btnCheck = isRTL ? "تحقق" : "Check";
  const btnReveal = isRTL ? "اكشف" : "Reveal";
  const btnRevealTooltip = isRTL
    ? "أظهر الإجابة الصحيحة"
    : "Show the correct answer";
  const btnRetry = isRTL ? "حاول مجدداً" : "Try again";

  return (
    <div className={cn("my-6 font-sans", className)}>
      {label && (
        <label
          htmlFor={id}
          className="mb-2 block text-sm font-medium text-foreground"
        >
          {label}
        </label>
      )}

      {/*
        The input row:
        - LTR: [input field] [status icon]
        - RTL: [status icon] [input field]   ← flex-row-reverse achieves this
        The input itself stays dir="ltr" when the answer is numeric/code,
        but for Arabic free-text answers the surrounding dir="rtl" from the
        article ancestor is enough — we don't override it here.
      */}
      <div className={cn("flex gap-2", isRTL && "flex-row-reverse")}>
        {multiline ? (
          <Textarea
            id={id}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={resolvedPlaceholder}
            disabled={isLocked}
            rows={3}
            className={cn(inputClass, "resize-none")}
          />
        ) : (
          <Input
            id={id}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !isLocked && check()}
            placeholder={resolvedPlaceholder}
            disabled={isLocked}
            className={inputClass}
          />
        )}

        <div className="flex w-8 items-center justify-center">
          {status === "correct" && (
            <CheckCircle2 className="h-5 w-5 text-green-600" />
          )}
          {status === "incorrect" && (
            <XCircle className="h-5 w-5 text-red-500" />
          )}
          {status === "revealed" && (
            <Lightbulb className="h-5 w-5 text-amber-500" />
          )}
        </div>
      </div>

      {status === "incorrect" && (
        <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
          {msgs.incorrect}
        </p>
      )}
      {status === "correct" && (
        <p className="mt-1.5 text-xs text-green-700 dark:text-green-400">
          {msgs.correct}
        </p>
      )}
      {status === "revealed" && (
        <p className="mt-1.5 text-xs text-amber-700 dark:text-amber-400">
          {msgs.revealed}
        </p>
      )}
      {hint && status === "idle" && (
        <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>
      )}

      {/* Button row — aligns to the start of the text direction */}
      <div
        className={cn(
          "mt-3 flex gap-2",
          isRTL && "flex-row-reverse justify-end",
        )}
      >
        {!isLocked ? (
          <>
            <Button
              size="sm"
              onClick={check}
              disabled={value.trim().length === 0}
            >
              {btnCheck}
            </Button>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button size="sm" variant="ghost" onClick={reveal}>
                    {btnReveal}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{btnRevealTooltip}</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </>
        ) : (
          <Button size="sm" variant="outline" onClick={reset}>
            {btnRetry}
          </Button>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// <Lesson.Choice> — multiple-choice field
// ─────────────────────────────────────────────────────────────────

export interface ChoiceOption {
  value: string;
  label: string;
  explanation?: string;
}

interface LessonChoiceProps {
  options: ChoiceOption[];
  answer: string;
  label?: string;
  onCorrect?: () => void;
  className?: string;
}

function LessonChoice({
  options,
  answer,
  label,
  onCorrect,
  className,
}: LessonChoiceProps) {
  const { registerField, markFieldCorrect } = useLessonContext();
  const { isRTL } = useDir();
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    registerField();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = useCallback(() => {
    if (!selected) return;
    setSubmitted(true);
    if (selected === answer) {
      markFieldCorrect();
      onCorrect?.();
    }
  }, [selected, answer, markFieldCorrect, onCorrect]);

  const reset = () => {
    setSelected(null);
    setSubmitted(false);
  };

  const btnSubmit = isRTL ? "إرسال" : "Submit";
  const btnRetry = isRTL ? "حاول مجدداً" : "Try again";

  return (
    <div className={cn("my-6 font-sans", className)}>
      {label && (
        <p className="mb-3 text-sm font-medium text-foreground">{label}</p>
      )}

      <div className="space-y-2">
        {options.map((opt) => {
          const isSelected = selected === opt.value;
          const isCorrect = opt.value === answer;

          let stateClass = "";
          if (submitted) {
            if (isSelected && isCorrect)
              stateClass = "border-green-500 bg-green-50 dark:bg-green-950/30";
            else if (isSelected && !isCorrect)
              stateClass = "border-red-400 bg-red-50 dark:bg-red-950/30";
            else if (!isSelected && isCorrect)
              stateClass =
                "border-green-300 bg-green-50/50 dark:bg-green-950/20";
          } else if (isSelected) {
            stateClass = "border-primary bg-primary/5";
          }

          return (
            <button
              key={opt.value}
              onClick={() => !submitted && setSelected(opt.value)}
              disabled={submitted}
              className={cn(
                "w-full rounded-lg border border-border px-4 py-3 transition-all",
                // Text alignment follows reading direction
                isRTL ? "text-right" : "text-left",
                "hover:border-primary/60 hover:bg-muted/60 disabled:cursor-default",
                stateClass,
              )}
            >
              {/*
                Icon placement:
                LTR: label ─────────────── [icon]
                RTL: [icon] ─────────────── label
                flex-row-reverse in RTL swaps the order without changing the DOM.
              */}
              <div
                className={cn(
                  "flex items-start gap-3",
                  isRTL ? "flex-row-reverse" : "justify-between",
                )}
              >
                <span>{opt.label}</span>
                {submitted && isCorrect && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600" />
                )}
                {submitted && isSelected && !isCorrect && (
                  <XCircle className="h-4 w-4 shrink-0 text-red-500" />
                )}
              </div>
              {submitted && opt.explanation && (isSelected || isCorrect) && (
                <p
                  className={cn(
                    "mt-1.5 text-xs text-muted-foreground",
                    isRTL && "text-right",
                  )}
                >
                  {opt.explanation}
                </p>
              )}
            </button>
          );
        })}
      </div>

      <div
        className={cn(
          "mt-3 flex gap-2",
          isRTL && "flex-row-reverse justify-end",
        )}
      >
        {!submitted ? (
          <Button size="sm" onClick={submit} disabled={!selected}>
            {btnSubmit}
          </Button>
        ) : (
          <Button size="sm" variant="outline" onClick={reset}>
            {btnRetry}
          </Button>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// <Lesson.Space> — graph / interactive embed
// ─────────────────────────────────────────────────────────────────

interface LessonSpaceProps {
  type?: SpaceType;
  height?: number;
  caption?: string;
  children?: ReactNode;
  geogebraId?: string;
  label?: string;
  className?: string;
}

function LessonSpace({
  type = "custom",
  height = 360,
  caption,
  children,
  geogebraId,
  label,
  className,
}: LessonSpaceProps) {
  return (
    // Graphs and interactive embeds are always LTR — coordinate systems don't flip.
    // We override dir here so Mafs/GeoGebra children are never affected by RTL.
    <figure dir="ltr" className={cn("my-8", className)}>
      <div
        className="overflow-hidden rounded-xl border border-border bg-muted/30"
        style={{ minHeight: height }}
        aria-label={label}
        role="img"
      >
        {type === "geogebra" && geogebraId && (
          <iframe
            title={label ?? "GeoGebra interactive"}
            src={`https://www.geogebra.org/material/iframe/id/${geogebraId}/width/800/height/${height}/border/888888/sfsb/true/smb/false/stb/false/stbh/false/ai/false/asb/false/sri/true/rc/false/ld/false/sdz/true/ctl/false`}
            width="100%"
            height={height}
            className="border-0"
            allowFullScreen
          />
        )}

        {(type === "mafs" || type === "custom") && children && (
          <div className="flex h-full w-full items-center justify-center p-4">
            {children}
          </div>
        )}

        {!children && type !== "geogebra" && (
          <div
            className="flex items-center justify-center text-muted-foreground"
            style={{ minHeight: height }}
          >
            <div className="text-center font-sans text-sm">
              <div className="mb-2 text-3xl">📐</div>
              <p className="font-medium">Graph space</p>
              <p className="text-xs opacity-60">
                Pass a Mafs component or a GeoGebra ID
              </p>
            </div>
          </div>
        )}
      </div>

      {caption && (
        // Caption re-inherits the lesson's dir via closest ancestor (the <article>)
        // because we only set dir="ltr" on <figure>, not its children outside the embed.
        <figcaption
          dir="inherit"
          className="mt-2 text-center font-sans text-xs text-muted-foreground"
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

// ─────────────────────────────────────────────────────────────────
// <Lesson.Steps> — numbered procedure list
// ─────────────────────────────────────────────────────────────────

export interface StepItem {
  title?: string;
  content: ReactNode;
}

interface LessonStepsProps {
  steps: StepItem[];
  className?: string;
}

function LessonSteps({ steps, className }: LessonStepsProps) {
  const { isRTL } = useDir();

  return (
    <ol className={cn("my-6 space-y-4 font-sans", className)}>
      {steps.map((step, i) => (
        <li
          key={i}
          className={cn(
            "flex gap-4",
            // Number bubble goes on the right in RTL
            isRTL && "flex-row-reverse",
          )}
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
            {i + 1}
          </span>
          <div className={cn("pt-0.5", isRTL && "text-right")}>
            {step.title && (
              <p className="mb-1 text-sm font-semibold text-foreground">
                {step.title}
              </p>
            )}
            <div className="text-sm leading-relaxed text-muted-foreground">
              {step.content}
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

// ─────────────────────────────────────────────────────────────────
// <Lesson.Divider>
// ─────────────────────────────────────────────────────────────────

function LessonDivider({ className }: { className?: string }) {
  return <hr className={cn("my-10 border-border", className)} />;
}

// ─────────────────────────────────────────────────────────────────
// Compound export
// ─────────────────────────────────────────────────────────────────

export const Lesson = Object.assign(LessonRoot, {
  Header: LessonHeader,
  Progress: LessonProgress,
  Section: LessonSection,
  Text: LessonText,
  Callout: LessonCallout,
  Field: LessonField,
  Choice: LessonChoice,
  Space: LessonSpace,
  Steps: LessonSteps,
  Divider: LessonDivider,
});

export type {
  LessonProps,
  LessonHeaderProps,
  LessonProgressProps,
  LessonSectionProps,
  LessonTextProps,
  LessonCalloutProps,
  LessonFieldProps,
  LessonChoiceProps,
  LessonSpaceProps,
  LessonStepsProps,
};
