import { useMemo, useState } from "react";

import LessonDemo from "./LessonDemo";
import LessonDerivatives from "./LessonDerivatives";
import LessonLLN from "./LessonLLN";
import LessonProjectile from "./LessonProjectile";
import LessonTrigonometry from "./LessonTrigonometry";
import RiemannSumLessonDemo from "./RiemannSumLesson";
import AppLayout from "./AppLayout";
import { Button } from "@/components/ui/button";

export default function App() {
  const [activeLesson, setActiveLesson] = useState<
    | "riemann"
    | "quadratic"
    | "lln"
    | "projectile"
    | "derivatives"
    | "trigonometry"
  >("riemann");

  const title = useMemo(() => {
    if (activeLesson === "riemann") return "Riemann Sums Lesson";
    if (activeLesson === "quadratic") return "Quadratic Functions Lesson";
    if (activeLesson === "projectile") return "Projectile Motion Lesson";
    if (activeLesson === "derivatives")
      return "Derivatives from First Principles Lesson";
    if (activeLesson === "trigonometry") return "Trigonometry Lesson";
    return "Law of Large Numbers Lesson";
  }, [activeLesson]);

  return (
    <AppLayout
      title="Calculus Classroom"
      subtitle={title}
      headerActions={
        <>
          <Button
            size="sm"
            variant={activeLesson === "riemann" ? "default" : "outline"}
            onClick={() => setActiveLesson("riemann")}
          >
            Riemann
          </Button>
          <Button
            size="sm"
            variant={activeLesson === "quadratic" ? "default" : "outline"}
            onClick={() => setActiveLesson("quadratic")}
          >
            Quadratic
          </Button>
          <Button
            size="sm"
            variant={activeLesson === "lln" ? "default" : "outline"}
            onClick={() => setActiveLesson("lln")}
          >
            LLN
          </Button>
          <Button
            size="sm"
            variant={activeLesson === "projectile" ? "default" : "outline"}
            onClick={() => setActiveLesson("projectile")}
          >
            Projectile
          </Button>
          <Button
            size="sm"
            variant={activeLesson === "derivatives" ? "default" : "outline"}
            onClick={() => setActiveLesson("derivatives")}
          >
            Derivatives
          </Button>
          <Button
            size="sm"
            variant={activeLesson === "trigonometry" ? "default" : "outline"}
            onClick={() => setActiveLesson("trigonometry")}
          >
            Trigonometry
          </Button>
        </>
      }
    >
      {activeLesson === "riemann" ? (
        <RiemannSumLessonDemo />
      ) : activeLesson === "quadratic" ? (
        <LessonDemo />
      ) : activeLesson === "projectile" ? (
        <LessonProjectile />
      ) : activeLesson === "derivatives" ? (
        <LessonDerivatives />
      ) : activeLesson === "trigonometry" ? (
        <LessonTrigonometry />
      ) : (
        <LessonLLN />
      )}
    </AppLayout>
  );
}
