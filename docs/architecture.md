# EduTrack — System Architecture

## 1. Architectural Overview

EduTrack is designed as a **shared-database, shared-schema multi-tenant SaaS** platform with strict **defense-in-depth** tenant isolation. Multiple institutions (e.g., MGIMT College and peer colleges) share compute and storage efficiently while remaining strictly isolated from each other's data.

## 2. Layered Architecture

### Client Layer
- **Users:** Super Admin, Institution Admin, Faculty, Student
- **Stack:** React.js (Vite), responsive component library, role-based routing
- **Delivery:** Static assets hosted on **Amazon S3** and distributed globally via **Amazon CloudFront** with HTTPS enforced via **ACM** and **Route 53**.

### Edge & Traffic Layer
- **Application Load Balancer (ALB):** Terminates HTTPS (port 443) in public subnets and routes `/api/*` requests to containerized backend instances in private subnets.
- **Security Controls:** Only ports `80/443` exposed on ALB; EC2 application ports are restricted solely to the ALB Security Group.

### Application Layer (Node.js + Express)
- Runs inside **Docker containers** on **EC2** instances across private application subnets (`ap-south-1`).
- **Core Middlewares:**
  1. `helmet` & CORS policy
  2. Rate limiting (IP & tenant-aware)
  3. JWT verification & refresh token rotation
  4. **Tenant Resolution Middleware** (extracts `institution_id` from JWT / institution slug)
  5. **RBAC Authorization Middleware** (validates role + granular permissions)
  6. **Transactional DB Session Binding** (`SET LOCAL app.current_institution_id`)
  7. Structured request logging + Audit Log writer

### Data & Storage Layer
- **Amazon RDS (PostgreSQL):** Hosted in private database subnets with no public IP. Enforces foreign keys, tenant-scoped `UNIQUE(institution_id, ...)` constraints, and **Row-Level Security (RLS)**.
- **Amazon S3:** Private buckets using prefix isolation (`institutions/<institution_id>/...`) with pre-signed URLs for student documents, assignments, and exported reports.

## 3. Role & Permission Matrix

| Role | Scope | Key Capabilities |
| :--- | :--- | :--- |
| **Super Admin** | Platform-wide (`institution_id` nullable / bypass role) | Approve/suspend institutions, manage subscription plans, view cross-tenant analytics, platform audit logs, system health |
| **Institution Admin** | Single `institution_id` | Manage students, faculty, departments, courses, classes/sections, sessions, timetables, exams, fees, reports |
| **Faculty** | Single `institution_id` + assigned subjects/classes | Mark daily attendance, enter exam marks, create/grade assignments, publish announcements |
| **Student** | Single `institution_id` + own `student_id` | View attendance %, marks/results, timetable, fee status, submit assignments, download reports |

## 4. Request Lifecycle (Multi-Tenant Isolation)

1. User authenticates with `(institution_slug, email, password)` (or platform email for Super Admin).
2. Backend issues short-lived **JWT Access Token** (`user_id`, `institution_id`, `role`) + HTTP-only **Refresh Token**.
3. Protected API requests pass through `authenticate` -> `resolveTenant` -> `authorize(permission)`.
4. Database helper opens a PostgreSQL transaction, executes:
   ```sql
   SET LOCAL app.current_institution_id = '<uuid>';
   SET LOCAL app.current_user_role = '<role>';
   ```
   and runs queries so PostgreSQL RLS enforces isolation even if an application query misses a `WHERE` clause.
