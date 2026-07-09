export const p3Keys = {
  heSo: ["p3", "he-so"] as const,
  kpiCatalog: ["p3", "kpi-catalog"] as const,
  ganKpiList: <T extends object>(filters?: T) => ["p3", "gan-kpi", filters ?? {}] as const,
  ganKpiDetail: (id: string) => ["p3", "gan-kpi", "detail", id] as const,
  monthlyReport: <T extends object>(filters?: T) => ["p3", "monthly-report", filters ?? {}] as const,
};
