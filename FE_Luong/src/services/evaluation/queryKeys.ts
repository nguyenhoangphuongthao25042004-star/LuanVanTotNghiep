export const evaluationKeys = {
  templates: ["evaluation", "templates"] as const,
  template: (id: string) => ["evaluation", "templates", id] as const,
  periods: <T extends object>(filters?: T) => ["evaluation", "periods", filters ?? {}] as const,
  period: (id: string) => ["evaluation", "periods", id] as const,
  forms: <T extends object>(filters?: T) => ["evaluation", "forms", filters ?? {}] as const,
  form: (id: string) => ["evaluation", "forms", id] as const,
  feedbacks: <T extends object>(filters?: T) => ["evaluation", "feedback", filters ?? {}] as const,
  feedback: (id: string) => ["evaluation", "feedback", id] as const,
  criteriaCatalog: ["evaluation", "tieu-chi-nang-luc"] as const,
  frameworks: <T extends object>(filters?: T) => ["evaluation", "frameworks", filters ?? {}] as const,
  framework: (id: string) => ["evaluation", "frameworks", id] as const,
};
