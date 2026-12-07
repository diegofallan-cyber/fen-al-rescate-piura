import { districtKey } from "../data/piura";
import { PRODUCTS } from "./products";
import { SURVEY_DATES, type Survey } from "./surveys";

export type Filters = {
  start: string;
  end: string;
  department: string;
  province: string;
  district: string;
  status: "" | "critical" | "supplied";
  product: string;
};

export const DEFAULT_FILTERS: Filters = {
  start: SURVEY_DATES[0], end: SURVEY_DATES[SURVEY_DATES.length - 1],
  department: "", province: "", district: "", status: "", product: "",
};

export const DISTRICT_CRITICAL_PERCENT = 50;
export const percent = (count: number, total: number) => total ? count / total * 100 : 0;
export const number = new Intl.NumberFormat("es-PE", { maximumFractionDigits: 0 }).format;
export const decimal = new Intl.NumberFormat("es-PE", { maximumFractionDigits: 1 }).format;
export const percentage = (value: number) => decimal(value) + " %";
export const shortDate = (date: string, withYear = false) =>
  date.slice(8, 10) + "/" + date.slice(5, 7) + (withYear ? "/" + date.slice(0, 4) : "");
const chartDate = new Intl.DateTimeFormat("es-PE", { day: "2-digit", month: "short", timeZone: "UTC" });
export const spansYears = (dates: readonly string[]) => dates[0]?.slice(0, 4) !== dates.at(-1)?.slice(0, 4);

export function filterSurveys(rows: readonly Survey[], filters: Filters) {
  return rows.filter((row) =>
    (!filters.start || row.date >= filters.start) &&
    (!filters.end || row.date <= filters.end) &&
    (!filters.department || row.department === filters.department) &&
    (!filters.province || row.province === filters.province) &&
    (!filters.district || districtKey(row.province, row.district) === filters.district) &&
    (!filters.status || row.meetsMinimum === (filters.status === "supplied")) &&
    (!filters.product || !row.available.includes(filters.product))
  );
}

export function surveyDates(rows: readonly Survey[]) {
  return [...new Set([...SURVEY_DATES, ...rows.map(({ date }) => date)])].sort();
}

export function selectedDates(start: string, end: string, dates: readonly string[] = SURVEY_DATES) {
  return dates.filter((date) => (!start || date >= start) && (!end || date <= end));
}

export function dailyTotals(rows: readonly Survey[], dates: readonly string[]) {
  const withYear = spansYears(dates);
  const daily = new Map(dates.map((date) => [date, {
    date, label: withYear ? shortDate(date, true) : chartDate.format(new Date(date)), total: 0, critical: 0,
  }]));
  for (const row of rows) {
    const day = daily.get(row.date);
    if (!day) continue;
    day.total += 1;
    day.critical += Number(!row.meetsMinimum);
  }
  return [...daily.values()];
}

export function productDeficits(rows: readonly Survey[]) {
  const stocked = new Map<string, number>();
  for (const row of rows) {
    for (const id of row.available) stocked.set(id, (stocked.get(id) ?? 0) + 1);
  }
  return PRODUCTS.map(({ id, name, description }) => ({
    id, name, description, missing: rows.length - (stocked.get(id) ?? 0),
  })).sort((a, b) => b.missing - a.missing || a.name.localeCompare(b.name, "es"));
}

function groupSurveys(rows: readonly Survey[], by: (row: Survey) => string) {
  const groups = new Map<string, Survey[]>();
  for (const row of rows) {
    const key = by(row);
    const group = groups.get(key);
    if (group) group.push(row);
    else groups.set(key, [row]);
  }
  return groups;
}

function supplyTotals(rows: readonly Survey[]) {
  const total = rows.length;
  const critical = rows.filter((row) => !row.meetsMinimum).length;
  return {
    total, critical, supplied: total - critical,
    criticalPercent: percent(critical, total),
    suppliedPercent: percent(total - critical, total),
  };
}

export function territoryTotals(rows: readonly Survey[], level: "province" | "district") {
  const groups = groupSurveys(rows, (row) =>
    level === "province" ? row.province : districtKey(row.province, row.district)
  );
  return [...groups].map(([key, group]) => {
    const { province, district } = group[0];
    return {
      key, name: level === "province" ? province : district, province, district,
      ...supplyTotals(group),
    };
  }).sort((a, b) =>
    b.criticalPercent - a.criticalPercent || b.critical - a.critical || a.key.localeCompare(b.key, "es")
  );
}

export function topDistricts(rows: readonly Survey[], dates: readonly string[], limit = 10) {
  const groups = groupSurveys(rows, (row) => districtKey(row.province, row.district));
  const urgent = territoryTotals(rows, "district")
    .filter((area) => area.criticalPercent >= DISTRICT_CRITICAL_PERCENT).slice(0, limit);
  return urgent.map((area) => {
    const group = groups.get(area.key) ?? [];
    const mainProduct = productDeficits(group)[0];
    return { ...area, daily: dailyTotals(group, dates), mainProduct: mainProduct.missing ? mainProduct : null };
  });
}

export function summary(rows: readonly Survey[], dates: readonly string[]) {
  const supply = supplyTotals(rows);
  const districts = territoryTotals(rows, "district");
  const mainProduct = productDeficits(rows)[0];
  return {
    ...supply,
    districts: districts.length,
    criticalDistricts: districts.filter((area) => area.criticalPercent >= DISTRICT_CRITICAL_PERCENT).length,
    mainProduct: mainProduct.missing ? mainProduct : null,
    dailyAverage: dates.length ? supply.total / dates.length : 0,
  };
}
