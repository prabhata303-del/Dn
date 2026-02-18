import React, { useState } from 'react';
import { FirebaseService } from '../../services/firebaseService';
import { useAuth } from '../../context/AuthContext';
import type { PageId } from '../../App';
import PasswordVisibilityToggle from './PasswordVisibilityToggle';

interface RegisterPageProps {
  showPage: (id: PageId) => void;
}

const RegisterPage: React.FC<RegisterPageProps> = ({ showPage }) => {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pincode, setPincode] = useState('');
  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [loading, setLoading] = useState(false);
  const { authError, setAuthError } = useAuth();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setAuthError(null);

    if (!name || !mobile || !email || !password || !pincode || !state || !district || !addressLine) {
      setAuthError("All fields marked with * are required.");
      setLoading(false);
      return;
    }
    if (mobile.length !== 10 || isNaN(Number(mobile))) {
      setAuthError("Please enter a valid 10-digit mobile number.");
      setLoading(false);
      return;
    }
    if (pincode.length !== 6 || isNaN(Number(pincode))) {
      setAuthError("Please enter a valid 6-digit pincode.");
      setLoading(false);
      return;
    }
    if (password.length < 6) {
      setAuthError("Password must be at least 6 characters.");
      setLoading(false);
      return;
    }
    if (password !== confirmPassword) {
      setAuthError("Passwords do not match. Please try again.");
      setLoading(false);
      return;
    }

    try {
      await FirebaseService.registerUser(email, password, name, mobile, pincode, { state, district, line: addressLine });
      // AuthContext's onAuthStateChanged will handle redirection
      alert("Registration successful! Please login.");
      showPage('loginPage'); // Redirect to login page after successful registration
    } catch (error: any) {
      console.error("Registration Error:", error.message);
      if (error.code === 'auth/email-already-in-use') {
        setAuthError("This email is already registered. Please use the Login tab or the 'Reset Password' link below.");
      } else {
        setAuthError("Registration Failed: " + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRegister = async () => {
    setLoading(true);
    setAuthError(null);
    try {
      await FirebaseService.signInWithGoogle();
      // AuthContext's onAuthStateChanged will handle redirection
    } catch (error: any) {
      console.error("Google Sign-In Error:", error);
      setAuthError("Google Sign-Up failed. Please try again or use email/password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-5 box-border bg-[#ecf0f1]">
      <div className="relative w-full rounded-2xl bg-white shadow-xl animate-fade-in sm:max-w-md overflow-y-auto before:absolute before:top-0 before:left-0 before:right-0 before:h-1.5 before:bg-primary-gradient"
        style={{ maxHeight: '80vh' }}>
        <div className="text-center px-7 py-10 pb-0">
          <div className="w-20 h-20 mx-auto mb-4 flex items-center justify-center rounded-full bg-white text-primary text-4xl shadow-md overflow-hidden">
            <img src="https://i.ibb.co/kgVKVjz0/IMG-20260117-112546.jpg" alt="Shuvidha Seva Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-2xl font-bold text-[#2d3436] mb-0">Create Account</h1>
          <p className="text-sm text-[#b2bec3] mt-1">Join the Shuvidha Seva community today!</p>
        </div>

        <div className="p-7">
          {authError && (
            <p className="text-danger text-center text-sm bg-red-100 p-2.5 rounded-lg mb-4 block">{authError}</p>
          )}
          <p className="text-danger text-center text-sm mb-4">* All fields are required</p>

          <form onSubmit={handleRegister}>
            <div className="relative mb-5">
              <label className="text-xs font-semibold text-[#636e72] mb-1.5 block ml-1.5">* FULL NAME</label>
              <input
                type="text"
                className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border-2 border-gray-100 rounded-xl text-base outline-none focus:bg-white focus:border-primary focus:shadow-md transition-all duration-300 text-textColor"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <i className="fas fa-user absolute left-4 top-1/2 -translate-y-1/2 text-[#b2bec3] transition-colors duration-300"></i>
            </div>
            <div className="relative mb-5">
              <label className="text-xs font-semibold text-[#636e72] mb-1.5 block ml-1.5">* MOBILE NUMBER</label>
              <input
                type="tel"
                className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border-2 border-gray-100 rounded-xl text-base outline-none focus:bg-white focus:border-primary focus:shadow-md transition-all duration-300 text-textColor"
                placeholder="9876543210"
                maxLength={10}
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                required
              />
              <i className="fas fa-mobile-alt absolute left-4 top-1/2 -translate-y-1/2 text-[#b2bec3] transition-colors duration-300"></i>
            </div>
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
                id="registerPassword"
                className="w-full pl-11 pr-12 py-3.5 bg-gray-50 border-2 border-gray-100 rounded-xl text-base outline-none focus:bg-white focus:border-primary focus:shadow-md transition-all duration-300 text-textColor"
              />
              <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-[#b2bec3] transition-colors duration-300"></i>
            </div>
            <div className="relative mb-5">
              <label className="text-xs font-semibold text-[#636e72] mb-1.5 block ml-1.5">* CONFIRM PASSWORD</label>
              <PasswordVisibilityToggle
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="********"
                id="registerConfirmPassword"
                className="w-full pl-11 pr-12 py-3.5 bg-gray-50 border-2 border-gray-100 rounded-xl text-base outline-none focus:bg-white focus:border-primary focus:shadow-md transition-all duration-300 text-textColor"
              />
              <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-[#b2bec3] transition-colors duration-300"></i>
            </div>

            <h3 className="text-lg font-bold mt-7 mb-4 text-primary">Delivery Address</h3>

            <div className="mb-5">
              <label className="text-xs font-semibold text-[#636e72] mb-1.5 block ml-1.5">* PINCODE</label>
              <input
                type="tel"
                className="w-full px-4 py-3.5 bg-gray-50 border-2 border-gray-100 rounded-xl text-base outline-none focus:bg-white focus:border-primary focus:shadow-md transition-all duration-300 text-textColor"
                placeholder="Enter Pincode"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                required
              />
            </div>
            <div className="mb-5">
              <label className="text-xs font-semibold text-[#636e72] mb-1.5 block ml-1.5">* STATE</label>
              <input
                type="text"
                className="w-full px-4 py-3.5 bg-gray-50 border-2 border-gray-100 rounded-xl text-base outline-none focus:bg-white focus:border-primary focus:shadow-md transition-all duration-300 text-textColor"
                placeholder="State Name"
                value={state}
                onChange={(e) => setState(e.target.value)}
                required
              />
            </div>
            <div className="mb-5">
              <label className="text-xs font-semibold text-[#636e72] mb-1.5 block ml-1.5">* DISTRICT</label>
              <input
                type="text"
                className="w-full px-4 py-3.5 bg-gray-50 border-2 border-gray-100 rounded-xl text-base outline-none focus:bg-white focus:border-primary focus:shadow-md transition-all duration-300 text-textColor"
                placeholder="District Name"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                required
              />
            </div>
            <div className="mb-5">
              <label className="text-xs font-semibold text-[#636e72] mb-1.5 block ml-1.5">* VILLAGE / BUILDING / HOUSE</label>
              <input
                type="text"
                className="w-full px-4 py-3.5 bg-gray-50 border-2 border-gray-100 rounded-xl text-base outline-none focus:bg-white focus:border-primary focus:shadow-md transition-all duration-300 text-textColor"
                placeholder="Flat No, Building Name, Village"
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="w-full p-4 bg-primary-gradient text-white font-semibold rounded-xl shadow-lg transition-transform duration-200 active:scale-98 disabled:cursor-not-allowed disabled:opacity-80 disabled:shadow-none flex items-center justify-center"
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Sign Up Now'}
            </button>
          </form>

          <div className="flex items-center text-center text-[#b2bec3] font-semibold text-xs tracking-wider my-4 before:flex-1 before:border-b before:border-[#dfe6e9] before:mr-4 after:flex-1 after:border-b after:border-[#dfe6e9] after:ml-4">
            OR
          </div>
          <button
            onClick={handleGoogleRegister}
            className="w-full p-4 bg-white text-gray-700 font-semibold rounded-xl shadow-lg transition-transform duration-200 active:scale-98 disabled:cursor-not-allowed disabled:opacity-80 disabled:shadow-none flex items-center justify-center mt-0"
            disabled={loading}
          >
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/Google_%22G%22_logo.svg/768px-Google_%22G%22_logo.svg.png" alt="Google" className="w-5 mr-2.5" />
            Sign up with Google
          </button>

          <div className="text-center mt-4 text-sm text-[#636e72]">
            Already have an account?{' '}
            <a href="#" onClick={() => showPage('loginPage')} className="text-primary font-semibold no-underline">
              Login
            </a>
          </div>
          <p className="text-center mt-2.5 text-sm">
            Forgot your password?{' '}
            <a href="#" onClick={() => alert('Password reset link has been sent to your email (Simulated).')} className="text-primary">
              Reset Password
            </a>
          </p>
          <div className="text-center mt-5 text-xs text-[#636e72]">
            By signing up, you agree to our{' '}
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

export default RegisterPage;
