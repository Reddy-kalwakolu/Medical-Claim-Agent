import React, { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { CaseProvider } from './context/CaseContext';
import AuthContext, { AuthProvider } from './context/AuthContext';

import Header from './components/Header';
import Footer from './components/Footer';
import BubbleBackground from './components/BubbleBackground';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import AllCasesPage from './pages/AllCasesPage';
import NewCasePage from './pages/NewCasePage';
import CaseDetailPage from './pages/CaseDetailPage';
// --- THE FIX: Import the missing pages ---
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';

// A wrapper for routes that require authentication
const PrivateRoute = ({ children }) => {
  const { user } = useContext(AuthContext);
  return user ? children : <Navigate to="/login" />;
};

export default function App() {
    return (
        <AuthProvider>
            <CaseProvider>
                <BubbleBackground />
                <div className="min-h-screen text-gray-900 p-4 lg:p-6 flex flex-col gap-6 relative z-10">
                    <Header />
                    <main className="flex-1 w-full max-w-screen-2xl mx-auto overflow-y-auto">
                        <Routes>
                            {/* --- THE FIX: Add public routes that anyone can see --- */}
                            <Route path="/" element={<HomePage />} />
                            <Route path="/about" element={<AboutPage />} />
                            <Route path="/contact" element={<ContactPage />} />
                            
                            {/* Auth Routes */}
                            <Route path="/login" element={<LoginPage />} />
                            <Route path="/register" element={<RegisterPage />} />
                            
                            {/* --- THE FIX: Protect the private routes --- */}
                            <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
                            <Route path="/cases" element={<PrivateRoute><AllCasesPage /></PrivateRoute>} />
                            <Route path="/cases/:caseId" element={<PrivateRoute><CaseDetailPage /></PrivateRoute>} />
                            <Route path="/new-case" element={<PrivateRoute><NewCasePage /></PrivateRoute>} />
                        </Routes>
                    </main>
                    <Footer />
                </div>
            </CaseProvider>
        </AuthProvider>
    );
}