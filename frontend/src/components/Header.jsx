import React, { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, LayoutDashboard, FileText, PlusSquare, Info, Mail } from './Icons';
import AuthContext from '../context/AuthContext';

const glassCardStyle = "bg-white/30 backdrop-blur-xl border border-white/40 shadow-lg rounded-3xl";

// A reusable NavLink component for consistent styling
const NavLink = ({ to, active, children }) => (
    <Link
        to={to}
        className={`flex items-center gap-2 py-2 px-3 sm:px-4 rounded-lg transition-all duration-200 text-sm font-semibold ${
            active ? 'bg-blue-600 text-white shadow-md' : 'text-gray-600 hover:bg-white/50 hover:text-gray-900'
        }`}
    >
        {children}
    </Link>
);

const Header = () => {
    const location = useLocation();
    const { user, logoutUser } = useContext(AuthContext);

    // --- THE FIX: Define a single list of all navigation items ---
    const navItems = [
        { name: 'Home', path: '/', icon: Home },
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'All Cases', path: '/cases', icon: FileText },
        { name: 'New Case', path: '/new-case', icon: PlusSquare },
        { name: 'About', path: '/about', icon: Info },
        { name: 'Contact', path: '/contact', icon: Mail },
    ];

    return (
        <header className={`${glassCardStyle} p-4 flex items-center justify-between sticky top-6 z-20 max-w-screen-2xl mx-auto w-full`}>
            {/* Logo Link */}
            <div className="flex-1 flex justify-start">
                <Link to={user ? "/dashboard" : "/"} className="flex items-center gap-3">
                    <div className="bg-blue-600 p-2 rounded-lg">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-white">
                            <path d="M12 5V19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M5 12H19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                    </div>
                    <h1 className="text-xl tracking-wider uppercase hidden sm:block">
                        <span className="font-extrabold text-gray-800">ERISA</span>
                        <span className="font-medium text-gray-700">AGENT</span>
                    </h1>
                </Link>
            </div>
            
            {/* Main Navigation Links */}
            <nav className="flex justify-center">
                <ul className="flex items-center gap-1 sm:gap-2">
                    {/* --- THE FIX: Always render all nav items --- */}
                    {navItems.map(item => (
                        <li key={item.name}>
                            <NavLink to={item.path} active={location.pathname.startsWith(item.path) && item.path !== '/' || location.pathname === item.path}>
                                <item.icon className="w-5 h-5 sm:w-4 sm:h-4" />
                                <span className="hidden md:inline">{item.name}</span>
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>

            {/* Auth Section (Login/Logout) */}
            <div className="flex-1 flex justify-end">
                {user ? (
                    <button
                        onClick={logoutUser}
                        className="text-sm font-semibold text-gray-600 hover:text-red-500 transition"
                    >
                        Logout
                    </button>
                ) : (
                    <NavLink to="/login" active={location.pathname === '/login'}>
                        Login / Register
                    </NavLink>
                )}
            </div>
        </header>
    );
};

export default Header;