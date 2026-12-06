import { Dashboard } from "../components/dashboard";
import { generateSurveys } from "../lib/surveys";

const surveys = generateSurveys();

export default function Home() {
  return <Dashboard surveys={surveys} />;
}
