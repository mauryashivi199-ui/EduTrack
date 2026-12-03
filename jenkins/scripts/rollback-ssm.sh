#!/usr/bin/env bash
set -euo pipefail

ENVIRONMENT="${1:?Usage: rollback-ssm.sh <staging|prod> <previous_image_tag>}"
PREV_TAG="${2:?Usage: rollback-ssm.sh <staging|prod> <previous_image_tag>}"
AWS_REGION="${AWS_REGION:-ap-south-1}"

echo "[rollback-ssm] Rolling back env=${ENVIRONMENT} to tag=${PREV_TAG}"
./jenkins/scripts/deploy-ssm.sh "${ENVIRONMENT}" "${PREV_TAG}"

if [ -n "${SNS_TOPIC_ARN:-}" ]; then
  aws sns publish \
    --region "${AWS_REGION}" \
    --topic-arn "${SNS_TOPIC_ARN}" \
    --subject "EduTrack ${ENVIRONMENT} Rollback Triggered" \
    --message "EduTrack ${ENVIRONMENT} deployment failed health checks and rolled back to ${PREV_TAG}."
fi
