const crypto = require('crypto');
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.TABLE_NAME;
const BASE_URL = process.env.BASE_URL || 'https://short.darlingtonchanakira.com';

const CODE_LENGTH = 5;
const MAX_RETRIES = 5;

function buildResponse(statusCode, body) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    },
    body: JSON.stringify(body)
  };
}

function generateCode(length = CODE_LENGTH) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const bytes = crypto.randomBytes(length);
  let code = '';

  for (let i = 0; i < length; i += 1) {
    code += chars[bytes[i] % chars.length];
  }

  return code;
}

function normalizeUrl(url) {
  try {
    const parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return null;
    }
    return parsed.toString();
  } catch (_error) {
    return null;
  }
}

exports.handler = async (event) => {
  if (!TABLE_NAME) {
    return buildResponse(500, { error: 'TABLE_NAME is not configured' });
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch (_error) {
    return buildResponse(400, { error: 'Invalid JSON payload' });
  }

  const normalizedUrl = normalizeUrl(body.url);
  if (!normalizedUrl) {
    return buildResponse(400, { error: 'A valid http/https URL is required' });
  }

  const createdAt = new Date().toISOString();

  for (let attempt = 0; attempt < MAX_RETRIES; attempt += 1) {
    const code = generateCode();

    try {
      await docClient.send(
        new PutCommand({
          TableName: TABLE_NAME,
          Item: {
            code,
            url: normalizedUrl,
            createdAt,
            clickCount: 0
          },
          ConditionExpression: 'attribute_not_exists(code)'
        })
      );

      return buildResponse(201, {
        code,
        shortUrl: `${BASE_URL}/${code}`
      });
    } catch (error) {
      if (error.name !== 'ConditionalCheckFailedException') {
        console.error('Failed to store short link', error);
        return buildResponse(500, { error: 'Could not create short link' });
      }
    }
  }

  return buildResponse(500, { error: 'Could not generate a unique code, retry request' });
};
