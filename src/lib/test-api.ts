// Utility untuk test koneksi API
export const testApiConnection = async () => {
  try {
    const response = await fetch('/api/v1/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: 'admin',
        password: 'password'
      })
    });

    console.log('Test API Response:', {
      status: response.status,
      statusText: response.statusText,
      headers: Object.fromEntries(response.headers.entries()),
    });

    const data = await response.text();
    console.log('Response body:', data);

    return { response, data };
  } catch (error) {
    console.error('Test API Error:', error);
    throw error;
  }
};