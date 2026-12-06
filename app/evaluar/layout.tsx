import type { ReactNode } from "react";
import { SurveyorGate } from "../../components/surveyor-session";

export default function EvaluationLayout({ children }: { children: ReactNode }) {
  return <SurveyorGate>{children}</SurveyorGate>;
}
