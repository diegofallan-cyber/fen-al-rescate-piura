export const DEMO_PASSWORD = "111111";

export function validDni(dni: string) {
  return /^\d{8}$/.test(dni);
}

export function surveysByProvince(rows: readonly { province: string }[]) {
  const counts = new Map<string, number>();
  for (const { province } of rows) {
    counts.set(province, (counts.get(province) ?? 0) + 1);
  }
  return [...counts].map(([province, count]) => ({ province, count }))
    .sort((a, b) => b.count - a.count || a.province.localeCompare(b.province, "es"));
}
