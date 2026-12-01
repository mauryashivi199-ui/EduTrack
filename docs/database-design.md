# EduTrack — Database Design (`edutrack_db`)

## 1. Why PostgreSQL

- Strong relational integrity across `institutions -> departments -> courses -> classes -> students -> attendance/exams`.
- ACID transactions for fee payments, enrollments, and marks publishing.
- Native **Row-Level Security (RLS)** for database-level multi-tenant isolation.

## 2. Core Modules & Tables

| Module | Tables |
| :--- | :--- |
| **SaaS Management** | `institutions`, `subscription_plans`, `subscriptions` |
| **Authentication & RBAC** | `users`, `roles`, `permissions`, `role_permissions`, `user_roles`, `refresh_tokens` |
| **Institution Structure** | `departments`, `academic_sessions` |
| **Academic Catalog** | `courses`, `classes`, `sections`, `subjects` |
| **Students** | `students`, `student_enrollments` |
| **Faculty** | `faculty`, `faculty_subjects` |
| **Attendance** | `attendance_sessions`, `attendance_records` |
| **Examinations** | `exams`, `exam_results` |
| **Assignments** | `assignments`, `submissions` |
| **Timetable** | `timetables`, `timetable_entries` |
| **Fees** | `fee_structures`, `student_fees`, `payments` |
| **Notifications** | `notifications`, `notification_preferences` |
| **Security & Compliance** | `audit_logs` |

## 3. Multi-Tenant Isolation Rules

1. Every institution-owned table includes `institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE`.
2. Natural keys are scoped per institution:
   - `UNIQUE (institution_id, email)` on `users`
   - `UNIQUE (institution_id, enrollment_number)` on `students`
   - `UNIQUE (institution_id, employee_code)` on `faculty`
   - `UNIQUE (institution_id, code)` on `departments`, `courses`, `subjects`
3. **PostgreSQL RLS Policies:**
   - Enabled on all tenant-scoped tables (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`).
   - Policy checks `institution_id = NULLIF(current_setting('app.current_institution_id', true), '')::UUID` OR `current_setting('app.current_user_role', true) = 'super_admin'`.
   - Application connects using a non-superuser role (`edutrack_app`) so RLS is never bypassed accidentally (`FORCE ROW LEVEL SECURITY`).

## 4. Connection Pooling Best Practice

Because `SET LOCAL` only lasts for the current transaction, every tenant-scoped DB operation uses a shared `withTenantTransaction(institutionId, role, callback)` wrapper that acquires a client from `pg.Pool`, runs `BEGIN`, sets `SET LOCAL` variables, executes queries, and `COMMIT`/`ROLLBACK` before releasing the client back to the pool.
