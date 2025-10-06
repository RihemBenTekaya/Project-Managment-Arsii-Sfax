import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { USER_ROLES, ROLE_ROUTES } from '../utils/constants';

// Demo users
const mockUsers = [
  { 
    id: 1, 
    email: 'admin@arsii.com',
    password: 'admin123', 
    role: USER_ROLES.ADMIN,
    name: 'Admin User'
  },
  { 
    id: 2, 
    email: 'manager@arsii.com',
    password: 'manager123', 
    role: USER_ROLES.MANAGER,
    name: 'Manager User'
  },
  { 
    id: 3, 
    email: 'teamlead@arsii.com',
    password: 'lead123', 
    role: USER_ROLES.TEAM_LEAD,
    name: 'Team Lead'
  },
  { 
    id: 4, 
    email: 'member@arsii.com',
    password: 'member123', 
    role: USER_ROLES.MEMBER,
    name: 'Team Member'
  }
];

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const user = mockUsers.find(u => u.email === email && u.password === password);
      if (!user) {
        setError('Invalid credentials');
        return;
      }

      // ✅ Map to AuthContext format
      const authUser = {
        name: user.name,
        email: user.email,
        role: user.role,
        permissions: {} // optional
      };

      await login(authUser);
      navigate(ROLE_ROUTES[user.role] || '/dashboard');
    } catch (err) {
      setError('Authentication failed. Please try again.');
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            ARSII PMT Login
          </h2>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <input
                type="email"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <input
                type="password"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              Sign in
            </button>
          </div>

          <div className="mt-4 text-center text-sm text-gray-600">
            <p>Demo accounts:</p>
            <p>admin@arsii.com / admin123</p>
            <p>manager@arsii.com / manager123</p>
            <p>teamlead@arsii.com / lead123</p>
            <p>member@arsii.com / member123</p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
