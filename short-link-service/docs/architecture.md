# Architecture Overview

## High-level flow

```text
User
  ↓
Cloudflare DNS
  ↓
CloudFront
  ↓
S3 (frontend)
  ↓
API Gateway
  ↓
Lambda
  ↓
DynamoDB
```

## Redirect flow

```text
User → CloudFront → API Gateway → Lambda → DynamoDB → HTTP 302 redirect
```

## Why this architecture

- **Fully managed serverless stack**: scales automatically without server management.
- **Low latency**: CloudFront caches static assets near users while API Gateway and Lambda execute on-demand.
- **Operational simplicity**: infrastructure is defined using AWS SAM for repeatable deployments.
- **Burst-ready**: suitable for traffic spikes typical of shared short links.
