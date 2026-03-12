const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, GetCommand, UpdateCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.TABLE_NAME;

function textResponse(statusCode, message) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8'
    },
    body: message
  };
}

exports.handler = async (event) => {
  if (!TABLE_NAME) {
    return textResponse(500, 'TABLE_NAME is not configured');
  }

  const code = event?.pathParameters?.code;

  if (!code) {
    return textResponse(400, 'Short code is required');
  }

  try {
    const result = await docClient.send(
      new GetCommand({
        TableName: TABLE_NAME,
        Key: { code }
      })
    );

    if (!result.Item) {
      return textResponse(404, 'Short link not found');
    }

    await docClient.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { code },
        UpdateExpression: 'SET clickCount = if_not_exists(clickCount, :zero) + :incr',
        ExpressionAttributeValues: {
          ':zero': 0,
          ':incr': 1
        }
      })
    );

    return {
      statusCode: 302,
      headers: {
        Location: result.Item.url,
        'Cache-Control': 'no-store'
      },
      body: ''
    };
  } catch (error) {
    console.error('Redirect failed', error);
    return textResponse(500, 'Internal server error');
  }
};
