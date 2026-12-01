#!/usr/bin/env bash
set -euo pipefail

ENVIRONMENT="${1:?Usage: deploy-ssm.sh <staging|prod> <image_tag>}"
IMAGE_TAG="${2:?Usage: deploy-ssm.sh <staging|prod> <image_tag>}"
AWS_REGION="${AWS_REGION:-ap-south-1}"

echo "Triggering AWS SSM deployment for env=${ENVIRONMENT}, tag=${IMAGE_TAG} in ${AWS_REGION}"
# Example SSM command (uncomment once EC2 instance tags and ECR URI are provisioned):
# aws ssm send-command \
#   --region "${AWS_REGION}" \
#   --document-name "AWS-RunShellScript" \
#   --targets "Key=tag:Environment,Values=${ENVIRONMENT}" "Key=tag:App,Values=edutrack-backend" \
#   --parameters "commands=[\"docker pull \$ECR_REGISTRY/edutrack-backend:${IMAGE_TAG}\",\"docker compose up -d\"]"
