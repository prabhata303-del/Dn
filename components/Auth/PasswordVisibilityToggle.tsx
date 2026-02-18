import React, { useState } from 'react';

interface PasswordVisibilityToggleProps {
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  id?: string;
  className?: string;
}

const PasswordVisibilityToggle: React.FC<PasswordVisibilityToggleProps> = ({
  value,
  onChange,
  placeholder,
  id,
  className,
}) => {
  const [showPassword, setShowPassword] = useState(false);

  const toggleVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="relative">
      <input
        type={showPassword ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        id={id}
        className={className}
        required
      />
      <i
        className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'} absolute right-4 top-1/2 -translate-y-1/2 text-[#b2bec3] cursor-pointer transition-colors duration-300`}
        onClick={toggleVisibility}
      ></i>
    </div>
  );
};

export default PasswordVisibilityToggle;
