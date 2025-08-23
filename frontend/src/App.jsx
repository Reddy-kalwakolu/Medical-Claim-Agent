import React, { useState } from 'react';

// Import all components and pages
import Header from './components/Header';
import Footer from './components/Footer';
import BubbleBackground from './components/BubbleBackground';
import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage';
import AllCasesPage from './pages/AllCasesPage';
import NewCasePage from './pages/NewCasePage';
import CaseDetailPage from './pages/CaseDetailPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';

// This mock data will eventually be replaced by API calls
const allCasesData = [
    { id: 'C-001', patient: 'Virginia Rhodes', status: 'Pending Approval', created: '2025-08-19' },
    { id: 'C-002', patient: 'Maria Chen', status: 'Analyzing', created: '2025-08-18' },
    { id: 'C-003', patient: 'Ravi Kumar', status: 'Complete', created: '2025-08-17' },
    { id: 'C-004', patient: 'Sarah Johnson', status: 'Complete', created: '2025-08-16' },
    { id: 'C-005', patient: 'David Lee', status: 'Analyzing', created: '2025-08-15' },
    { id: 'C-006', patient: 'Emily White', status: 'Pending Approval', created: '2025-08-14' },
];

export default function App() {
    const [activePage, setActivePage] = useState('Home');
    const [selectedCase, setSelectedCase] = useState(null);

    const renderContent = () => {
        switch (activePage) {
            case 'Home':
                return <HomePage setActivePage={setActivePage} />;
            case 'Dashboard':
                return <DashboardPage setActivePage={setActivePage} />;
            case 'All Cases':
                return <AllCasesPage setActivePage={setActivePage} setSelectedCase={setSelectedCase} cases={allCasesData} />;
            case 'New Case':
                return <NewCasePage />;
            case 'About':
                return <AboutPage />;
            case 'Contact':
                return <ContactPage />;
            case 'Case Detail':
                return <CaseDetailPage caseData={selectedCase} />;
            default:
                return <HomePage setActivePage={setActivePage} />;
        }
    };

    return (
        <>
            <BubbleBackground />
            <div className="min-h-screen text-gray-900 p-4 lg:p-6 flex flex-col gap-6">
                <style>{`
                    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
                    body {
                        font-family: 'Inter', sans-serif;
                        background-color: #f0f2f5;
                    }
                    #bubble-container {
                        overflow: hidden;
                    }
                    @keyframes floatUp {
                        0% { transform: translateY(0) translateX(0) rotate(0deg); opacity: 0.7; }
                        50% { transform: translateY(-60vh) translateX(calc(var(--x-drift) * 1px)) rotate(180deg); }
                        100% { transform: translateY(-120vh) translateX(calc(var(--x-drift) * 2px)) rotate(360deg); opacity: 0; }
                    }
                    .animate-floatUp {
                        animation: floatUp 30s infinite ease-in-out;
                        transform-origin: center center;
                    }
                `}</style>
                <Header activePage={activePage} setActivePage={setActivePage} />
                <main className="flex-1 w-full max-w-screen-2xl mx-auto overflow-y-auto">
                    {renderContent()}
                </main>
                <Footer />
            </div>
        </>
    );
}