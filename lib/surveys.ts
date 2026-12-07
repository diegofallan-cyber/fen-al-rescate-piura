import { DEPARTMENT, PIURA } from "../data/piura";
import { meetsProductMinimum, MIN_PRODUCTS, PRODUCTS } from "./products";

export type Survey = {
  date: string;
  department: string;
  province: string;
  city: string;
  district: string;
  document: string;
  surveyorDni: string;
  source: "simulada" | "formulario" | "excel";
  available: string[];
  productCount: number;
  meetsMinimum: boolean;
};

export const SURVEY_DATES = ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05"];
const DAILY_TOTALS = [132, 152, 178, 166, 172];

export function generateSurveys(): Survey[] {
  let seed = 8122026;
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };

  const districts = PIURA.flatMap((area) => area.districts.map((district, index) => ({
    district,
    province: area.province,
    city: area.city,
    weight: area.weight / (area.districts.length + 0.7) * (index === 0 ? 1.7 : 1),
    severity: area.severity + (random() - 0.5) * 0.46,
  })));

  const totalWeight = districts.reduce((sum, district) => sum + district.weight, 0);
  const pickDistrict = () => {
    let target = random() * totalWeight;
    return districts.find(({ weight }) => (target -= weight) < 0) ?? districts[0];
  };

  let serial = 0;
  return SURVEY_DATES.flatMap((date, day) => Array.from({ length: DAILY_TOTALS[day] }, (_, row) => {
    // Garantiza cobertura diaria y distribuye el resto según pesos de muestreo.
    const { district, province, city, severity } = districts[row] ?? pickDistrict();
    const critical = random() < severity + 0.16 - day * 0.06;
    const productCount = critical
      ? 2 + Math.floor(random() * 8)
      : MIN_PRODUCTS + Math.floor((random() + random()) * 13);
    const available = PRODUCTS
      .map(({ id, weight }) => ({ id, score: -Math.log(1 - random()) / weight }))
      .sort((a, b) => a.score - b.score)
      .slice(0, productCount)
      .map(({ id }) => id);

    serial += 1;
    return {
      date, department: DEPARTMENT, province, city, district,
      document: `SIM-${String(serial).padStart(6, "0")}`,
      surveyorDni: String((serial - 1) % 8 + 1).padStart(8, "0"),
      source: "simulada",
      available, productCount, meetsMinimum: meetsProductMinimum(productCount),
    };
  }));
}
