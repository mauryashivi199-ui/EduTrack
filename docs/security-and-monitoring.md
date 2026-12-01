# EduTrack — Security & Monitoring Blueprint

## 1. Application & Data Security Controls

| Layer | Control | Implementation |
| :--- | :--- | :--- |
| **Passwords** | Strong adaptive hashing | `bcrypt` (cost factor 12) or Argon2id |
| **Authentication** | Stateless access + revocable refresh | Short-lived JWT (15m) + hashed Refresh Tokens in DB (`refresh_tokens`) |
| **Authorization** | RBAC | Role-permission mapping enforced by Express middleware on every route |
| **Tenant Isolation** | Defense-in-depth | JWT `institution_id` + Middleware check + **PostgreSQL RLS (`FORCE ROW LEVEL SECURITY`)** |
| **Transport** | TLS everywhere | ACM SSL certificates on CloudFront & ALB (`HTTPS` only) |
| **API Hardening** | Abuse prevention | `helmet`, strict CORS allowlist, input validation, `express-rate-limit` |
| **Secrets** | Zero secrets in Git | AWS Secrets Manager in cloud; `.env` gitignored locally |
| **Auditability** | Immutable activity trail | `audit_logs` table records actor, institution, action, entity, IP, and timestamp |

## 2. Audit Logging Policy

Every sensitive mutation automatically writes an entry to `audit_logs`:
- Institution approval, suspension, or subscription plan change (Super Admin)
- User creation, role assignment, password reset, login failure spikes
- Student/Faculty creation or deletion
- Exam marks modifications after publication
- Fee payment recording or reversal

## 3. Monitoring, Logging & Alerting (CloudWatch + SNS)

### Structured Logging
- Backend emits JSON logs (`timestamp`, `level`, `requestId`, `institutionId`, `userId`, `method`, `path`, `statusCode`, `latencyMs`).
- Never log passwords, JWTs, refresh tokens, or database credentials.

### Health Endpoints
- `GET /api/v1/health` — Liveness probe (process up).
- `GET /api/v1/health/ready` — Readiness probe (verifies PostgreSQL connectivity).

### CloudWatch Alarms -> SNS Alerts
1. **API 5xx Error Spike:** `HTTPCode_Target_5XX_Count > 10` in 5 minutes.
2. **High API Latency:** ALB TargetResponseTime `p95 > 1.5s`.
3. **RDS CPU / Storage:** CPU `> 80%` for 10 mins or FreeStorageSpace `< 20%`.
4. **EC2 Status Check Failed:** Trigger auto-recovery or alert via SNS.
5. **AWS Billing Alarm:** Monthly estimated charges exceed configured budget threshold.
