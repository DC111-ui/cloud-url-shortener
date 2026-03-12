# Short Link Platform

A serverless URL shortener built on AWS to demonstrate scalable cloud architecture and infrastructure-as-code practices.

## Architecture diagram

```text
Cloudflare → CloudFront → API Gateway → Lambda → DynamoDB
```

## Features

- Serverless architecture
- Low-latency redirects
- Click analytics
- Infrastructure as Code using AWS SAM

## Repository layout

```text
short-link-service/
├── README.md
├── frontend/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── backend/
│   ├── template.yaml
│   └── src/
│       ├── createShortLink.js
│       └── redirect.js
└── docs/
    ├── architecture.md
    └── system-design.md
```

## API

### Create short link

**POST** `/shorten`

Request body:

```json
{
  "url": "https://example.com"
}
```

Response:

```json
{
  "code": "a7F3k",
  "shortUrl": "https://short.darlingtonchanakira.com/a7F3k"
}
```

### Redirect

**GET** `/{code}`

Response:

- `302 Location: https://example.com`

## DynamoDB schema

- **Table name**: `short-links`
- **Partition key**: `code` (string)
- **Attributes**: `code`, `url`, `createdAt`, `clickCount`

## Deployment instructions

1. Install [AWS SAM CLI](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html).
2. Build the application:

```bash
cd short-link-service/backend
sam build
```

3. Deploy to AWS:

```bash
sam deploy --guided
```

## Environment variables

- `TABLE_NAME`
- `BASE_URL` (optional, defaults to `https://short.darlingtonchanakira.com`)

## Frontend configuration

Set API base URL in `frontend/app.js` by replacing `API_BASE_URL` placeholder with your deployed API Gateway URL.

## Domain and DNS

- Frontend and API are delivered behind CloudFront.
- Cloudflare DNS routes `short.darlingtonchanakira.com` to the CloudFront distribution.
