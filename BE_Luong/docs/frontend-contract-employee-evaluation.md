# Frontend Contract — Employee Evaluation Module (P2 - Pay for Person)

Version 1.0.0 · Source of truth: `src/routes/danhGiaNangLucRoutes.ts`, `src/controllers/danhGiaNangLucController.ts`, `src/services/danhGiaNangLucService.ts`, `src/mapper/danhGiaNangLucMapper.ts`, `prisma/schema.prisma`, `docs/openapi.yaml`.

This is a UI/API contract only. It contains no React code, no CSS, no styling library code. Every field, status, role, and rule below is taken verbatim from the implementation — nothing is invented. Where the backend is silent (e.g. no notification system, no file upload), this is called out explicitly rather than assumed.

---

## 1. Module Overview

### Module Purpose
Manage the "P2" competency-evaluation cycle that determines each employee's variable competency-based pay component. HR defines a reusable scoring template, opens a time-boxed evaluation period against a scoped set of departments/positions, generates one evaluation form per eligible employee, routes each form through self-evaluation → manager evaluation → HR calculation → publish, and allows employees to contest a published result via feedback, which HR can accept (reopening the form for re-scoring) or reject.

### Business Workflow
```
Admin configures Competency Framework(s) (khung_nang_luc: one per phòng ban × chức vụ pair,
        weighted criteria summing to 100) — must exist for every chức vụ a period will scope to
        ↓
HR creates Evaluation Template (competencies + weights, must sum to 100)
        ↓
HR creates Evaluation Period (DRAFT) — scoped to departments/positions, references a template
        ↓
HR generates Employee List (snapshot of in-scope active employees + their manager) —
        BLOCKED with KHUNG_NANG_LUC_MISSING if any in-scope chức vụ has no framework configured
        ↓
HR generates Forms (one per VALID employee, snapshotting template criteria + salary figures)
        ↓
HR opens Period (OPEN)
        ↓
Employee self-evaluates their form (draft saves allowed, then submit)
        ↓
Manager evaluates the same form (draft saves allowed, then submit)
        ↓
HR calculates the final score or waits for calculation triggered on demand
        ↓
HR publishes the result → employee sees final score, rating, and P2 payout
        ↓
Employee may submit Feedback while form is PUBLISHED
        ↓
HR processes Feedback: ACCEPT (reopens form → re-evaluate → recalculate → republish) or REJECT
        ↓
HR closes Period (OPEN → CLOSED), then locks Period (CLOSED → LOCKED) once every form is PUBLISHED/LOCKED and no feedback is OPEN
```

### Target Users
- **HR** — full control: templates, periods, employee-list/form generation, lifecycle transitions, calculation, publishing, feedback resolution. Role string `"hr"`.
- **Manager ("trưởng phòng" / department head)** — evaluates forms for employees where they are the snapshotted `cccd_manager`; views only their team's forms. Role strings include `"trưởng phòng"`/`"truong phong"` (also privileged-adjacent roles `admin`, `giám đốc`/`giam doc`/`director`, `board` can manager-evaluate per route guard, but are treated as **privileged** for *viewing* scope — see §10).
- **Employee** — self-evaluates their own form, views their own results, submits feedback on a published result. Any authenticated user with no special role.

There is no separate "Admin" screen set beyond template creation (`admin`-only) — this contract groups Admin actions under the HR area since in practice the same back-office user typically holds both roles, but the Permission Matrix in §10 keeps them distinct where the backend distinguishes them.

---

## 2. Screen List

| # | Screen Name | Route | Accessible Role | Purpose |
|---|---|---|---|---|
| 0a | Competency Framework List | `/evaluation/frameworks` | admin, hr (view) | Browse `khung_nang_luc` rows (phòng ban × chức vụ → weighted criteria) |
| 0b | Create/Edit Competency Framework | `/evaluation/frameworks/new`, `/evaluation/frameworks/:id/edit` | admin | Assign weighted criteria (must total 100) to one (phòng ban, chức vụ) pair; a period's employee-list generation is blocked until every in-scope chức vụ has one |
| 1 | Evaluation Template List | `/evaluation/templates` | admin, hr (view) | Browse templates used to build periods |
| 2 | Evaluation Template Detail | `/evaluation/templates/:id` | admin, hr (view) | View a template's criteria/weights |
| 3 | Create Evaluation Template | `/evaluation/templates/new` | admin | Define competencies + weights (must total 100) |
| 4 | Evaluation Period List | `/evaluation/periods` | hr | Browse all periods, filter by status |
| 5 | Create Evaluation Period | `/evaluation/periods/new` | hr | Define code/name/type/dates/template/scope |
| 6 | Evaluation Period Detail | `/evaluation/periods/:id` | hr | Lifecycle control center: scope, employee list, forms, actions |
| 7 | Edit Evaluation Period | `/evaluation/periods/:id/edit` | hr | Edit while DRAFT only |
| 8 | Generated Employee List (tab/panel of Detail) | `/evaluation/periods/:id` (tab) | hr | Review VALID/INVALID rows after generation |
| 9 | Evaluation Form List | `/evaluation/forms` | hr, manager, employee (scoped) | Browse forms; scope auto-applied by role |
| 10 | Evaluation Form Detail (role-aware) | `/evaluation/forms/:id` | hr, manager, employee (scoped) | Single screen that renders as read-only, self-evaluate, manager-evaluate, or published-result view depending on role + form status |
| 11 | Employee Self-Evaluation Form | rendered inside screen 10 for the owning employee | employee | Score/comment own criteria, save draft or submit |
| 12 | Manager Evaluation Form | rendered inside screen 10 for the assigned manager | manager | Score/comment team member's criteria, save draft or submit |
| 13 | Published Result View | rendered inside screen 10 once `PUBLISHED`/`REOPENED`/`LOCKED` | employee, manager, hr | Final score, rating, P2 payout, feedback CTA |
| 14 | Feedback List | `/evaluation/feedback` | hr (all), employee (own) | Browse feedback items, filter by status |
| 15 | Feedback Detail | `/evaluation/feedback/:id` | hr, owning employee | View a feedback item and its resolution |
| 16 | Submit Feedback (modal, not a route) | modal on screen 13 | employee | Contest a published result |
| 17 | Process Feedback (drawer/modal, not a route) | drawer on screen 14/15 | hr | Accept/reject a feedback item |

There is no dedicated "Dashboard" endpoint in the backend; if a dashboard screen is desired it must be composed client-side from `GET /evaluation-periods` + `GET /evaluation-forms` + `GET /feedback` — do not invent a summary/aggregate endpoint that doesn't exist.

---

## 3. Navigation Flow

**HR flow:**
```
Evaluation Period List
   ↓ (Create)
Create Evaluation Period → Evaluation Period Detail (DRAFT)
   ↓ (Generate Employee List)
Evaluation Period Detail → Employee List panel (EMPLOYEE_LIST_CREATED)
   ↓ (Generate Forms)
Evaluation Period Detail → Forms panel (FORM_GENERATED)
   ↓ (Open Period)
Evaluation Period Detail (OPEN)
   ↓ (drill into a form)
Evaluation Form Detail (read-only for HR until WAITING_CALCULATION)
   ↓ (Calculate)
Evaluation Form Detail (score computed, still WAITING_CALCULATION)
   ↓ (Publish)
Published Result View
   ↓ (Close Period once done) → (Lock Period once all forms PUBLISHED/LOCKED and no OPEN feedback)
Evaluation Period Detail (LOCKED)
```

**Employee flow:**
```
Evaluation Form List (own forms only)
   ↓
Evaluation Form Detail → Employee Self-Evaluation Form (WAITING_EMPLOYEE / REOPENED)
   ↓ (Submit)
Evaluation Form Detail (WAITING_MANAGER, read-only for employee)
   ↓ (after manager + HR steps)
Published Result View
   ↓ (Submit Feedback)
Feedback Detail (OPEN, awaiting HR)
   ↓ (if ACCEPTED)
Evaluation Form Detail → Employee Self-Evaluation Form (REOPENED) — loop repeats
```

**Manager flow:**
```
Evaluation Form List (team forms only, scoped by cccd_manager)
   ↓
Evaluation Form Detail → Manager Evaluation Form (WAITING_MANAGER / REOPENED)
   ↓ (Submit)
Evaluation Form Detail (WAITING_CALCULATION, read-only for manager)
```

**HR feedback flow:**
```
Feedback List (all, filterable by trang_thai=OPEN)
   ↓
Feedback Detail
   ↓ (Process: Accept or Reject)
Feedback Detail (ACCEPTED/REJECTED) — if ACCEPTED, linked form flips to REOPENED automatically
```

---

## 4. Screen Specification

### 4.1 Evaluation Template List
- **Purpose:** Let HR pick a template when creating a period; let admin manage templates.
- **Header:** "Evaluation Templates"
- **Breadcrumb:** Evaluation Templates
- **Toolbar:** "New Template" button (admin only)
- **Buttons:** New Template (admin only, hidden for hr)
- **Filters:** none supported by backend (no query params on `GET /evaluation-templates`) — do not add a status filter dropdown that calls a non-existent query param.
- **Search:** client-side only (filter the fetched list by `ten_mau`), since the backend does not accept a search query param.
- **Statistics:** none.
- **Table:** see §8.1.
- **Tabs / Cards / Drawer / Modal / Footer:** none.

### 4.2 Evaluation Template Detail
- **Purpose:** Show template metadata and its criteria/weight breakdown.
- **Header:** template `ten_mau`
- **Breadcrumb:** Evaluation Templates / {ten_mau}
- **Toolbar:** none (no update/delete endpoint exists for templates — only create and read; do not render Edit/Delete buttons here).
- **Buttons:** none.
- **Filters/Search:** none.
- **Statistics:** a small summary card showing "Total weight: 100%", "Criteria count: N", "Requires manager comments: Yes/No" (from `yeu_cau_nhan_xet_quan_ly`).
- **Table:** criteria list — columns `ten_tieu_chi`, `trong_so` (%).
- **Tabs/Cards/Drawer/Modal/Footer:** none.

### 4.3 Create Evaluation Template
- **Purpose:** Define a new scoring template.
- **Header:** "New Evaluation Template"
- **Breadcrumb:** Evaluation Templates / New
- **Toolbar:** none.
- **Buttons:** Save, Cancel.
- **Form:** see §7.1.
- **Footer:** sticky Save/Cancel bar.

### 4.4 Evaluation Period List
- **Purpose:** HR's entry point to manage all periods.
- **Header:** "Evaluation Periods"
- **Breadcrumb:** Evaluation Periods
- **Toolbar:** "New Period" button.
- **Filters:** Status filter (`trang_thai` — the only supported query param on `GET /evaluation-periods`), options = the 7 period statuses (§11.1). No department/date-range filter exists server-side — if desired, implement client-side only.
- **Search:** client-side filter by `ma_ky`/`ten_ky` (no server search param).
- **Statistics:** optional count badges per status computed client-side from the fetched page (no dedicated stats endpoint).
- **Table:** see §8.2.
- **Row action:** click row → Evaluation Period Detail.

### 4.5 Create Evaluation Period
- **Purpose:** Define a new period (code, name, type, dates, template, optional dept/position scope, optional employment-type filter).
- **Header:** "New Evaluation Period"
- **Breadcrumb:** Evaluation Periods / New
- **Buttons:** Save, Cancel.
- **Form:** see §7.2.

### 4.6 Evaluation Period Detail
- **Purpose:** Central control screen for the whole lifecycle of one period.
- **Header:** `ten_ky` + status badge.
- **Breadcrumb:** Evaluation Periods / {ma_ky}
- **Toolbar (buttons vary strictly by `trang_thai`, see §9/§10):**
  - `DRAFT`: Edit, Delete, Generate Employee List.
  - `EMPLOYEE_LIST_CREATED`: Generate Forms (Edit/Delete disabled — backend only allows edit/delete on DRAFT).
  - `FORM_GENERATED`: Open Period.
  - `OPEN`: Close Period.
  - `CLOSED`: Lock Period.
  - `LOCKED`: no actions (fully read-only).
  - `CANCELLED`: reachable in the enum/schema but **no endpoint transitions a period to or from CANCELLED** — treat as a dead/unused status; render if encountered but show no actions.
- **Statistics cards:** Total employees in list, VALID vs INVALID count, forms by status breakdown (WAITING_EMPLOYEE/WAITING_MANAGER/WAITING_CALCULATION/PUBLISHED/REOPENED/LOCKED counts) — all computed client-side from `GET /evaluation-forms?id_ky=`.
- **Tabs:** "Overview" (period fields + scope), "Employee List" (only meaningful once `EMPLOYEE_LIST_CREATED` or later), "Forms" (only meaningful once `FORM_GENERATED` or later).
- **Table (Employee List tab):** see §8.3.
- **Table (Forms tab):** see §8.4 (same shape as Evaluation Form List, pre-filtered to this period).
- **Modal:** confirmation dialogs for Delete/Generate Employee List/Generate Forms/Open/Close/Lock (see §13).
- **Drawer:** none.

### 4.7 Edit Evaluation Period
- Same form as Create (§7.2), pre-filled, only reachable/enabled while `trang_thai === "DRAFT"`. Attempting to navigate here for a non-DRAFT period should redirect back to Detail (backend returns `KY_NOT_DRAFT` if attempted anyway).

### 4.8 Evaluation Form List
- **Purpose:** Browse forms across periods (HR) or within scope (manager/employee).
- **Header:** "Evaluation Forms"
- **Toolbar:** none (no bulk actions exist server-side).
- **Filters:** `id_ky`, `cccd_nv`, `cccd_manager`, `trang_thai` — the exact 4 query params `GET /evaluation-forms` accepts. Note: for a manager caller, the backend **overrides** `cccd_manager` to the caller's own cccd regardless of what's passed; for a plain employee, it overrides `cccd_nv` similarly. The UI should still let HR use these filters freely, but should not expose a "view another manager's team" option to a manager-role user — it will silently be ignored server-side, so hide it rather than let it silently fail.
- **Search:** client-side by employee name (`ten_nhan_vien`, present in list response).
- **Statistics:** status breakdown cards (client-side aggregation).
- **Table:** see §8.4.

### 4.9 Evaluation Form Detail
- **Purpose:** One screen, several render modes based on `trang_thai` + caller's relationship to the form:
  - Viewer is the owning employee **and** `trang_thai` in `[WAITING_EMPLOYEE, REOPENED]` → render Self-Evaluation Form (editable).
  - Viewer is the owning employee, any other status → render read-only detail (+ Feedback CTA if `PUBLISHED`).
  - Viewer is the assigned manager **and** `trang_thai` in `[WAITING_MANAGER, REOPENED]` → render Manager Evaluation Form (editable). Note: `REOPENED` is reachable by **both** self- and manager-evaluate per the service logic — the actual next actor is whichever hasn't re-submitted since reopen; the UI cannot distinguish this from `trang_thai` alone, so both the employee and manager evaluation forms should be independently offered while `REOPENED`, each gated by ownership, and each transitions the status forward according to which endpoint is called (self-evaluate submit → `WAITING_MANAGER`; manager-evaluate submit → `WAITING_CALCULATION`) exactly as it does from a fresh form.
  - Viewer is the assigned manager, any other status → read-only detail.
  - Viewer is HR/privileged and `trang_thai === WAITING_CALCULATION` → read-only detail + Calculate button (and Publish button once `diem_cuoi_cung` is populated).
  - Viewer is HR/privileged, any other status → read-only detail.
- **Header:** employee name + status badge + rating badge (once calculated).
- **Breadcrumb:** Evaluation Forms / {ten_nhan_vien}
- **Statistics:** score summary card (final score, rating, P2 max, P2 actual) — only populated once `diem_cuoi_cung` is non-null.
- **Table:** criteria scoring table, see §8.5.
- **Buttons:** contextual — Save Draft / Submit (self/manager evaluate), Calculate, Publish (HR), Reopen (HR, manual override even outside the feedback flow, since `POST /:id/reopen` has no precondition beyond `PUBLISHED`), Submit Feedback (employee, only when `PUBLISHED`).
- **Modal:** Submit confirmation (irreversible — locks the section), Feedback submission modal, Reopen confirmation.

### 4.10 Feedback List
- **Purpose:** HR triage queue; employee's own feedback history.
- **Filters:** `id_phieu`, `cccd_nv`, `trang_thai` — the exact 3 query params `GET /feedback` accepts. For non-privileged callers, `cccd_nv` is server-side overridden to the caller regardless of input — hide that filter control for employee-role users.
- **Table:** see §8.6.

### 4.11 Feedback Detail
- **Purpose:** Full feedback record + resolution.
- **Buttons:** Process (Accept/Reject) — HR only, only while `trang_thai === "OPEN"`.
- **Modal:** Process Feedback dialog (§13).

---

## 5. API Integration

Base path: `/api`. All endpoints require `Authorization: Bearer <JWT>` (`verifyToken`) except none — every route in this module requires authentication; there is no public endpoint.

| Screen | Endpoint | Method | When called | Request | Response | Error | Loading | Refresh | React Query key/strategy |
|---|---|---|---|---|---|---|---|---|---|
| Framework List | `/khung-nang-luc` | GET | on mount, on filter change | query `id_pb?,id_chuc_vu?,trang_thai?` | `{success,data:[KhungNangLucResponse]}` | 401/403 | skeleton rows | refetch on filter change | `["khung-nang-luc", filters]`, staleTime 5min |
| Framework Detail | `/khung-nang-luc/:id` | GET | on mount | — | `{success,data:KhungNangLucResponse}` | 400 `NOT_FOUND` | skeleton | invalidate after update | `["khung-nang-luc", id]` |
| Create Framework | `/khung-nang-luc` | POST | on Save | `{id_pb,id_chuc_vu,tieu_chi:[{id_tieu_chi,trong_so}]}` | 201 `{success,message,data}` | `PHONG_BAN_NOT_FOUND`/`CHUC_VU_NOT_FOUND`/`KHUNG_ALREADY_EXISTS`/validation (weights not summing to 100, duplicate tiêu chí) | button spinner | invalidate `["khung-nang-luc"]`, navigate to detail | mutation |
| Update Framework | `/khung-nang-luc/:id` | PUT | on Save | `{trang_thai?,tieu_chi?}` (partial) | 200 `{success,message,data}` | `NOT_FOUND`/validation (same as create when `tieu_chi` supplied) | button spinner | invalidate `["khung-nang-luc", id]`, `["khung-nang-luc"]` | mutation |
| Delete Framework | `/khung-nang-luc/:id` | DELETE | on confirm dialog | — | 200 `{success,message}` | `NOT_FOUND` | dialog spinner | invalidate `["khung-nang-luc"]`, navigate to list | mutation |
| Template List | `/evaluation-templates` | GET | on mount | — | `{success,data:[MauResponse]}` | 401/403 | skeleton rows | manual refetch button | `["templates"]`, staleTime 5min (templates change rarely) |
| Template Detail | `/evaluation-templates/:id` | GET | on mount | — | `{success,data:MauResponse}` | 404→`NOT_FOUND` | skeleton | on template edit elsewhere (n/a, no edit endpoint) | `["templates", id]` |
| Create Template | `/evaluation-templates` | POST | on Save | `CreateEvaluationTemplateDto` | `{success,message,data}` 201 | 400 `DUPLICATE_ID`/`DUPLICATE_NAME`/`TIEU_CHI_NOT_FOUND`/validation | button spinner | invalidate `["templates"]` on success | mutation, `onSuccess: invalidateQueries(["templates"])` |
| Period List | `/evaluation-periods` | GET | on mount, on status filter change | query `trang_thai?` | `{success,data:[KyResponse]}` | 401/403 | skeleton rows | refetch on filter change, on window focus | `["periods", {trang_thai}]`, staleTime 30s |
| Period Detail | `/evaluation-periods/:id` | GET | on mount, after any lifecycle action | — | `{success,data:KyResponse}` | 404 `NOT_FOUND` | skeleton | invalidate after generate-list/generate-forms/open/close/lock/update | `["periods", id]` |
| Create Period | `/evaluation-periods` | POST | on Save | `CreateEvaluationPeriodDto` | 201 `{success,message,data}` | `DUPLICATE_MA_KY`/`MAU_NOT_FOUND`/`MAU_NOT_ACTIVE`/`PHONG_BAN_NOT_FOUND`/`CHUC_VU_NOT_FOUND`/validation | button spinner | invalidate `["periods"]`, navigate to detail | mutation |
| Edit Period | `/evaluation-periods/:id` | PUT | on Save (DRAFT only) | `UpdateEvaluationPeriodDto` (partial) | 200 | `KY_NOT_DRAFT`/`DUPLICATE_MA_KY`/`MAU_NOT_FOUND`/`MAU_NOT_ACTIVE`/`PHONG_BAN_NOT_FOUND`/`CHUC_VU_NOT_FOUND`/validation | button spinner | invalidate `["periods", id]` and `["periods"]` | mutation |
| Delete Period | `/evaluation-periods/:id` | DELETE | on confirm dialog | — | 200 `{success,message}` | `KY_NOT_DRAFT`/`NOT_FOUND` | dialog spinner | invalidate `["periods"]`, navigate to list | mutation |
| Generate Employee List | `/evaluation-periods/:id/generate-employee-list` | POST | on confirm | — (no body) | 200 `{success,message,data:{ky,danh_sach_nhan_vien}}` | `KY_INVALID_TRANSITION`/`NOT_FOUND`/`KHUNG_NANG_LUC_MISSING` (response also includes `missing:[{id_pb,id_chuc_vu,ten_chuc_vu}]` — surface this list to HR so they know which frameworks to create) | button spinner + full-panel loading (can be slow: scans all in-scope employees) | invalidate `["periods", id]` | mutation |
| Generate Forms | `/evaluation-periods/:id/generate-forms` | POST | on confirm | — | 200 `{success,message,data:KyResponse}` | `KY_INVALID_TRANSITION`/`NO_VALID_EMPLOYEES`/`NOT_FOUND` | button spinner | invalidate `["periods", id]`, `["forms",{id_ky:id}]` | mutation |
| Open Period | `/evaluation-periods/:id/open` | POST | on confirm | — | 200 | `KY_INVALID_TRANSITION` | button spinner | invalidate `["periods", id]` | mutation |
| Close Period | `/evaluation-periods/:id/close` | POST | on confirm | — | 200 | `KY_INVALID_TRANSITION` | button spinner | invalidate `["periods", id]` | mutation |
| Lock Period | `/evaluation-periods/:id/lock` | POST | on confirm | — | 200 | `KY_INVALID_TRANSITION`/`FORMS_NOT_READY`/`FEEDBACK_PENDING` | button spinner | invalidate `["periods", id]` | mutation |
| Form List | `/evaluation-forms` | GET | on mount, on filter change | query `id_ky?,cccd_nv?,cccd_manager?,trang_thai?` | `{success,data:[PhieuListResponse]}` (no `chi_tiet`/`phan_hoi`) | 401/403 | skeleton rows | refetch on filter change/focus | `["forms", filters]`, staleTime 30s |
| Form Detail | `/evaluation-forms/:id` | GET | on mount, after any mutation on this form | — | `{success,data:PhieuDetailResponse}` (includes `chi_tiet`,`phan_hoi`) | 404 `NOT_FOUND`, 403 `SCOPE_DENIED` | skeleton | invalidate after self-evaluate/manager-evaluate/calculate/publish/reopen/feedback | `["forms", id]` |
| Self Evaluate (draft) | `/evaluation-forms/:id/self-evaluate` | POST | on "Save Draft" | `SelfEvaluateDto {scores, submit:false}` | 200 | `NOT_FOUND`/`SCOPE_DENIED`/`INVALID_STATUS`/validation | button spinner, autosave optional (debounced) but not required by backend | invalidate `["forms", id]` | mutation, no optimistic update (server recomputes) |
| Self Evaluate (submit) | `/evaluation-forms/:id/self-evaluate` | POST | on "Submit" (with confirm) | `SelfEvaluateDto {scores, submit:true}` | 200, `trang_thai→WAITING_MANAGER` | + `SCORE_INCOMPLETE` | button spinner | invalidate `["forms", id]`, `["forms"]` | mutation |
| Manager Evaluate (draft/submit) | `/evaluation-forms/:id/manager-evaluate` | POST | same pattern as above | `ManagerEvaluateDto {scores, submit}` | 200, submit→`WAITING_CALCULATION` | `NOT_FOUND`/`SCOPE_DENIED`/`INVALID_STATUS`/`SCORE_INCOMPLETE`/`COMMENT_REQUIRED`/validation | button spinner | invalidate `["forms", id]`, `["forms"]` | mutation |
| Calculate | `/evaluation-forms/:id/calculate` | POST | on "Calculate" click (HR) | — | 200, `diem_cuoi_cung`/`xep_loai`/`luong_p2_thuc_nhan` populated | `NOT_FOUND`/`INVALID_STATUS`/`SCORE_INCOMPLETE` | button spinner | invalidate `["forms", id]` | mutation |
| Publish | `/evaluation-forms/:id/publish` | POST | on "Publish" click (HR) | — | 200, `trang_thai→PUBLISHED` | `NOT_FOUND`/`INVALID_STATUS`/`NOT_CALCULATED` | button spinner | invalidate `["forms", id]`, `["forms"]`, `["periods", id_ky]` | mutation |
| Reopen | `/evaluation-forms/:id/reopen` | POST | on "Reopen" click (HR) or auto-nav after Accept Feedback | — | 200, `trang_thai→REOPENED`, `reopen_count+1` | `NOT_FOUND`/`INVALID_STATUS` | button spinner | invalidate `["forms", id]`, `["forms"]` | mutation |
| Submit Feedback | `/feedback` | POST | on feedback modal submit | `CreateFeedbackDto` | 201 `{success,message,data}` | `NOT_FOUND`/`SCOPE_DENIED`/`INVALID_STATUS`/validation | modal button spinner | invalidate `["feedback"]`, close modal | mutation |
| Feedback List | `/feedback` | GET | on mount, on filter change | query `id_phieu?,cccd_nv?,trang_thai?` | `{success,data:[FeedbackResponse]}` | 401/403 | skeleton rows | refetch on filter/focus | `["feedback", filters]`, staleTime 30s |
| Feedback Detail | `/feedback/:id` | GET | on mount | — | `{success,data:FeedbackResponse}` | 404/`SCOPE_DENIED` | skeleton | invalidate after process | `["feedback", id]` |
| Process Feedback | `/feedback/:id/process` | PUT | on Accept/Reject confirm | `ProcessFeedbackDto` | 200 | `NOT_FOUND`/`INVALID_STATUS`/`PHIEU_NOT_PUBLISHED`/validation | dialog spinner | invalidate `["feedback", id]`, `["feedback"]`, `["forms", id_phieu]` | mutation |

**Global error handling:** any 401 response body `{error:"..."}` (middleware-layer, before controller) must trigger a session-expired redirect to login — this shape is distinct from every other error in this module and must be detected by status code, not by body shape parsing, since the `{error}` vs `{success:false,message}` bodies differ. A 403 can come from either layer (`authorizeRole` middleware `{error}` for role-mismatch, or `SCOPE_DENIED` controller error `{success:false,message}` for ownership-mismatch) — the UI should distinguish "you don't have this role" (redirect/hide feature) from "this isn't your data" (inline error message), by checking whether the body has `error` or `message`.

---

## 6. Component List

- **SearchBar** — client-side filter input (templates/forms/feedback name search, since no server search param exists).
- **StatusBadge** — renders any of the 4 status enums with fixed color mapping (§11).
- **RatingBadge** — renders `xep_loai` (Excellent/Good/Pass/Need Improvement) with fixed color mapping (§11.4).
- **ActionMenu** — per-row overflow menu (Period List: View/Edit/Delete; Feedback List: View).
- **ConfirmationDialog** — generic confirm/cancel, used by all irreversible-action modals (§13).
- **EvaluationScoreCard** — one criterion row: name, weight, max score, score input, comment input; used identically in Self-Evaluation and Manager-Evaluation forms.
- **EmployeeCard** — avatar/name/department/position summary, used in Employee List panel and Form Detail header.
- **ScoreSummaryCard** — final score, rating badge, P2 max vs P2 actual, shown on Published Result View.
- **ProgressCard** — period lifecycle stepper (DRAFT→…→LOCKED) shown on Period Detail header.
- **PermissionWrapper** — conditionally renders children based on role + ownership check (mirrors `isPrivilegedRole`/`isDepartmentManager`/ownership logic — see §10).
- **DataTable** — shared paginated/sortable table shell used by every table in §8 (client-side pagination/sort/filter, since no backend list endpoint in this module supports `page`/`limit`/`sort` query params — confirmed absent from all route definitions).
- **CriteriaWeightEditor** — repeating field group for Template creation (§7.1), enforces sum-to-100 validation.
- **ScopePicker** — multi-select department + multi-select position control for Period creation/edit.
- **StatusTimeline** — chronological list of the form's timestamp fields (`employee_submitted_at`, `manager_submitted_at`, `calculated_at`, `published_at`, `reopened_at`, `locked_at`) for audit visibility on Form Detail.

---

## 7. Form Contract

### 7.1 Create Evaluation Template (`CreateEvaluationTemplateDto`)

| Field | Component | Validation | Placeholder | Required | Disabled Condition | Default | Error Message |
|---|---|---|---|---|---|---|---|
| `id` | Text input | non-empty, ≤10 chars, `^[A-Z0-9_]+$` | "e.g. MAU01" | Yes | never | — | "Mã mẫu đánh giá không được để trống" / "...không được vượt quá 10 ký tự" / "...chỉ được chứa chữ in hoa, số và dấu gạch dưới" |
| `ten_mau` | Text input | non-empty, ≤150 chars | "Template name" | Yes | never | — | "Tên mẫu đánh giá không được để trống" / "...không được vượt quá 150 ký tự" |
| `mo_ta` | Textarea | none (optional, Text column) | "Description (optional)" | No | never | null | — |
| `yeu_cau_nhan_xet_quan_ly` | Toggle/checkbox | boolean | — | No | never | false | — |
| `tieu_chi[]` (repeating group) | CriteriaWeightEditor | array non-empty; each `id_tieu_chi` validated as Id (≤10 chars, `^[A-Z0-9_]+$`), no duplicate criterion in the same template; each `trong_so` numeric 0–100; **sum of all `trong_so` must equal exactly 100** (±0.001 tolerance) | — | Yes (≥1 row) | never | 1 empty row | "Danh sách tiêu chí của mẫu không được để trống" / "Mã tiêu chí không được để trống" / "Một tiêu chí chỉ được cấu hình một lần trong mẫu" / "Trọng số phải nằm trong khoảng 0 đến 100" / "Tổng trọng số tiêu chí của mẫu phải bằng 100" |

Note: there is no template **update** endpoint — do not build an Edit Template form; templates are create-then-immutable via this API surface.

### 7.2 Create / Edit Evaluation Period (`CreateEvaluationPeriodDto` / `UpdateEvaluationPeriodDto`)

| Field | Component | Validation | Placeholder | Required | Disabled Condition | Default | Error Message |
|---|---|---|---|---|---|---|---|
| `ma_ky` | Text input | non-empty, ≤30 chars (no charset restriction — Vietnamese/mixed characters allowed) | "Period code" | Yes | Edit form: enabled (server checks duplicate excluding self) | — | "Mã kỳ đánh giá không được để trống" / "...không được vượt quá 30 ký tự" / (on save) "Mã kỳ đánh giá đã tồn tại" |
| `ten_ky` | Text input | non-empty, ≤150 chars | "Period name" | Yes | never | — | "Tên kỳ đánh giá không được để trống" / "...không được vượt quá 150 ký tự" |
| `loai_ky` | Text input or select (free text server-side; no enum for this field) | non-empty (no explicit max-length check by validation despite VarChar(20) column — client should still soft-cap at 20 to avoid a raw DB error) | "e.g. Quarterly, Annual" | Yes | never | — | "Loại kỳ đánh giá không được để trống" |
| `id_mau` | Select (from Template List) | Id format, ≤10 chars; server also checks template exists and `trang_thai === "hoat_dong"` | "Select template" | Yes | Edit form: enabled | — | "Mã mẫu đánh giá không được để trống" / format error / (on save) "Mẫu đánh giá không tồn tại" / "Mẫu đánh giá đang không hoạt động" |
| `ngay_bat_dau` | Date picker | required, `YYYY-MM-DD`; must be strictly before `ngay_ket_thuc` | — | Yes | never | — | "Ngày bắt đầu không được để trống" / "...phải có định dạng YYYY-MM-DD" / "...không hợp lệ" |
| `ngay_ket_thuc` | Date picker | required, `YYYY-MM-DD`; must be strictly after `ngay_bat_dau` | — | Yes | never | — | "Ngày kết thúc phải lớn hơn ngày bắt đầu" (same format errors as above) |
| `loai_hop_dong` | Select (employment/contract type, free text — no enum endpoint backs this; populate options from whatever values exist in HR's contract-type reference data elsewhere in the app) | optional | "All contract types" | No | never | null (= no filter, all types included) | — |
| `id_phong_ban[]` | Multi-select (ScopePicker) | optional array; each id ≤5 chars, no charset restriction (loosened validator — see below); server verifies all ids exist | "All departments" | No | never | [] (= no department restriction) | "Danh sách phòng ban phải là mảng" / (on save) "Phòng ban không tồn tại" |
| `id_chuc_vu[]` | Multi-select (ScopePicker) | optional array; each id ≤5 chars, no charset restriction; server verifies all ids exist | "All positions" | No | never | [] | "Danh sách chức vụ phải là mảng" / (on save) "Chức vụ không tồn tại" |

Important UI note: `id_phong_ban`/`id_chuc_vu` use a looser reference-id validator (non-empty + max length only) specifically because real department codes can contain non-ASCII characters (e.g. "BGĐ") — do not add a client-side uppercase-alphanumeric pattern restriction on these two fields, unlike `id`/`id_tieu_chi` elsewhere which do enforce `^[A-Z0-9_]+$`.

**Edit-mode-only behavior:** the Edit form must only be reachable/submittable while the period's `trang_thai === "DRAFT"`; all fields above are otherwise identical between create and edit, sent as a partial body (only changed fields need to be sent; the backend fills unset fields from the existing record).

### 7.3 Self-Evaluate / Manager-Evaluate (`SelfEvaluateDto` / `ManagerEvaluateDto`)

Both share the identical shape and validation:

| Field | Component | Validation | Placeholder | Required | Disabled Condition | Default | Error Message |
|---|---|---|---|---|---|---|---|
| `scores[]` (one EvaluationScoreCard per template criterion) | repeating group | array non-empty; each `id_tieu_chi` matches a criterion on the form (unrecognized ids are **silently ignored server-side**, not rejected — client should only ever send ids that exist on the form); no duplicate criterion per submission | — | Yes (≥1 entry) | — | pre-filled from existing `chi_tiet` scores if present (draft resume) | "Danh sách điểm tự đánh giá không được để trống" (self) / "Danh sách điểm quản lý đánh giá không được để trống" (manager) / "Một tiêu chí chỉ được chấm một lần" |
| `scores[].diem` | Number input (0–10, since `diem_toi_da_snapshot` is always 10) | server does not itself range-validate `diem` beyond `Number(...)` coercion — client **must** enforce 0–10 defensively since the backend will accept any number and it will corrupt the score formula | "0-10" | Yes per row (only for rows being scored) | — | — | client-side only: "Score must be between 0 and 10" |
| `scores[].nhan_xet` | Textarea | optional per-criterion, **except**: on manager-evaluate submit, if the template's `yeu_cau_nhan_xet_quan_ly` is true, every scored row must have non-empty `nhan_xet` | "Comments (optional)" or "Comments (required)" depending on template flag | Conditionally required (manager form only, when template flag is set) | — | pre-filled from existing value if present | "Cần nhập nhận xét cho tất cả tiêu chí theo cấu hình mẫu đánh giá" (`COMMENT_REQUIRED`) |
| `submit` | Two buttons: "Save Draft" (`submit:false`) vs "Submit" (`submit:true`) | when `submit:true`: **every** criterion on the form must have a score present, or `SCORE_INCOMPLETE` is thrown | — | — | "Submit" disabled until at least one score is entered; a full-completeness check before enabling Submit is a client-side nicety but the server is the actual authority — always handle `SCORE_INCOMPLETE` even if client-side pre-check passes | draft (`false`) is the low-friction default action | "Cần chấm đủ điểm cho tất cả tiêu chí" (`SCORE_INCOMPLETE`) |

**Form-level disabled condition:** the entire self-evaluate form is disabled/read-only unless `trang_thai` is `WAITING_EMPLOYEE` or `REOPENED` AND the viewer's `cccd === form.cccd_nv`. The manager-evaluate form is disabled/read-only unless `trang_thai` is `WAITING_MANAGER` or `REOPENED` AND the viewer's `cccd === form.cccd_manager`.

### 7.4 Calculate / Publish / Reopen (`CalculateDto` / `PublishDto` / `ReopenDto`)

These three actions take **no request body** — they are POST-with-no-payload endpoints. Do not render a form; render a confirmation dialog only (§13). Disabled conditions:
- Calculate: disabled unless `trang_thai === "WAITING_CALCULATION"`.
- Publish: disabled unless `trang_thai === "WAITING_CALCULATION"` **and** `diem_cuoi_cung` is not null (i.e. Calculate has already run — the UI should force Calculate before enabling Publish, matching that the backend rejects Publish with `NOT_CALCULATED` otherwise).
- Reopen: disabled unless `trang_thai === "PUBLISHED"`.

### 7.5 Submit Feedback (`CreateFeedbackDto`)

| Field | Component | Validation | Placeholder | Required | Disabled Condition | Default | Error Message |
|---|---|---|---|---|---|---|---|
| `id_phieu` | Hidden field (pre-filled from context) | Id format, ≤20 chars | — | Yes | always disabled/hidden (not user-editable) | current form's id | "Mã phiếu đánh giá không được để trống" |
| `ly_do` | Textarea | non-empty | "Explain why you're contesting this result" | Yes | never | — | "Lý do phản hồi không được để trống" |
| `attachment` | Text input (URL/path — **not a file upload widget**, since the backend stores this as a plain string field with no upload endpoint anywhere in the codebase) | optional, ≤500 chars | "Link to supporting document (optional)" | No | never | null | "Đường dẫn đính kèm không được vượt quá 500 ký tự" |

Modal only enabled when the form's `trang_thai === "PUBLISHED"` (matches server's `INVALID_STATUS` guard).

### 7.6 Process Feedback (`ProcessFeedbackDto`)

| Field | Component | Validation | Placeholder | Required | Disabled Condition | Default | Error Message |
|---|---|---|---|---|---|---|---|
| `decision` | Two buttons: "Accept" / "Reject" (maps to `ACCEPTED`/`REJECTED`) | must be exactly `"ACCEPTED"` or `"REJECTED"` | — | Yes | disabled unless feedback `trang_thai === "OPEN"` | — | "Quyết định xử lý phản hồi phải là ACCEPTED hoặc REJECTED" |
| `phan_hoi_xu_ly` | Textarea | non-empty | "Resolution notes" | Yes | same as above | — | "Nội dung phản hồi xử lý không được để trống" |

Special business rule: if `decision === "ACCEPTED"`, the backend additionally requires the linked form to currently be `PUBLISHED` (`PHIEU_NOT_PUBLISHED` if not — this can only realistically happen if the form was independently reopened/changed between the feedback being filed and HR processing it). Surface this as a business-error toast, not a form validation error, since it isn't something the HR user can fix by editing this form — they must go check the form's current state instead.

---

## 8. Table Contract

### 8.1 Evaluation Template List
- **Columns:** `id`, `ten_mau`, `mo_ta` (truncated), `yeu_cau_nhan_xet_quan_ly` (Yes/No), `trang_thai`, `created_at`.
- **Sorting:** client-side only (no server sort param).
- **Filtering:** none server-side.
- **Searching:** client-side by `ten_mau`.
- **Pagination:** client-side (backend returns the full unpaginated array from `GET /evaluation-templates` — no `page`/`limit` params exist).
- **Sticky header:** yes.
- **Column widths:** `id` 100px, `ten_mau` flexible/min 200px, `mo_ta` flexible, `yeu_cau_nhan_xet_quan_ly` 140px, `trang_thai` 120px, `created_at` 160px.
- **Responsive:** collapse `mo_ta`/`created_at` into an expandable row detail on mobile.
- **Status badge:** on `trang_thai` (template active/inactive — literal DB value, not a shared enum; see §11 note).
- **Action menu:** View only.

### 8.2 Evaluation Period List
- **Columns:** `ma_ky`, `ten_ky`, `loai_ky`, `ngay_bat_dau`, `ngay_ket_thuc`, `trang_thai`, `mau.ten_mau`, `created_at`.
- **Sorting:** client-side (server always returns ordered by `ngay_bat_dau desc, id desc` regardless of any client sort — client-side re-sort is safe since the full filtered set is returned in one call).
- **Filtering:** server-side `trang_thai` (dropdown of the 7 enum values), everything else client-side.
- **Searching:** client-side by `ma_ky`/`ten_ky`.
- **Pagination:** client-side (no pagination params on this endpoint).
- **Sticky header:** yes.
- **Column widths:** `ma_ky` 140px, `ten_ky` flexible/min 220px, `loai_ky` 120px, dates 110px each, `trang_thai` 140px, `mau.ten_mau` 160px, `created_at` 160px.
- **Responsive:** on tablet/mobile, collapse to card list (period code + name + status badge + dates), tap to expand full row.
- **Status badge:** `trang_thai` (§11.1 colors).
- **Action menu:** View, Edit (DRAFT only), Delete (DRAFT only).

### 8.3 Generated Employee List (period detail tab)
- **Columns:** `cccd_nv`, `ten_nhan_vien`, `id_pb_snapshot`, `id_chuc_vu_snapshot`, `chuc_danh_snapshot`, `cccd_manager_snapshot`, `trang_thai`.
- **Sorting/Filtering/Searching:** client-side only (single bulk fetch from the period-detail nested `danh_sach_nhan_vien`, or refetched via period detail — no dedicated paginated list endpoint).
- **Pagination:** client-side.
- **Sticky header:** yes.
- **Column widths:** `cccd_nv` 130px, `ten_nhan_vien` flexible, dept/position 120px each, `chuc_danh_snapshot` 160px, `cccd_manager_snapshot` 130px, `trang_thai` 100px.
- **Responsive:** card list on mobile.
- **Status badge:** `trang_thai` — VALID (green), INVALID (red), with a tooltip on INVALID rows explaining "No manager could be resolved for this employee's department" (since that's the only reason the service ever marks a row INVALID).
- **Action menu:** none (read-only snapshot; no per-row action exists — you cannot manually fix an INVALID row through this API, only regenerate the whole list, which itself isn't exposed as "regenerate", only as the original one-shot generate while still DRAFT... actually generate-employee-list can only be called from DRAFT, so a period stuck with INVALID rows past DRAFT cannot be regenerated at all through this API. Flag this to the user as a known backend limitation rather than building a "fix and regenerate" UI that has no endpoint to call).

### 8.4 Evaluation Form List
- **Columns:** `id`, `ten_ky`, `ten_nhan_vien`, `nhan_vien_phong_ban`, `nhan_vien_chuc_vu`, `ten_manager`, `trang_thai`, `diem_cuoi_cung`, `xep_loai`, `luong_p2_thuc_nhan`.
- **Sorting:** client-side (server orders by `id_ky desc, created_at desc`).
- **Filtering:** server-side `id_ky`, `cccd_nv`, `cccd_manager`, `trang_thai`; client-side for anything else (e.g. rating).
- **Searching:** client-side by `ten_nhan_vien`.
- **Pagination:** client-side.
- **Sticky header:** yes.
- **Column widths:** `id` 140px, `ten_ky` 160px, `ten_nhan_vien` flexible/min 160px, dept/position 120px each, `ten_manager` 140px, `trang_thai` 140px, `diem_cuoi_cung` 100px, `xep_loai` 130px, `luong_p2_thuc_nhan` 130px (currency-formatted).
- **Responsive:** card list on mobile (name + status + score prominent, rest in expandable detail).
- **Status badge:** `trang_thai` (§11.2 colors) + `xep_loai` rating badge (§11.4) shown together when both present.
- **Action menu:** View (navigates to Form Detail; the detail screen itself gates further actions by role/status per §4.9).

### 8.5 Criteria Scoring Table (Form Detail)
- **Columns:** `ten_tieu_chi_snapshot`, `trong_so_snapshot` (%), `diem_toi_da_snapshot`, `diem_tu_danh_gia`, `nhan_xet_tu_danh_gia`, `diem_quan_ly`, `nhan_xet_quan_ly`.
- **Sorting:** none (fixed template order).
- **Filtering/Searching:** none (small, fixed-size list per form).
- **Pagination:** none (render all rows — templates are small, weight-bounded lists).
- **Sticky header:** optional (only relevant if a template has many criteria).
- **Column widths:** name flexible/min 200px, weight 90px, max score 90px, self score 90px, self comment flexible, manager score 90px, manager comment flexible.
- **Responsive:** stack self/manager columns as sub-rows on mobile.
- **Status badge:** none (this is criteria detail, not status-bearing).
- **Action menu:** none — inline-editable cells replace this when in Self/Manager-Evaluate edit mode.

### 8.6 Feedback List
- **Columns:** `id`, `id_phieu`, `cccd_nv`, `ly_do` (truncated), `trang_thai`, `created_at`, `resolved_at`.
- **Sorting:** client-side (server orders by `created_at desc`).
- **Filtering:** server-side `id_phieu`, `cccd_nv`, `trang_thai`.
- **Searching:** client-side by `ly_do` text.
- **Pagination:** client-side.
- **Sticky header:** yes.
- **Column widths:** `id` 140px, `id_phieu` 140px, `cccd_nv` 130px, `ly_do` flexible, `trang_thai` 110px, dates 150px each.
- **Responsive:** card list on mobile.
- **Status badge:** `trang_thai` (§11.3 colors).
- **Action menu:** View, Process (HR, OPEN only).

---

## 9. User Actions

| Action | Endpoint | Actor | Preconditions | Result |
|---|---|---|---|---|
| Create Template | `POST /evaluation-templates` | admin | unique id/name, criteria weights sum to 100, all criteria ids exist | New template, `trang_thai: "hoat_dong"` |
| Create Period | `POST /evaluation-periods` | hr | unique `ma_ky`, template exists & active, scope ids exist, valid date range | Period in `DRAFT` |
| Update Period | `PUT /evaluation-periods/:id` | hr | period is `DRAFT` | Fields updated |
| Delete Period | `DELETE /evaluation-periods/:id` | hr | period is `DRAFT` | Hard-deleted (not soft-delete) |
| Generate Employee List | `POST /evaluation-periods/:id/generate-employee-list` | hr | period is `DRAFT` | Snapshots in-scope active employees + resolved manager; period → `EMPLOYEE_LIST_CREATED` |
| Generate Forms | `POST /evaluation-periods/:id/generate-forms` | hr | period is `EMPLOYEE_LIST_CREATED`; ≥1 `VALID` row | Creates one form per VALID employee with snapshotted criteria/salary; period → `FORM_GENERATED` |
| Open Period | `POST /evaluation-periods/:id/open` | hr | period is `FORM_GENERATED` | period → `OPEN` |
| Close Period | `POST /evaluation-periods/:id/close` | hr | period is `OPEN` | period → `CLOSED` |
| Lock Period | `POST /evaluation-periods/:id/lock` | hr | period is `CLOSED`; every form `PUBLISHED` or `LOCKED`; no feedback `OPEN` | All forms → `LOCKED`; period → `LOCKED` |
| Self Evaluate | `POST /evaluation-forms/:id/self-evaluate` | employee (owner) | form is `WAITING_EMPLOYEE`/`REOPENED` | Draft: scores saved, no status change. Submit: all criteria scored → form → `WAITING_MANAGER` |
| Manager Evaluate | `POST /evaluation-forms/:id/manager-evaluate` | manager (assigned) | form is `WAITING_MANAGER`/`REOPENED` | Draft: scores saved. Submit: all criteria scored (+ comments if template requires) → form → `WAITING_CALCULATION` |
| Calculate | `POST /evaluation-forms/:id/calculate` | hr | form is `WAITING_CALCULATION` | Computes `diem_cuoi_cung`/`xep_loai`/`luong_p2_thuc_nhan`; status unchanged |
| Publish | `POST /evaluation-forms/:id/publish` | hr | form is `WAITING_CALCULATION` and calculated | form → `PUBLISHED` |
| Reopen | `POST /evaluation-forms/:id/reopen` | hr | form is `PUBLISHED` | form → `REOPENED`, `reopen_count += 1` |
| Submit Feedback | `POST /feedback` | employee (owner) | related form is `PUBLISHED` | New feedback, `trang_thai: "OPEN"` |
| Process Feedback | `PUT /feedback/:id/process` | hr | feedback is `OPEN`; if accepting, related form must currently be `PUBLISHED` | feedback → `ACCEPTED`/`REJECTED`; if accepted, form is also reopened in the same transaction |

---

## 10. Permission Matrix

Roles as evaluated by the backend: **HR** (`authorizeRole("hr")`), **Manager** (assigned `cccd_manager` on the specific form/team — evaluated by ownership, not by role string alone; the manager-evaluate route additionally accepts `admin`/`hr`/`giám đốc`/`director`/`board`/`trưởng phòng` role strings, but the *scoping logic* (`isDepartmentManager`) only special-cases the "trưởng phòng" role for view-scoping — treat "Manager" below as "logged-in trưởng phòng viewing their own team's forms"), **Employee** (ownership by `cccd`).

| Button / Action | HR — Can View | HR — Can Click | Manager — Can View | Manager — Can Click | Employee — Can View | Employee — Can Click |
|---|---|---|---|---|---|---|
| View Competency Frameworks | Visible (`admin, hr`) | — | Hidden | Hidden | Hidden | Hidden |
| Create/Edit/Delete Competency Framework | Hidden (view-only, admin-only to mutate) | Hidden for hr | Hidden | Hidden | Hidden | Hidden |
| New Template | Hidden (admin-only, hr can't create) | Hidden for hr | Hidden | Hidden | Hidden | Hidden |
| New Period | Visible | Enabled | Hidden | Hidden | Hidden | Hidden |
| Edit Period | Visible (DRAFT only) | Enabled if DRAFT, else Disabled | Hidden | Hidden | Hidden | Hidden |
| Delete Period | Visible (DRAFT only) | Enabled if DRAFT, else Disabled | Hidden | Hidden | Hidden | Hidden |
| Generate Employee List | Visible | Enabled if DRAFT | Hidden | Hidden | Hidden | Hidden |
| Generate Forms | Visible | Enabled if EMPLOYEE_LIST_CREATED | Hidden | Hidden | Hidden | Hidden |
| Open/Close/Lock Period | Visible | Enabled per status (§9) | Hidden | Hidden | Hidden | Hidden |
| View Evaluation Forms (own team) | Visible (all forms) | Enabled | Visible (own team only, server-forced filter) | Enabled | Hidden (see own only) | — |
| View Evaluation Forms (own) | Visible (all) | Enabled | Visible if is the assigned manager | Enabled | Visible (own only, server-forced filter) | Enabled |
| Self-Evaluate Save/Submit | Visible read-only | Disabled (not the owner) | Hidden (not applicable) | Hidden | Visible if owner & status WAITING_EMPLOYEE/REOPENED | Enabled if owner & correct status |
| Manager-Evaluate Save/Submit | Visible read-only | Disabled (not the assigned manager) | Visible if assigned manager | Enabled if status WAITING_MANAGER/REOPENED | Hidden | Hidden |
| Calculate | Visible | Enabled if WAITING_CALCULATION | Visible read-only | Disabled | Visible read-only (once available) | Disabled |
| Publish | Visible | Enabled if calculated | Visible read-only | Disabled | Visible read-only | Disabled |
| Reopen | Visible | Enabled if PUBLISHED | Visible read-only | Disabled | Visible read-only | Disabled |
| Submit Feedback | Hidden (not the employee) | Hidden | Hidden | Hidden | Visible if own form is PUBLISHED | Enabled |
| Process Feedback (Accept/Reject) | Visible | Enabled if OPEN | Hidden | Hidden | Visible read-only (own feedback) | Disabled |
| View Feedback List | Visible (all) | — | Hidden (no feedback endpoint scoping for manager role) | — | Visible (own only, server-forced filter) | — |

Note on the middle "Manager" column for Feedback: the backend's `getAllFeedback`/`getFeedbackDetail` scoping only distinguishes "privileged" (hr/admin/director/board — **not** trưởng phòng) from "everyone else, scoped to own cccd_nv". A trưởng phòng account is therefore treated like a plain employee for feedback visibility — it can only see feedback it personally filed, not its team's. Do not build a "team feedback" view for managers; there is no backend support for it.

---

## 11. Status Flow

### 11.1 Evaluation Period Status (`TrangThaiKyDanhGiaNangLuc`)

| Status | Badge Color | Displayed Text | Available Actions | Forbidden Actions |
|---|---|---|---|---|
| `DRAFT` | Gray | "Draft" | Edit, Delete, Generate Employee List | Generate Forms, Open, Close, Lock |
| `EMPLOYEE_LIST_CREATED` | Blue | "Employee List Ready" | Generate Forms | Edit, Delete, Open, Close, Lock, re-Generate Employee List |
| `FORM_GENERATED` | Indigo | "Forms Generated" | Open | Edit, Delete, Generate Employee List, Generate Forms, Close, Lock |
| `OPEN` | Green | "Open" | Close | Edit, Delete, Generate*, Open, Lock |
| `CLOSED` | Orange | "Closed" | Lock (if all forms done and no open feedback) | Edit, Delete, Generate*, Open, Close |
| `LOCKED` | Dark gray / black | "Locked" | none — fully terminal | everything |
| `CANCELLED` | Red | "Cancelled" | none reachable via API | everything (unreachable status — no endpoint sets or clears it; render defensively only) |

### 11.2 Evaluation Form Status (`TrangThaiPhieuDanhGiaNangLuc`)

| Status | Badge Color | Displayed Text | Available Actions | Forbidden Actions |
|---|---|---|---|---|
| `WAITING_EMPLOYEE` | Yellow | "Awaiting Self-Evaluation" | Self-Evaluate (owner) | Manager-Evaluate, Calculate, Publish, Reopen, Feedback |
| `WAITING_MANAGER` | Amber | "Awaiting Manager Evaluation" | Manager-Evaluate (assigned manager) | Self-Evaluate, Calculate, Publish, Reopen, Feedback |
| `WAITING_CALCULATION` | Blue | "Awaiting Calculation" | Calculate (HR); Publish (HR, only after Calculate) | Self/Manager-Evaluate, Reopen, Feedback |
| `PUBLISHED` | Green | "Published" | Reopen (HR); Submit Feedback (owner) | Self/Manager-Evaluate, Calculate, Publish again |
| `REOPENED` | Purple | "Reopened" | Self-Evaluate and/or Manager-Evaluate (whichever hasn't re-submitted — see §4.9) | Calculate, Publish, Reopen again, Feedback |
| `LOCKED` | Dark gray | "Locked" | none — terminal, set only by period-lock cascade | everything |

### 11.3 Feedback Status (`TrangThaiPhanHoiDanhGiaNangLuc`)

| Status | Badge Color | Displayed Text | Available Actions | Forbidden Actions |
|---|---|---|---|---|
| `OPEN` | Yellow | "Pending Review" | Process: Accept/Reject (HR) | re-submit feedback for the same form while this one is still open (no explicit backend guard against multiple open feedback per form, but UI should hide the Submit Feedback CTA on the Published Result View whenever an OPEN feedback already exists for that form, since the workflow model is one-in-flight-at-a-time) |
| `ACCEPTED` | Green | "Accepted" | none — terminal; linked form is now `REOPENED` | Process again |
| `REJECTED` | Red | "Rejected" | none — terminal | Process again |

### 11.4 Rating (`xep_loai`, derived, not a DB enum — plain string set by `calculatePhieu`)

| Score Range | Displayed Text | Badge Color |
|---|---|---|
| `>= 90` | "Excellent" | Green |
| `80 – 89.99` | "Good" | Teal/Blue |
| `65 – 79.99` | "Pass" | Yellow |
| `< 65` | "Need Improvement" | Red |

`xep_loai` and `diem_cuoi_cung` are both `null` until Calculate has run at least once — the UI must render an empty/"Not yet calculated" state, not "0" or "Need Improvement", for that null case.

---

## 12. UI State

Apply uniformly to every screen in §2.

| State | Trigger | Treatment |
|---|---|---|
| Loading | initial fetch / any mutation in flight | Skeleton rows for lists, skeleton blocks for detail; disable action buttons while a mutation for that resource is pending |
| Empty | list endpoint returns `[]` | Empty-state illustration/message per screen (e.g. "No evaluation periods yet — create one to get started" with a CTA button where the create action is permitted) |
| No Permission | 403 from `authorizeRole` middleware (`{error}` shape) reached without a matching role, e.g. non-hr hitting `/evaluation-periods` | Full-page "You don't have access to this page" — do not attempt to render partial data, since the request never reached the controller |
| No Permission (scoped) | 403 `SCOPE_DENIED` (`{success:false,message}` shape) from controller, e.g. viewing another employee's form directly by id | Inline "You don't have permission to view this record" — the route itself is allowed, only this specific record is denied |
| 404 | `NOT_FOUND` (`{success:false,message:"Không tìm thấy dữ liệu"}`), any `GET .../:id` for a nonexistent id | "Record not found" panel with a back-to-list link |
| Business Error | any of the 400-level error identifiers in §14 not falling under validation | Inline banner or toast at the point of action (not a full-page state), since the surrounding data is still valid to display |
| Validation Error | client-side pre-submit checks, or a raw thrown validation message surfacing from the server (400, no dedicated code — falls through `handleError`'s default branch as the raw Vietnamese message) | Inline field-level error where the message can be attributed to a specific field (e.g. from `parseDateOnly`/`validateId`); otherwise a form-level banner showing the raw message verbatim, since there's no structured field-path in the error response to map it back to a specific input |
| API Error (5xx / network) | any non-4xx failure, or network/timeout | Full-page or toast "Something went wrong, please try again" + retry button; do not surface raw stack traces |

---

## 13. Dialog Specification

| Dialog | Trigger | Body Content | Confirm Button | Cancel |
|---|---|---|---|---|
| Delete Period Confirmation | "Delete" action, period is DRAFT | "This will permanently delete period {ma_ky}. This cannot be undone." | "Delete" (destructive style) | "Cancel" |
| Generate Employee List Confirmation | "Generate Employee List" button | "This will snapshot all currently active employees in scope and their resolved managers. Continue?" | "Generate" | "Cancel" |
| Generate Forms Confirmation | "Generate Forms" button | "This will create one evaluation form per valid employee, snapshotting the current template and salary figures. Continue?" | "Generate" | "Cancel" |
| Open Period Confirmation | "Open Period" button | "Employees and managers will be able to start evaluations once opened. Continue?" | "Open" | "Cancel" |
| Close Period Confirmation | "Close Period" button | "No further self/manager evaluation actions will be possible after closing. Continue?" | "Close" | "Cancel" |
| Lock Period Confirmation | "Lock Period" button | "This permanently locks the period and all its forms. Requires every form Published or Locked, and no pending feedback. Continue?" | "Lock" | "Cancel" |
| Submit Self/Manager Evaluation Confirmation | "Submit" button on scoring form | "Once submitted, you cannot edit your scores unless the form is reopened. Continue?" | "Submit" | "Cancel" |
| Calculate Confirmation | "Calculate" button | "This computes the final score, rating, and P2 payout from the manager's scores. Continue?" | "Calculate" | "Cancel" |
| Publish Result Confirmation | "Publish" button | "This makes the result visible to the employee. Continue?" | "Publish" | "Cancel" |
| Reopen Evaluation Confirmation | "Reopen" button | "This reopens the form for re-scoring and increments its reopen count. Continue?" | "Reopen" | "Cancel" |
| Submit Feedback Modal | "Submit Feedback" button on Published Result View | Form: `ly_do` (required), `attachment` (optional link) — see §7.5 | "Submit" | "Cancel" |
| Process Feedback Dialog | "Process" button on Feedback Detail | Form: Accept/Reject toggle + `phan_hoi_xu_ly` (required) — see §7.6 | "Confirm" | "Cancel" |

---

## 14. Toast Messages

Success toasts should use the backend's own `message` field verbatim (Vietnamese) rather than a re-translated client string, since these are the authoritative user-facing confirmations already written by the backend team:

**Success:**
- "Tạo mẫu đánh giá thành công" (Create Template)
- "Tạo kỳ đánh giá thành công" (Create Period)
- "Cập nhật kỳ đánh giá thành công" (Update Period)
- "Xóa kỳ đánh giá thành công" (Delete Period)
- "Tạo danh sách nhân viên đánh giá thành công" (Generate Employee List)
- "Tạo phiếu đánh giá thành công" (Generate Forms)
- "Mở kỳ đánh giá thành công" (Open Period)
- "Đóng kỳ đánh giá thành công" (Close Period)
- "Khóa kỳ đánh giá thành công" (Lock Period)
- "Cập nhật tự đánh giá thành công" (Self-Evaluate save/submit)
- "Cập nhật đánh giá của quản lý thành công" (Manager-Evaluate save/submit)
- "Tính điểm thành công" (Calculate)
- "Công bố kết quả thành công" (Publish)
- "Mở lại phiếu đánh giá thành công" (Reopen)
- "Gửi phản hồi thành công" (Submit Feedback)
- "Xử lý phản hồi thành công" (Process Feedback)

**Warnings (client-side only — not backend messages, shown before an action is even attempted):**
- "You have unsaved changes — save as draft before leaving this page."
- "This period already has an open feedback item pending review; locking is disabled until it's resolved." (mirrors `FEEDBACK_PENDING` proactively, before the user even clicks Lock)
- "Some forms in this period are not yet Published or Locked; locking is disabled." (mirrors `FORMS_NOT_READY` proactively)

**Errors (map 1:1 to the backend's `statusMap`, §15 error-code table — display `mapped.message` verbatim on the relevant screen/toast):**
- All 15 error identifiers in §15 have a fixed Vietnamese message baked into the backend and must be shown exactly as returned, not re-worded — this keeps the UI consistent with any other client (mobile, another web client) hitting the same API.
- Unmapped/raw validation errors: show the raw `message` string returned in the body (already human-readable Vietnamese from the validation layer).

---

## 15. Error Codes Reference

(Reproduced here for frontend convenience — this is the authoritative `statusMap` in `danhGiaNangLucController.ts`, not a new invention. Reconciled against the user's example names where they differ from the real ones.)

| Real Code | HTTP | Message | Note |
|---|---|---|---|
| `NOT_FOUND` | 404 | "Không tìm thấy dữ liệu" | Shared across templates/periods/forms/feedback — not split into `FORM_NOT_FOUND`/`PERIOD_NOT_FOUND` |
| `DUPLICATE_ID` | 400 | "Mã đã tồn tại" | Template id |
| `DUPLICATE_NAME` | 400 | "Tên đã tồn tại" | Template name |
| `DUPLICATE_MA_KY` | 400 | "Mã kỳ đánh giá đã tồn tại" | ≈ user's "DUPLICATE_PERIOD_CODE" |
| `MAU_NOT_FOUND` | 400 | "Mẫu đánh giá không tồn tại" | |
| `MAU_NOT_ACTIVE` | 400 | "Mẫu đánh giá đang không hoạt động" | |
| `TIEU_CHI_NOT_FOUND` | 400 | "Tiêu chí năng lực không tồn tại" | |
| `PHONG_BAN_NOT_FOUND` | 400 | "Phòng ban không tồn tại" | |
| `CHUC_VU_NOT_FOUND` | 400 | "Chức vụ không tồn tại" | |
| `KY_NOT_DRAFT` | 400 | "Chỉ có thể thao tác khi kỳ đánh giá đang ở trạng thái nháp" | Update/Delete guard |
| `KY_INVALID_TRANSITION` | 400 | "Trạng thái kỳ đánh giá không hợp lệ cho thao tác này" | Generate/Open/Close/Lock guard |
| `NO_VALID_EMPLOYEES` | 400 | "Không có nhân viên hợp lệ để tạo phiếu đánh giá" | Generate Forms guard |
| `KHUNG_NANG_LUC_MISSING` | 400 | "Có chức vụ trong phòng ban chưa được cấu hình khung năng lực" | Generate Employee List guard — response also includes a `missing` array of `{ id_pb, id_chuc_vu, ten_chuc_vu }` (not just `message`); this is the only error in this table with an extra top-level field |
| `KHUNG_ALREADY_EXISTS` | 400 | "Khung năng lực cho phòng ban và chức vụ này đã tồn tại" | Create Competency Framework guard — one framework per (id_pb, id_chuc_vu) pair |
| `FORMS_NOT_READY` | 400 | "Còn phiếu đánh giá chưa được công bố nên chưa thể khóa kỳ" | Lock guard |
| `FEEDBACK_PENDING` | 400 | "Còn phản hồi chưa xử lý nên chưa thể khóa kỳ" | Lock guard |
| `INVALID_STATUS` | 400 | "Trạng thái phiếu đánh giá không hợp lệ cho thao tác này" | Self/Manager-evaluate, Calculate, Publish, Reopen, Feedback create/process guard |
| `SCORE_INCOMPLETE` | 400 | "Cần chấm đủ điểm cho tất cả tiêu chí" | Submit / Calculate guard |
| `COMMENT_REQUIRED` | 400 | "Cần nhập nhận xét cho tất cả tiêu chí theo cấu hình mẫu đánh giá" | Manager-evaluate submit guard |
| `NOT_CALCULATED` | 400 | "Phiếu chưa được tính điểm nên chưa thể công bố" | Publish guard |
| `PHIEU_NOT_PUBLISHED` | 400 | "Phiếu đánh giá liên quan không ở trạng thái đã công bố" | Process-feedback-accept guard |
| `SCOPE_DENIED` | 403 | "Bạn không có quyền thao tác trên dữ liệu này" | ≈ user's "PERMISSION_DENIED" |
| *(none)* | 400 | raw thrown message | No distinct `VALIDATION_ERROR` code exists — raw validation messages fall through to this same shape |

Middleware-layer 401/403 (`{error:"..."}` — different shape, before controller runs) are not part of this table; handle by status code globally per §5's note.

---

## 16. Responsive Design

- **Desktop (≥1280px):** full table layouts everywhere in §8, side-by-side self/manager score columns on Form Detail, multi-column stat cards on Period Detail.
- **Tablet (768–1279px):** tables remain but with reduced/collapsible columns (hide secondary columns like `created_at`, show on row expand); stat cards wrap to 2 per row; scope pickers (department/position multi-select) become full-width stacked fields instead of side-by-side.
- **Mobile (<768px):** every DataTable in §8 becomes a card list (per-row key fields only, tap to expand); Form Detail's self/manager score columns stack vertically per criterion instead of side-by-side; dialogs become full-screen sheets instead of centered modals; toolbar buttons collapse into a single overflow ("...") menu where more than 2 primary actions exist for the current status.

---

## 17. React Folder Structure (recommendation only)

```
src/
  pages/
    evaluation/
      templates/
        TemplateListPage.tsx
        TemplateDetailPage.tsx
        TemplateCreatePage.tsx
      periods/
        PeriodListPage.tsx
        PeriodDetailPage.tsx
        PeriodCreatePage.tsx
        PeriodEditPage.tsx
      forms/
        FormListPage.tsx
        FormDetailPage.tsx
      feedback/
        FeedbackListPage.tsx
        FeedbackDetailPage.tsx
  components/
    evaluation/
      StatusBadge.tsx
      RatingBadge.tsx
      ActionMenu.tsx
      ConfirmationDialog.tsx
      EvaluationScoreCard.tsx
      EmployeeCard.tsx
      ScoreSummaryCard.tsx
      ProgressCard.tsx
      PermissionWrapper.tsx
      DataTable.tsx
      CriteriaWeightEditor.tsx
      ScopePicker.tsx
      StatusTimeline.tsx
      SubmitFeedbackModal.tsx
      ProcessFeedbackDialog.tsx
  hooks/
    evaluation/
      useTemplates.ts
      usePeriods.ts
      usePeriodDetail.ts
      useForms.ts
      useFormDetail.ts
      useFeedback.ts
      usePermissions.ts        // wraps role + ownership checks from §10
  services/
    evaluation/
      templateApi.ts
      periodApi.ts
      formApi.ts
      feedbackApi.ts
  types/
    evaluation/
      dto.ts                    // request DTOs, §7
      responses.ts               // response shapes, mapper output
      enums.ts                   // §11 status enums as TS union types
  constants/
    evaluation/
      statusColors.ts            // §11 badge color maps
      errorMessages.ts           // §15 table as a lookup const
  utils/
    evaluation/
      scopeFilters.ts            // client-side mirror of scopeFiltersForUser, for UI-only hiding (not security — server is authoritative)
      ratingFromScore.ts          // §11.4 thresholds, for optimistic/preview display only
```

---

## 18. Component Tree

```
<EvaluationModuleRouter>
 ├── <TemplateListPage>
 │    ├── <SearchBar/>
 │    └── <DataTable columns=TemplateColumns>
 │         └── <ActionMenu/>
 ├── <TemplateDetailPage>
 │    ├── <ProgressCard? (n/a)/>
 │    └── <DataTable columns=CriteriaColumns/>
 ├── <TemplateCreatePage>
 │    └── <CriteriaWeightEditor/>
 ├── <PeriodListPage>
 │    ├── <SearchBar/>
 │    ├── <StatusFilterDropdown/>
 │    └── <DataTable columns=PeriodColumns>
 │         └── <StatusBadge/>
 │         └── <ActionMenu/>
 ├── <PeriodDetailPage>
 │    ├── <ProgressCard/>          (lifecycle stepper)
 │    ├── <StatusBadge/>
 │    ├── Toolbar buttons (contextual per §4.6)
 │    ├── <Tabs>
 │    │    ├── OverviewTab (period fields + <ScopePicker readOnly/>)
 │    │    ├── EmployeeListTab
 │    │    │    └── <DataTable columns=EmployeeListColumns>
 │    │    │         └── <EmployeeCard inline/>
 │    │    └── FormsTab
 │    │         └── <DataTable columns=FormColumns>
 │    │              └── <StatusBadge/> <RatingBadge/>
 │    └── <ConfirmationDialog/>    (Generate/Open/Close/Lock/Delete)
 ├── <PeriodCreatePage> / <PeriodEditPage>
 │    ├── form fields
 │    └── <ScopePicker/>
 ├── <FormListPage>
 │    ├── <SearchBar/>
 │    ├── FilterBar (id_ky, cccd_nv, cccd_manager, trang_thai — role-gated)
 │    └── <DataTable columns=FormColumns>
 │         └── <StatusBadge/> <RatingBadge/> <ActionMenu/>
 ├── <FormDetailPage>
 │    ├── <PermissionWrapper role=owner>
 │    │    └── <SelfEvaluateForm>
 │    │         └── <EvaluationScoreCard/> × N
 │    ├── <PermissionWrapper role=manager>
 │    │    └── <ManagerEvaluateForm>
 │    │         └── <EvaluationScoreCard/> × N
 │    ├── <PermissionWrapper role=hr>
 │    │    ├── CalculateButton
 │    │    └── PublishButton
 │    ├── <ScoreSummaryCard/>        (once calculated)
 │    ├── <StatusTimeline/>
 │    ├── <SubmitFeedbackModal/>     (employee, PUBLISHED only)
 │    ├── <ProcessFeedbackDialog/>   (n/a here — lives on Feedback screens)
 │    └── <ConfirmationDialog/>      (Submit/Calculate/Publish/Reopen)
 ├── <FeedbackListPage>
 │    ├── FilterBar (id_phieu, cccd_nv, trang_thai — role-gated)
 │    └── <DataTable columns=FeedbackColumns>
 │         └── <StatusBadge/> <ActionMenu/>
 └── <FeedbackDetailPage>
      ├── feedback detail fields
      └── <ProcessFeedbackDialog/>   (hr, OPEN only)
```

---

## 19. API Flow (per page)

**Period Detail:**
```
User clicks "Generate Employee List"
  ↓
ConfirmationDialog → confirm
  ↓
POST /evaluation-periods/:id/generate-employee-list
  ↓
Response {ky, danh_sach_nhan_vien}
  ↓
Invalidate ["periods", id] → refetch → UI shows EMPLOYEE_LIST_CREATED badge + Employee List tab populated
```

**Form Detail (self-evaluate submit):**
```
Employee edits EvaluationScoreCard rows
  ↓
Click "Submit" → ConfirmationDialog → confirm
  ↓
POST /evaluation-forms/:id/self-evaluate { scores, submit:true }
  ↓ (server validates SCORE_INCOMPLETE, advances status)
Response { trang_thai: "WAITING_MANAGER", ... }
  ↓
Invalidate ["forms", id] and ["forms"] → refetch
  ↓
UI switches from editable Self-Evaluate form to read-only view (status no longer matches WAITING_EMPLOYEE/REOPENED)
```

**Feedback Detail (accept):**
```
HR clicks "Accept" → ProcessFeedbackDialog (decision=ACCEPTED, notes required)
  ↓ confirm
PUT /feedback/:id/process { decision:"ACCEPTED", phan_hoi_xu_ly }
  ↓ (server checks linked form is PUBLISHED, else PHIEU_NOT_PUBLISHED; on success, form → REOPENED in same transaction)
Response { trang_thai:"ACCEPTED", ... }
  ↓
Invalidate ["feedback", id], ["feedback"], ["forms", id_phieu]
  ↓
UI shows feedback as Accepted; navigating to the linked form now shows it as REOPENED with evaluation forms re-enabled
```

---

## 20. Performance Recommendation

- **Pagination:** every list endpoint in this module (`GET /evaluation-templates`, `/evaluation-periods`, `/evaluation-forms`, `/feedback`) returns its full result set with no server-side pagination — implement **client-side virtualized pagination** to avoid rendering large arrays directly, especially `/evaluation-forms` which can have one row per employee per period.
- **Virtual Table:** use a virtualized table (e.g. windowing) for the Evaluation Form List once organizations have hundreds of employees per period, since there is no server-side page size to cap the payload.
- **Memoization:** memoize `StatusBadge`/`RatingBadge` renders and the criteria-scoring row components (`EvaluationScoreCard`) — these re-render frequently during draft-typing in Self/Manager-Evaluate forms.
- **Lazy Loading:** code-split each top-level page (`TemplateListPage`, `PeriodDetailPage`, `FormDetailPage`, `FeedbackListPage`, etc.) — they are independent routes with no shared heavy dependency.
- **React Query:** use `staleTime` per §5's table (30s for frequently-changing lists, 5min for templates); always `invalidateQueries` (not manual cache patching) after every mutation, since the backend recomputes derived fields (e.g. `diem_cuoi_cung`, status transitions) that the client cannot safely predict — do not attempt optimistic updates for status-transition or calculation mutations, only for low-risk draft-score saves where a brief stale display is harmless.
- **Optimistic Update:** limit to the "Save Draft" self/manager-evaluate action (client can optimistically show entered scores immediately since they're user-authored and the server won't reject a well-formed draft save) — do **not** optimistically update status badges or calculated scores, since those are server-derived and any transition can be rejected (`INVALID_STATUS`, `SCORE_INCOMPLETE`, etc.).
