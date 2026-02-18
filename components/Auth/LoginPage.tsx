import React, { useState } from 'react';
import { FirebaseService } from '../../services/firebaseService';
import { useAuth } from '../../context/AuthContext';
import type { PageId } from '../../App';
import PasswordVisibilityToggle from './PasswordVisibilityToggle'; // Import new component

interface LoginPageProps {
  showPage: (id: PageId) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ showPage }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { authError, setAuthError } = useAuth(); // Use authError from context

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setAuthError(null); // Clear previous errors

    try {
      await FirebaseService.signInUser(email, password);
      // AuthContext's onAuthStateChanged will handle redirection
    } catch (error: any) {
      console.error("Login Error:", error.message);
      if (error.message.includes("auth/invalid-credential") || error.message.includes("auth/wrong-password")) {
        setAuthError("Login Failed: Invalid email or password.");
      } else if (error.message.includes("auth/user-not-found")) {
        setAuthError("Login Failed: User not found. Please register.");
      } else {
        setAuthError("Login Failed: " + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setAuthError(null); // Clear previous errors
    try {
      await FirebaseService.signInWithGoogle();
      // AuthContext's onAuthStateChanged will handle redirection
    } catch (error: any) {
      console.error("Google Sign-In Error:", error);
      setAuthError("Google Sign-In failed. Please try again or use email/password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-5 box-border bg-[#ecf0f1]">
      <div className="relative w-full rounded-2xl bg-white shadow-xl animate-fade-in sm:max-w-md before:absolute before:top-0 before:left-0 before:right-0 before:h-1.5 before:bg-primary-gradient">
        <div className="text-center px-7 py-10">
          <div className="w-20 h-20 mx-auto mb-4 flex items-center justify-center rounded-full bg-white text-primary text-4xl shadow-md overflow-hidden">
            <img src="https://i.ibb.co/kgVKVjz0/IMG-20260117-112546.jpg" alt="Shuvidha Seva Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-2xl font-bold text-[#2d3436] mb-0">Welcome Back</h1>
          <p className="text-sm text-[#b2bec3] mt-1">Sign in with your Email and Password</p>
        </div>

        <div className="p-7 pt-0">
          {authError && (
            <p className="text-danger text-center text-sm bg-red-100 p-2.5 rounded-lg mb-4 block">{authError}</p>
          )}

          <form onSubmit={handleLogin}>
            <div className="relative mb-5">
              <label className="text-xs font-semibold text-[#636e72] mb-1.5 block ml-1.5">* EMAIL ADDRESS</label>
              <input
                type="email"
                className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border-2 border-gray-100 rounded-xl text-base outline-none focus:bg-white focus:border-primary focus:shadow-md transition-all duration-300 text-textColor"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <i className="fas fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-[#b2bec3] transition-colors duration-300"></i>
            </div>
            <div className="relative mb-5">
              <label className="text-xs font-semibold text-[#636e72] mb-1.5 block ml-1.5">* PASSWORD</label>
              <PasswordVisibilityToggle
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="********"
                id="login-password"
                className="w-full pl-11 pr-12 py-3.5 bg-gray-50 border-2 border-gray-100 rounded-xl text-base outline-none focus:bg-white focus:border-primary focus:shadow-md transition-all duration-300 text-textColor"
              />
              <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-[#b2bec3] transition-colors duration-300"></i>
            </div>
            <button
              type="submit"
              className="w-full p-4 bg-primary-gradient text-white font-semibold rounded-xl shadow-lg transition-transform duration-200 active:scale-98 disabled:cursor-not-allowed disabled:opacity-80 disabled:shadow-none flex items-center justify-center"
              disabled={loading}
            >
              {loading ? 'Signing In...' : 'Login to Shuvidha Seva'}
            </button>
          </form>

          <div className="flex items-center text-center text-[#b2bec3] font-semibold text-xs tracking-wider my-6 before:flex-1 before:border-b before:border-[#dfe6e9] before:mr-4 after:flex-1 after:border-b after:border-[#dfe6e9] after:ml-4">
            OR
          </div>
          <button
            onClick={handleGoogleLogin}
            className="w-full p-4 bg-white text-gray-700 font-semibold rounded-xl shadow-lg transition-transform duration-200 active:scale-98 disabled:cursor-not-allowed disabled:opacity-80 disabled:shadow-none flex items-center justify-center mt-0"
            disabled={loading}
          >
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/Google_%22G%22_logo.svg/768px-Google_%22G%22_logo.svg.png" alt="Google" className="w-5 mr-2.5" />
            Sign in with Google
          </button>

          <div className="text-center mt-4 text-sm text-[#636e72]">
            Don't have an account?{' '}
            <a href="#" onClick={() => showPage('registerPage')} className="text-primary font-semibold no-underline">
              Register
            </a>
          </div>
          <div className="text-center mt-5 text-xs text-[#636e72]">
            By logging in, you agree to our{' '}
            <a href="#" onClick={() => showPage('termsPage')} className="text-primary">
              Terms & Conditions
            </a>{' '}
            and{' '}
            <a href="#" onClick={() => showPage('privacyPage')} className="text-primary">
              Privacy Policy
            </a>
            .
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
