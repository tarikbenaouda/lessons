import React, {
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
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────

export type FieldStatus = "idle" | "correct" | "incorrect" | "revealed";
export type CalloutVariant = "hint" | "note" | "warning" | "definition";
export type SpaceType = "mafs" | "geogebra" | "custom";

interface LessonContextValue {
  totalFields: number;
  correctFields: number;
  registerField: () => void;
  markFieldCorrect: () => void;
}

const LessonContext = createContext<LessonContextValue | null>(null);

function useLessonContext() {
  const ctx = useContext(LessonContext);
  if (!ctx) throw new Error("Lesson sub-components must be used inside <Lesson>");
  return ctx;
}

// ─────────────────────────────────────────────────────────────────
// Root — <Lesson>
// ─────────────────────────────────────────────────────────────────

interface LessonProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

function LessonRoot({ children, className, style }: LessonProps) {
  const [totalFields, setTotalFields] = useState(0);
  const [correctFields, setCorrectFields] = useState(0);

  const registerField = useCallback(() => setTotalFields((n) => n + 1), []);
  const markFieldCorrect = useCallback(() => setCorrectFields((n) => n + 1), []);

  return (
    <LessonContext.Provider value={{ totalFields, correctFields, registerField, markFieldCorrect }}>
      <article
        className={cn(
          "lesson-root mx-auto max-w-3xl px-6 py-10 font-serif text-[17px] leading-[1.8] text-foreground",
          className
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
  return (
    <header className={cn("mb-12 border-b border-border pb-8", className)}>
      {subject && (
        <p className="mb-3 font-sans text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {subject}
        </p>
      )}
      <h1 className="font-serif text-4xl font-bold leading-tight tracking-tight text-foreground lg:text-5xl">
        {title}
      </h1>
      {subtitle && (
        <p className="mt-3 font-sans text-lg text-muted-foreground">{subtitle}</p>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {estimatedMinutes && (
          <Badge variant="secondary" className="font-sans text-xs">
            {estimatedMinutes} min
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

function LessonProgress({ className, label = "Progress" }: LessonProgressProps) {
  const { totalFields, correctFields } = useLessonContext();
  const pct = totalFields === 0 ? 0 : Math.round((correctFields / totalFields) * 100);

  return (
    <div className={cn("mb-8 font-sans", className)}>
      <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
        <span>{label}</span>
        <span>
          {correctFields} / {totalFields} correct
        </span>
      </div>
      <Progress value={pct} className="h-2" />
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
        <h2 className="mb-4 font-serif text-2xl font-semibold tracking-tight text-foreground">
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
        "mb-5 font-serif leading-[1.8] text-foreground",
        "[&_strong]:font-semibold [&_em]:italic",
        "[&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-sm",
        className
      )}
    >
      {children}
    </Tag>
  );
}

// ─────────────────────────────────────────────────────────────────
// <Lesson.Callout>
// ─────────────────────────────────────────────────────────────────

const CALLOUT_CONFIG: Record<
  CalloutVariant,
  { icon: ReactNode; label: string; classes: string }
> = {
  hint: {
    icon: <Lightbulb className="h-4 w-4 shrink-0" />,
    label: "Hint",
    classes:
      "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200",
  },
  note: {
    icon: <Info className="h-4 w-4 shrink-0" />,
    label: "Note",
    classes:
      "border-blue-300 bg-blue-50 text-blue-900 dark:border-blue-700 dark:bg-blue-950/40 dark:text-blue-200",
  },
  warning: {
    icon: <AlertCircle className="h-4 w-4 shrink-0" />,
    label: "Watch out",
    classes:
      "border-red-300 bg-red-50 text-red-900 dark:border-red-700 dark:bg-red-950/40 dark:text-red-200",
  },
  definition: {
    icon: <ChevronRight className="h-4 w-4 shrink-0" />,
    label: "Definition",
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
  const { icon, label, classes } = CALLOUT_CONFIG[variant];
  return (
    <aside
      className={cn(
        "my-6 rounded-lg border-l-4 px-5 py-4 font-sans text-sm leading-relaxed",
        classes,
        className
      )}
    >
      <div className="mb-1 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide">
        {icon}
        {title ?? label}
      </div>
      <div className="leading-relaxed">{children}</div>
    </aside>
  );
}

// ─────────────────────────────────────────────────────────────────
// <Lesson.Field> — free-text answer field
// ─────────────────────────────────────────────────────────────────

interface LessonFieldProps {
  /** Expected correct answer — compared case-insensitively after trim */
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
  placeholder = "Type your answer…",
  hint,
  multiline = false,
  label,
  onCorrect,
  className,
}: LessonFieldProps) {
  const { registerField, markFieldCorrect } = useLessonContext();
  const id = useId();
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<FieldStatus>("idle");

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
    status === "revealed" && "border-amber-400 bg-amber-50 dark:bg-amber-950/30"
  );

  return (
    <div className={cn("my-6 font-sans", className)}>
      {label && (
        <label htmlFor={id} className="mb-2 block text-sm font-medium text-foreground">
          {label}
        </label>
      )}

      <div className="flex gap-2">
        {multiline ? (
          <Textarea
            id={id}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={placeholder}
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
            placeholder={placeholder}
            disabled={isLocked}
            className={inputClass}
          />
        )}

        <div className="flex w-8 items-center justify-center">
          {status === "correct" && <CheckCircle2 className="h-5 w-5 text-green-600" />}
          {status === "incorrect" && <XCircle className="h-5 w-5 text-red-500" />}
          {status === "revealed" && <Lightbulb className="h-5 w-5 text-amber-500" />}
        </div>
      </div>

      {status === "incorrect" && (
        <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">Not quite — try again!</p>
      )}
      {status === "correct" && (
        <p className="mt-1.5 text-xs text-green-700 dark:text-green-400">Correct! Well done.</p>
      )}
      {status === "revealed" && (
        <p className="mt-1.5 text-xs text-amber-700 dark:text-amber-400">
          Answer revealed. Make sure you understand why this is correct.
        </p>
      )}
      {hint && status === "idle" && (
        <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>
      )}

      <div className="mt-3 flex gap-2">
        {!isLocked ? (
          <>
            <Button size="sm" onClick={check} disabled={value.trim().length === 0}>
              Check
            </Button>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button size="sm" variant="ghost" onClick={reveal}>
                    Reveal
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Show the correct answer</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </>
        ) : (
          <Button size="sm" variant="outline" onClick={reset}>
            Try again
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
  /** Shown after submission if this option is selected or is the correct answer */
  explanation?: string;
}

interface LessonChoiceProps {
  options: ChoiceOption[];
  answer: string;
  label?: string;
  onCorrect?: () => void;
  className?: string;
}

function LessonChoice({ options, answer, label, onCorrect, className }: LessonChoiceProps) {
  const { registerField, markFieldCorrect } = useLessonContext();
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

  return (
    <div className={cn("my-6 font-sans", className)}>
      {label && <p className="mb-3 text-sm font-medium text-foreground">{label}</p>}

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
              stateClass = "border-green-300 bg-green-50/50 dark:bg-green-950/20";
          } else if (isSelected) {
            stateClass = "border-primary bg-primary/5";
          }

          return (
            <button
              key={opt.value}
              onClick={() => !submitted && setSelected(opt.value)}
              disabled={submitted}
              className={cn(
                "w-full rounded-lg border border-border px-4 py-3 text-left text-sm transition-all",
                "hover:border-primary/60 hover:bg-muted/60 disabled:cursor-default",
                stateClass
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <span>{opt.label}</span>
                {submitted && isCorrect && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600" />
                )}
                {submitted && isSelected && !isCorrect && (
                  <XCircle className="h-4 w-4 shrink-0 text-red-500" />
                )}
              </div>
              {submitted && opt.explanation && (isSelected || isCorrect) && (
                <p className="mt-1.5 text-xs text-muted-foreground">{opt.explanation}</p>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex gap-2">
        {!submitted ? (
          <Button size="sm" onClick={submit} disabled={!selected}>
            Submit
          </Button>
        ) : (
          <Button size="sm" variant="outline" onClick={reset}>
            Try again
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
  /** aria-label for screen readers */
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
    <figure className={cn("my-8", className)}>
      <div
        className="overflow-hidden rounded-xl border border-border bg-muted/30"
        style={{ minHeight: height }}
        aria-label={label}
        role="img"
      >
        {/* GeoGebra */}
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

        {/* Mafs or custom React children */}
        {(type === "mafs" || type === "custom") && children && (
          <div className="flex h-full w-full items-center justify-center p-4">
            {children}
          </div>
        )}

        {/* Placeholder when empty */}
        {!children && type !== "geogebra" && (
          <div
            className="flex items-center justify-center text-muted-foreground"
            style={{ minHeight: height }}
          >
            <div className="text-center font-sans text-sm">
              <div className="mb-2 text-3xl">📐</div>
              <p className="font-medium">Graph space</p>
              <p className="text-xs opacity-60">Pass a Mafs component or a GeoGebra ID</p>
            </div>
          </div>
        )}
      </div>

      {caption && (
        <figcaption className="mt-2 text-center font-sans text-xs text-muted-foreground">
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
  return (
    <ol className={cn("my-6 space-y-4 font-sans", className)}>
      {steps.map((step, i) => (
        <li key={i} className="flex gap-4">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
            {i + 1}
          </span>
          <div className="pt-0.5">
            {step.title && (
              <p className="mb-1 text-sm font-semibold text-foreground">{step.title}</p>
            )}
            <div className="text-sm leading-relaxed text-muted-foreground">{step.content}</div>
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
