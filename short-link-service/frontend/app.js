const API_BASE_URL = window.SHORTENER_API_BASE_URL || 'https://replace-with-api-id.execute-api.us-east-1.amazonaws.com/prod';

const form = document.getElementById('shortenForm');
const input = document.getElementById('longUrl');
const button = document.getElementById('generateButton');
const result = document.getElementById('result');

function renderMessage(message, isError = false) {
  result.textContent = message;
  result.style.color = isError ? '#fca5a5' : '#e2e8f0';
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const url = input.value.trim();
  if (!url) {
    renderMessage('Please enter a URL.', true);
    return;
  }

  button.disabled = true;
  button.textContent = 'Generating...';
  renderMessage('');

  try {
    const response = await fetch(`${API_BASE_URL}/shorten`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ url })
    });

    const payload = await response.json();

    if (!response.ok) {
      throw new Error(payload.error || 'Failed to create short link');
    }

    const shortUrl = payload.shortUrl || `https://short.darlingtonchanakira.com/${payload.code}`;
    result.innerHTML = `Short URL: <a href="${shortUrl}" target="_blank" rel="noopener noreferrer">${shortUrl}</a>`;
    result.style.color = '#e2e8f0';
  } catch (error) {
    renderMessage(error.message, true);
  } finally {
    button.disabled = false;
    button.textContent = 'Generate';
  }
});
