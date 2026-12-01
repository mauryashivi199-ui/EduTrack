# EduTrack — AWS Cloud Infrastructure Setup (`ap-south-1`)

## 1. Network Topology (`10.0.0.0/16`)

| Subnet Tier | Availability Zones | Resources | Internet Access |
| :--- | :--- | :--- | :--- |
| **Public Subnets** | `ap-south-1a`, `ap-south-1b` | ALB, NAT Gateway (prod) | Internet Gateway (`0.0.0.0/0`) |
| **Private App Subnets** | `ap-south-1a`, `ap-south-1b` | EC2 Docker Hosts, Jenkins EC2 | Outbound via NAT (prod) / VPC Endpoints |
| **Private DB Subnets** | `ap-south-1a`, `ap-south-1b` | Amazon RDS PostgreSQL | None (internal VPC only) |

## 2. Security Group Matrix

| Security Group | Inbound Allowed | Outbound |
| :--- | :--- | :--- |
| `sg-alb` | `443` (HTTPS) from `0.0.0.0/0`, `80` -> redirect `443` | `5000` to `sg-app` |
| `sg-app` | `5000` from `sg-alb` only (No public SSH `22`) | `5432` to `sg-rds`, `443` for AWS APIs |
| `sg-rds` | `5432` from `sg-app` only | Restricted |
| `sg-jenkins` | No public ingress; accessed via **AWS SSM Session Manager** or restricted VPN/CIDR | `443` to ECR/GitHub/SSM |

## 3. AWS Services Responsibility

- **IAM:** Least-privilege EC2 instance profiles, GitHub Actions OIDC federated role (zero static access keys).
- **ECR:** Private repositories `edutrack-backend` and `edutrack-frontend` with image scanning on push.
- **RDS PostgreSQL:** Encrypted storage, automated backups (7-day retention in prod), Multi-AZ in `prod`, Single-AZ in `dev`.
- **S3 + CloudFront:** Frontend static hosting (`OAC` Origin Access Control) + private bucket for institution documents.
- **Secrets Manager:** Stores `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`.
- **SSM (Systems Manager):** Zero-SSH server management and remote deployment execution from Jenkins.
- **CloudWatch + SNS:** Container/API logs, 5xx alarms, RDS CPU/storage alarms, deployment notifications.

## 4. Cost-Optimization Strategy (Dev vs Prod)

| Resource | `dev` (Learning / Testing) | `prod` (Production) |
| :--- | :--- | :--- |
| Compute | Single `t3.micro` / `t3.small` EC2 | Auto Scaling Group (`t3.small`+) behind ALB |
| Database | Single-AZ `db.t4g.micro` (or local Docker) | Multi-AZ `db.t4g.small`+ |
| NAT Gateway | Disabled (use public IP + strict SG or SSM endpoints) | Enabled per AZ |
| Jenkins | Ephemeral EC2 (stop when idle) | Dedicated private EC2 via SSM |

> Always run `terraform destroy` on unused `dev` environments and set an **AWS Billing Alarm** via SNS before provisioning cloud resources.
