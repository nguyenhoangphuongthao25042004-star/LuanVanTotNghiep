/**
 * Luật BHXH 2024 + BLLĐ 2019 — Public surface cho module nghỉ phép.
 * Nội dung được tách:
 *   - enums + types     → quydinhnghiphep.types.ts
 *   - lookup tables     → quydinhnghiphep.tables.ts
 *   - resolver funcs    → quydinhnghiphep.resolvers.ts
 *
 * File này re-export để giữ backward compat cho mọi import cũ.
 */
export * from "./quydinhnghiphep.types";
export * from "./quydinhnghiphep.tables";
export * from "./quydinhnghiphep.resolvers";
