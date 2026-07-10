const BASE_URL = 'http://localhost:5000/api';

async function request(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('edumaster_token');
  
  const headers = new Headers(options.headers || {});
  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const config: RequestInit = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, config);
    
    // Automatically handle 401 Unauthorized (invalid/expired token)
    if (response.status === 401) {
      localStorage.removeItem('edumaster_token');
      localStorage.removeItem('edumaster_user');
      // Dispatch a storage event to alert state listeners
      window.dispatchEvent(new Event('auth_logout'));
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! Status: ${response.status}`);
    }

    return await response.json();
  } catch (error: any) {
    console.error(`API Request Failure [${options.method || 'GET'} ${endpoint}]:`, error);
    throw error;
  }
}

export const api = {
  get(endpoint: string, options?: RequestInit) {
    return request(endpoint, { ...options, method: 'GET' });
  },
  post(endpoint: string, body?: any, options?: RequestInit) {
    return request(endpoint, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  },
  put(endpoint: string, body?: any, options?: RequestInit) {
    return request(endpoint, {
      ...options,
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    });
  },
  delete(endpoint: string, options?: RequestInit) {
    return request(endpoint, { ...options, method: 'DELETE' });
  },
};
