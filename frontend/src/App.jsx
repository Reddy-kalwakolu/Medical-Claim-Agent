import React, { useState } from 'react';

// Import all the components and pages you will create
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
                // We will connect this to the API in the next step
                return <AllCasesPage setActivePage={setActivePage} setSelectedCase={setSelectedCase} />;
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
                {/* All global styles now live in index.css */}
                <Header activePage={activePage} setActivePage={setActivePage} />
                <main className="flex-1 w-full max-w-screen-2xl mx-auto overflow-y-auto">
                    {renderContent()}
                </main>
                <Footer />
            </div>
        </>
    );
}