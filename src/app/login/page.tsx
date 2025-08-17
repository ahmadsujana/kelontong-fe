'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Card from '@/components/atoms/Card';
import Button from '@/components/atoms/Button';
import Input from '@/components/atoms/Input';
import { api, endpoints } from '@/lib/api';
import { LogIn } from 'lucide-react';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    console.log('Form submit:', { username, endpoint: endpoints.auth.login });

    try {
      const response = await api.post(endpoints.auth.login, {
        username,
        password,
      });

      console.log('Login success:', response.data);

      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        // Set cookie for middleware
        document.cookie = `token=${response.data.token}; path=/; max-age=86400`;
        router.push('/reports');
      }
    } catch (err: any) {
      console.error('Login error details:', {
        status: err.response?.status,
        statusText: err.response?.statusText,
        data: err.response?.data,
        headers: err.response?.headers,
        url: err.config?.url,
        method: err.config?.method,
        requestData: err.config?.data
      });
      setError(err.response?.data?.message || `Login failed: ${err.response?.status} ${err.response?.statusText}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pastel-yellow via-pastel-mint to-pastel-lavender flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="mx-auto w-12 h-12 bg-pastel-blue rounded-full flex items-center justify-center mb-4">
            <LogIn className="w-6 h-6 text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Login</h1>
          <p className="text-gray-600">Masuk ke sistem Kelontong API</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            placeholder="Masukkan username"
          />

          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Masukkan password"
          />

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </Button>
        </form>

        <div className="mt-6 text-center space-y-2">
          <p className="text-sm text-gray-600">
            Demo credentials: admin/password
          </p>
          <Button
            type="button"
            variant="secondary"
            className="w-full"
            onClick={async () => {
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
                
                console.log('Direct fetch test:', {
                  status: response.status,
                  statusText: response.statusText,
                });
                
                const data = await response.text();
                console.log('Response:', data);
                
                alert(`Status: ${response.status} - Check console for details`);
              } catch (error) {
                console.error('Fetch error:', error);
                alert('Fetch error - Check console');
              }
            }}
          >
            Test API Connection
          </Button>
        </div>
      </Card>
    </div>
  );
}