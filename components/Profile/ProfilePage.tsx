import React, { useState, useEffect, useRef } from 'react';
import Header from '../common/Header';
import { useAuth } from '../../context/AuthContext';
import { FirebaseService } from '../../services/firebaseService';
import type { PageId } from '../../App';

interface ProfilePageProps {
  showPage: (id: PageId) => void;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ showPage }) => {
  const { currentUser, userData, loading: authLoading, fetchUserPincodeAndData } = useAuth();
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // If a user logs in via Google and doesn't have complete address info,
    // prompt them to update it here.
    if (!authLoading && currentUser && userData &&
        (!userData.mobile || !userData.pincode || !userData.address.state || !userData.address.line)) {
      alert("Please update your mobile number and full delivery address for smooth deliveries!");
    }
  }, [authLoading, currentUser, userData]);

  const handleLogout = async () => {
    try {
      await FirebaseService.signOutUser();
      // AuthContext will handle redirection to login page and clearing user data
    } catch (error) {
      console.error("Logout Failed:", error);
      alert("Logout failed. Please try again.");
    }
  };

  const handleChangeProfileImage = () => {
    fileInputRef.current?.click();
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
        // In a real app, you would upload this image to Firebase Storage
        // and save the download URL to the user's profile in the database.
        alert('Profile image updated locally (upload to server simulated).');
      };
      reader.readAsDataURL(file);
    }
  };

  const addressDisplay = userData ?
    `${userData.address?.line || 'N/A'}, ${userData.address?.district || 'N/A'}, ${userData.address?.state || 'N/A'} - ${userData.pincode || 'N/A'}` : 'N/A';


  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Header title="My Profile" showBackButton={true} onBack={() => showPage('appContainer')} customHeaderClass="bg-primary-gradient text-white rounded-b-3xl shadow-lg" />

      <div className="flex-1 p-5 overflow-y-auto">
        <div className="bg-white rounded-xl p-5 mb-5 shadow-sm text-center">
          <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gray-100 text-textColor relative overflow-hidden flex items-center justify-center">
            {profileImage ? (
              <img src={profileImage} alt="Profile" className="w-full h-full object-cover rounded-full" />
            ) : (
              <i className="fas fa-user text-4xl"></i>
            )}
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
          </div>
          <button onClick={handleChangeProfileImage} className="text-sm text-primary no-underline bg-transparent border-none cursor-pointer">
            Change Photo
          </button>

          <h3 className="text-lg font-semibold mt-2.5 mb-0 text-[#2d3436]">
            {userData?.name || currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Guest User'}
          </h3>
          <p className="text-[#636e72] text-sm">{userData?.email || currentUser?.email || 'N/A'}</p>
          <p className="text-[#636e72] text-sm font-semibold">Mobile: {userData?.mobile || 'N/A'}</p>
          <p className="text-[#636e72] text-sm mt-1">Address: {addressDisplay}</p>

          <button
            onClick={handleLogout}
            className="w-1/2 p-4 bg-danger text-white font-semibold rounded-xl shadow-lg transition-transform duration-200 active:scale-98 disabled:cursor-not-allowed disabled:opacity-80 disabled:shadow-none flex items-center justify-center mt-5 mx-auto"
          >
            <i className="fas fa-sign-out-alt mr-2"></i> Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
