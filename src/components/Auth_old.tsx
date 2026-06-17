import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { addUser, authenticateUser, logoutUser, checkAuthState, UserData } from '../utils/userUtils';
import { t } from '../utils/languageUtils';

const Auth: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<UserData | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      const { user, isLoading } = await checkAuthState();
      setCurrentUser(user);
      setIsAuthLoading(isLoading);
      if (user) {
        navigate('/dashboard');
      }
    };
    checkAuth();
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (isRegistering) {
        const newUser = await addUser({
          email,
          password,
          name,
          gender: 'male',
          age: 0,
          weight: 0,
          height: 0,
        });
        console.log('Registered user:', newUser);
        setCurrentUser(newUser);
        navigate('/dashboard');
      } else {
        const user = await authenticateUser(email, password);
        if (user) {
          console.log('Logged in user:', user);
          setCurrentUser(user);
          navigate('/dashboard');
        } else {
          setError('User not found in Firestore');
        }
      }
    } catch (error: any) {
      console.error('Auth error:', error);
      setError(error.message || 'Authentication failed');
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
      setCurrentUser(null);
      console.log('Logged out');
      navigate('/auth');
    } catch (error) {
      console.error('Logout error:', error);
      setError('Failed to log out');
    }
  };

  if (isAuthLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex items-center justify-center h-screen">
      <div className="p-6 bg-white rounded shadow-md w-96">
        <h2 className="text-2xl font-bold mb-4">{isRegistering ? t('register') : t('login')}</h2>
        {error && <div className="text-red-500 mb-4">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegistering && (
            <div>
              <label className="block text-sm font-medium">{t('yourName')}</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full p-2 border rounded"
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium">{t('email')}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full p-2 border rounded"
            />
          </div>
          <div>
            <label className="block text-sm font-medium">{t('password')}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full p-2 border rounded"
            />
          </div>
          <button type="submit" className="w-full p-2 bg-blue-500 text-white rounded">
            {isRegistering ? t('register') : t('login')}
          </button>
        </form>
        <div className="mt-4 text-center">
          <button
            onClick={() => setIsRegistering(!isRegistering)}
            className="text-blue-500 hover:underline"
          >
            {isRegistering ? t('alreadyHaveAccount') : t('dontHaveAccount')}
          </button>
        </div>
        <div className="mt-2 text-center">
          <button onClick={handleLogout} className="text-red-500 hover:underline">
            {t('logout')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Auth;