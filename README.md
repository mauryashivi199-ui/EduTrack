# EduTrack — Multi-Institution SaaS Platform

> **Enterprise-grade Multi-Tenant Education Management SaaS** built with React.js, Node.js (Express), PostgreSQL (with Row-Level Security), Docker, GitHub Actions, Jenkins, Terraform, and AWS.

---

## Vision & Multi-Tenant Model

EduTrack enables multiple schools and colleges (e.g., MGIMT College and independent institutions) to operate on a shared cloud platform while guaranteeing strict **tenant isolation** at the application, API, and database layers.

- **Super Admin** — Platform owner: institution onboarding/approval, subscriptions, platform-wide analytics, audit logs, and system health.
- **Institution Admin** — College/school admin: students, faculty, departments, courses, classes/sections, academic sessions, timetables, exams, fees, notifications, and exports.
- **Faculty** — Assigned subjects/classes, daily attendance, marks entry, assignments, announcements, and student performance.
- **Student** — Profile, attendance %, subject-wise marks, timetable, assignment submissions, fee status, exam results, and downloadable reports.

---

## System Architecture

```
Client (React.js SPA)
   │
   ▼
AWS CloudFront + S3 (Static Frontend Hosting & CDN)
   │
   ▼
AWS Route 53 + ACM (DNS & HTTPS/TLS)
   │
   ▼
AWS Application Load Balancer (ALB)
   │
   ▼
Backend API (Node.js + Express in Docker on EC2 Private Subnets)
   ├──► AWS RDS PostgreSQL (Multi-Tenant + Row-Level Security)
   ├──► AWS S3 Private Bucket (Documents, Submissions, Reports)
   ├──► AWS Secrets Manager (DB & JWT Secrets)
   └──► AWS CloudWatch + SNS (Logs, Metrics, Alarms)
```

---

## Repository Structure

```text
EduTrack/
├── frontend/                   # React.js Responsive Web App
│   ├── public/
│   └── src/
│       ├── components/
│       └── pages/
├── backend/                    # Node.js + Express REST API
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   └── tests/
├── database/                   # PostgreSQL Schema, Migrations & Seeds
│   ├── schema/
│   ├── migrations/
│   └── seeds/
├── docker/                     # Dockerfiles & Local Compose Stack
│   ├── frontend.Dockerfile
│   ├── backend.Dockerfile
│   └── docker-compose.yml
├── .github/workflows/          # GitHub Actions CI, Security & Release
├── jenkins/                    # Jenkins CD Pipeline & Scripts
├── terraform/                  # AWS Infrastructure as Code (Modules + Envs)
│   ├── modules/
│   └── environments/
└── docs/                       # Architecture, DB, AWS, Security & Monitoring Docs
```

---

## Quick Start (Local Development — ₹0 AWS Cost)

1. Copy environment template:
   ```bash
   cp .env.example .env
   ```
2. Start PostgreSQL, Backend, and Frontend with Docker Compose:
   ```bash
   docker compose -f docker/docker-compose.yml up --build
   ```
3. Verify health endpoint:
   - Backend API: `http://localhost:5000/api/v1/health`
   - Frontend App: `http://localhost:5173`

---

## Documentation

- [System Architecture](docs/architecture.md)
- [Database Design & Multi-Tenant RLS](docs/database-design.md)
- [AWS Infrastructure Setup](docs/aws-setup.md)
- [Deployment & CI/CD Guide](docs/deployment-guide.md)
- [Security & Monitoring Blueprint](docs/security-and-monitoring.md)
