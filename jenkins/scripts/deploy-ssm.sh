#!/usr/bin/env bash
set -euo pipefail

ENVIRONMENT="${1:?Usage: deploy-ssm.sh <staging|prod> <image_tag>}"
IMAGE_TAG="${2:?Usage: deploy-ssm.sh <staging|prod> <image_tag>}"
AWS_REGION="${AWS_REGION:-ap-south-1}"
ECR_REGISTRY="${ECR_REGISTRY:?ECR_REGISTRY must be set}"

echo "[deploy-ssm] Deploying env=${ENVIRONMENT}, tag=${IMAGE_TAG} via AWS SSM (${AWS_REGION})"

COMMAND_ID=$(aws ssm send-command \
  --region "${AWS_REGION}" \
  --document-name "AWS-RunShellScript" \
  --targets "Key=tag:Environment,Values=${ENVIRONMENT}" "Key=tag:App,Values=edutrack-backend" \
  --parameters "commands=[
    \"aws ecr get-login-password --region ${AWS_REGION} | docker login --username AWS --password-stdin ${ECR_REGISTRY}\",
    \"docker pull ${ECR_REGISTRY}/edutrack-${ENVIRONMENT}-backend:${IMAGE_TAG}\",
    \"docker stop edutrack-backend || true\",
    \"docker rm edutrack-backend || true\",
    \"docker run -d --name edutrack-backend --restart unless-stopped -p 5000:5000 ${ECR_REGISTRY}/edutrack-${ENVIRONMENT}-backend:${IMAGE_TAG}\"
  ]" \
  --query "Command.CommandId" \
  --output text)

echo "[deploy-ssm] Waiting for SSM CommandId=${COMMAND_ID}"
aws ssm wait command-executed \
  --region "${AWS_REGION}" \
  --command-id "${COMMAND_ID}" || true

echo "[deploy-ssm] Deployment command dispatched."
