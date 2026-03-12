# System Design

## Components

1. **Frontend (S3 + CloudFront)**
   - Static single-page experience for creating short links.
   - Uses vanilla HTML/CSS/JavaScript to keep bundle size tiny.

2. **API Gateway**
   - `POST /shorten`: accepts long URL and returns generated code.
   - `GET /{code}`: resolves a short code and redirects.

3. **Lambda Functions**
   - `createShortLink`: validates URL, generates a random code, stores mapping.
   - `redirect`: retrieves mapping, increments `clickCount`, and returns `302` redirect.

4. **DynamoDB**
   - Table name: `short-links`
   - PK: `code` (string)
   - Attributes: `code`, `url`, `createdAt`, `clickCount`

## Data lifecycle

- On create, the service writes a new item with `clickCount = 0`.
- On redirect, the service reads the item and atomically increments click count.
- Missing code results in `404` response.

## Reliability considerations

- Conditional write prevents collisions when short code already exists.
- Retry loop for code generation handles rare random collisions.
- Stateless Lambdas and on-demand DynamoDB support horizontal scaling.
