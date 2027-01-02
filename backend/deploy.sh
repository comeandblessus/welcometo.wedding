#!/usr/bin/env bash
# Welcome To Wedding hosting on AWS.
#   ./backend/deploy.sh cert     request (or show) the *.welcometo.wedding certificate and the DNS record that proves you own the domain
#   ./backend/deploy.sh deploy   package the API and create/update the stack (needs the certificate to be issued)
#   ./backend/deploy.sh info     print the stack outputs
#   RZP=test ./backend/deploy.sh deploy   deploy with the Razorpay test keys (payments in test mode)
# Settings: PROFILE (default wtw), REGION (default us-east-2: the organization only allows us-east-1, us-east-2, us-west-2), ZONE (default welcometo.wedding)
set -euo pipefail
cd "$(dirname "$0")"
PROFILE=${PROFILE:-wtw}; REGION=${REGION:-us-east-2}; ZONE=${ZONE:-welcometo.wedding}; STACK=wtw-hosting
aws() { command aws --profile "$PROFILE" "$@"; }
ACCT=$(aws sts get-caller-identity --query Account --output text)
# secrets live outside the repo (the repo is public): the dashboard key and the visitor-hash salt
SECRETS="$HOME/.config/wtw/secrets.env"
if [ ! -f "$SECRETS" ]; then
  mkdir -p "$(dirname "$SECRETS")"; umask 077
  printf 'ADMIN_KEY=%s\nSALT=%s\n' "$(openssl rand -hex 16)" "$(openssl rand -hex 24)" > "$SECRETS"
fi
. "$SECRETS"
# Razorpay: live keys (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) switch payments on; RZP=test deploys the test keys instead; none = publishing stays free
if [ "${RZP:-}" = test ]; then RAZORPAY_KEY_ID="${RAZORPAY_TEST_KEY_ID:-}"; RAZORPAY_KEY_SECRET="${RAZORPAY_TEST_KEY_SECRET:-}"; fi

cert_arn() { aws acm list-certificates --region us-east-1 --query "CertificateSummaryList[?DomainName=='*.$ZONE'].CertificateArn | [0]" --output text; }

case "${1:-}" in
  cert)
    ARN=$(cert_arn)
    if [ "$ARN" = "None" ] || [ -z "$ARN" ]; then
      ARN=$(aws acm request-certificate --region us-east-1 --domain-name "*.$ZONE" --validation-method DNS --query CertificateArn --output text)
      echo "Requested $ARN"; sleep 8
    fi
    aws acm describe-certificate --region us-east-1 --certificate-arn "$ARN" \
      --query 'Certificate.{Status:Status, Name:DomainValidationOptions[0].ResourceRecord.Name, Type:DomainValidationOptions[0].ResourceRecord.Type, Value:DomainValidationOptions[0].ResourceRecord.Value}' --output table
    ;;
  deploy)
    ARN=$(cert_arn)
    STATUS=$(aws acm describe-certificate --region us-east-1 --certificate-arn "$ARN" --query Certificate.Status --output text)
    [ "$STATUS" = "ISSUED" ] || { echo "Certificate is $STATUS. Add the DNS record from './deploy.sh cert' and wait for ISSUED."; exit 1; }
    CODE_BUCKET="wtw-deploy-$ACCT-$REGION"
    if ! aws s3api head-bucket --bucket "$CODE_BUCKET" --region "$REGION" 2>/dev/null; then
      aws s3api create-bucket --bucket "$CODE_BUCKET" --region "$REGION" --create-bucket-configuration LocationConstraint="$REGION" >/dev/null
      aws s3api put-public-access-block --bucket "$CODE_BUCKET" --region "$REGION" \
        --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
    fi
    TMP=$(mktemp -d); (cd api && zip -q -X "$TMP/api.zip" index.mjs)
    KEY="api-$(shasum -a 256 "$TMP/api.zip" | cut -c1-16).zip"
    aws s3api put-object --bucket "$CODE_BUCKET" --key "$KEY" --body "$TMP/api.zip" --region "$REGION" >/dev/null
    # the video server: its packages for Lambda (Linux x64), installed fresh each time
    mkdir -p "$TMP/video" && cp video/index.mjs video/package.json video/package-lock.json "$TMP/video/"
    (cd "$TMP/video" && npm_config_platform=linux npm_config_arch=x64 npm ci --omit=dev --no-audit --no-fund >/dev/null && zip -q -r -X ../video.zip index.mjs package.json node_modules)
    VKEY="video-$(shasum -a 256 "$TMP/video.zip" | cut -c1-16).zip"
    aws s3api put-object --bucket "$CODE_BUCKET" --key "$VKEY" --body "$TMP/video.zip" --region "$REGION" >/dev/null
    aws cloudformation deploy --region "$REGION" --stack-name "$STACK" --template-file template.yaml \
      --capabilities CAPABILITY_IAM --no-fail-on-empty-changeset \
      --parameter-overrides Zone="$ZONE" CertificateArn="$ARN" CodeBucket="$CODE_BUCKET" CodeKey="$KEY" VideoCodeKey="$VKEY" AdminKey="$ADMIN_KEY" Salt="$SALT" GoogleClientId="${GOOGLE_CLIENT_ID:-}" RazorpayKeyId="${RAZORPAY_KEY_ID:-}" RazorpayKeySecret="${RAZORPAY_KEY_SECRET:-}" RazorpayWebhookSecret="${RAZORPAY_WEBHOOK_SECRET:-}" FreeEmails="${FREE_EMAILS:-}" PriceInr="${PRICE_INR:-999}" ListPriceInr="${LIST_PRICE_INR:-1999}" ImportModel="${IMPORT_MODEL:-us.amazon.nova-pro-v1:0}"
    SITES=$(aws cloudformation describe-stacks --region "$REGION" --stack-name "$STACK" --query "Stacks[0].Outputs[?OutputKey=='SitesBucket'].OutputValue" --output text)
    aws s3 cp 404.html "s3://$SITES/_404.html" --region "$REGION" --content-type 'text/html; charset=utf-8' --cache-control 'public, max-age=300' >/dev/null
    aws s3 cp ../sw.js "s3://$SITES/sw.js" --region "$REGION" --content-type 'text/javascript; charset=utf-8' --cache-control 'public, max-age=300' >/dev/null   # served at /sw.js on every couple site
    bash "$(basename "$0")" info
    ;;
  info)
    aws cloudformation describe-stacks --region "$REGION" --stack-name "$STACK" --query 'Stacks[0].Outputs' --output table
    ;;
  *) sed -n '2,6p' "$0"; exit 1 ;;
esac
