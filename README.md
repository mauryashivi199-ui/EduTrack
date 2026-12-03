# EduTrack — Multi-Institution SaaS Platform

> **Enterprise-grade Multi-Tenant Education Management SaaS** built with React.js, Node.js (Express), PostgreSQL (with `NOSUPERUSER NOBYPASSRLS` Row-Level Security), Docker, GitHub Actions, Jenkins, Terraform, and AWS.

---

## Vision & Multi-Tenant Model

EduTrack enables multiple schools and colleges (such as **M.G. Institute of Management & Technology (MGIMT), Lucknow — AKTU Code 649 / BTE Code 2288** and peer AKTU Lucknow campuses) to share a centralized cloud platform while strictly isolating every institution's data at the API and PostgreSQL database levels.

- **Super Admin** — Platform owner: AKTU institution registration/approval, subscription plans, cross-campus analytics, and audit logs.
- **Institution Admin** — Campus admin: 13+ engineering & management departments (`CSE`, `IT`, `CE`, `ME`, `EE`, `ECE`, `AIML`, `DS`, `MBA`, `MCA`, `BBA`, `BCA`, `POLY`), courses, sections, students, faculty, attendance reports, exams, timetables, fee ledgers, and announcements.
- **Faculty** — Interactive daily attendance marking, assignment publishing, and AKTU 75% compliance tracking.
- **Student** — Attendance standing, published AKTU results, assignment submissions, weekly Mon–Sat timetable, fee status, and notifications.

---

## System Architecture

```text
Client (React.js SPA)
   │
   ▼
AWS CloudFront + S3 (Static Frontend Hosting & CDN via OAC)
   │
   ▼
AWS Route 53 + ACM (DNS & HTTPS/TLS)
   │
   ▼
AWS Application Load Balancer (ALB)
   │
   ▼
Backend API (Node.js + Express in Docker on EC2 ASG in Private Subnets)
   ├──► AWS RDS PostgreSQL 16 (Multi-Tenant + FORCE ROW LEVEL SECURITY)
   ├──► AWS S3 Private Bucket (Documents & Submissions)
   ├──► AWS Secrets Manager (DB & JWT Secrets)
   └──► AWS CloudWatch + SNS (Logs, Metrics & Alarms)
```

---

## Quick Start (Local Docker Compose Stack)

1. Start PostgreSQL (`5433`), Backend (`5050`), and Frontend Nginx (`5173`):
   ```bash
   docker compose -f docker/docker-compose.yml up -d --build
   ```
2. Open the application:
   - **Frontend Web App:** `http://localhost:5173`
   - **Backend DB Readiness:** `http://localhost:5050/api/v1/health/ready`

### Demo Accounts (Password: `Admin@12345`)

| Role | Institution Slug | Email |
| :--- | :--- | :--- |
| **Super Admin** | *(leave blank)* | `superadmin@edutrack.local` |
| **MGIMT Admin** | `mgimt` | `admin@mgimt.edu.in` |
| **MGIMT Faculty** | `mgimt` | `faculty@mgimt.edu.in` |
| **MGIMT Student** | `mgimt` | `student@mgimt.edu.in` |

### Run Verification Checks

```bash
# Backend unit tests & lint
cd backend && npm test && npm run lint

# Live PostgreSQL RLS & cross-tenant isolation test (with Docker running)
cd backend && npm run verify:rls

# Frontend lint & production build
cd frontend && npm run lint && npm run build
```

---

## CI/CD & AWS Infrastructure (`terraform/` + `.github/workflows/` + `jenkins/`)

- **GitHub Actions CI:** [ci.yml](.github/workflows/ci.yml) (lint, unit tests, Vite build, Docker build), [security.yml](.github/workflows/security.yml) (dependency audit + Trivy container scan), [terraform.yml](.github/workflows/terraform.yml) (`fmt` & `validate`), and [release.yml](.github/workflows/release.yml) (OIDC push to ECR).
- **Jenkins CD:** [Jenkinsfile](jenkins/Jenkinsfile) deploys staging -> runs health checks -> awaits approval -> deploys production via AWS SSM (`deploy-ssm.sh`) with automatic rollback (`rollback-ssm.sh`).
- **Terraform IaC:** Modular AWS stack in `terraform/modules/` (`vpc`, `security`, `iam`, `ecr`, `s3`, `alb`, `rds`, `ec2`, `cloudfront`, `monitoring`) with cost-optimized `dev` (`NAT disabled`, single `t3.micro`/`db.t4g.micro`) vs Multi-AZ `prod`.

---

## Documentation

- [System Architecture](docs/architecture.md)
- [Database Design & Multi-Tenant RLS](docs/database-design.md)
- [AWS Infrastructure Setup](docs/aws-setup.md)
- [Deployment & CI/CD Guide](docs/deployment-guide.md)
- [Security & Monitoring Blueprint](docs/security-and-monitoring.md)
