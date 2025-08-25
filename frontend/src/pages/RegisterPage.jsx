import React, { useContext } from 'react';
import AuthContext from '../context/AuthContext';
import { Link } from 'react-router-dom';

const glassCardStyle = "bg-white/30 backdrop-blur-xl border border-white/40 shadow-lg rounded-3xl";

const RegisterPage = () => {
  const { registerUser } = useContext(AuthContext);

  const handleSubmit = (e) => {
    e.preventDefault();
    const username = e.target.username.value;
    const password = e.target.password.value;
    registerUser(username, password);
  };

  return (
    <div className="flex items-center justify-center h-full">
      <div className={`${glassCardStyle} p-8 max-w-md w-full text-center`}>
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Register</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <input type="text" name="username" placeholder="Username" required className="w-full bg-white/50 border border-white/50 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-blue-400"/>
          </div>
          <div>
            <input type="password" name="password" placeholder="Password" required className="w-full bg-white/50 border border-white/50 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-blue-400"/>
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:bg-blue-700 transition">
            Register
          </button>
        </form>
         <p className="mt-6 text-gray-600">
          Already have an account? <Link to="/login" className="text-blue-600 hover:underline">Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;