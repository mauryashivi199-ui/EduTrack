# EduTrack — CI/CD & Deployment Guide

## 1. Dual-Pipeline Architecture (GitHub Actions + Jenkins)

### Pipeline A: GitHub Actions (Continuous Integration)
Triggered on `pull_request` and `push` to `main`:
1. **Lint & Format:** ESLint checks for `frontend/` and `backend/`.
2. **Test:** Unit and integration tests (`npm test`).
3. **Build:** Production build verification for React (`vite build`) and Node.js.
4. **Containerize & Scan:** Build Docker images (`backend.Dockerfile`, `frontend.Dockerfile`) and run **Trivy** vulnerability scan.
5. **Publish to AWS ECR (on `main` merge):** Authenticate via **GitHub OIDC** (no static AWS keys) and push immutable SHA-tagged images (`<git-sha>` + `latest`).

### Pipeline B: Jenkins (Continuous Delivery / Deployment)
Triggered after a verified CI image is published to ECR:
1. **Checkout & Validate:** Verify release tag and image digest in ECR.
2. **Deploy to Staging:** Trigger deployment onto staging EC2 via **AWS Systems Manager (`aws ssm send-command`)** — pulls ECR image and restarts container.
3. **Health Check:** Poll `/api/v1/health` and `/api/v1/health/ready` until HTTP `200` is confirmed.
4. **Manual Approval Gate:** Pause for release approval before touching production.
5. **Deploy to Production:** Update production EC2/ASG via SSM / rolling update.
6. **Verify & Auto-Rollback:** If post-deploy health checks fail, automatically redeploy the previous known-good ECR image tag and send an SNS alert.

## 2. Private Jenkins Trigger Pattern

Because Jenkins is **not** publicly exposed to the internet:
- GitHub Actions pushes the approved image to ECR and dispatches a lightweight deployment event via **AWS SSM / SQS** (or Jenkins polls ECR/SQS securely from inside the private subnet).
- Zero inbound ports need to be opened on the Jenkins security group.

## 3. Environment Promotion Flow

```text
feature/* ──(PR)──► GitHub Actions CI ──(merge to main)──► ECR (:sha)
                                                               │
                                                               ▼
  Production ◄──(Approval Gate)── Staging ◄──(Health OK)── Jenkins CD
```
