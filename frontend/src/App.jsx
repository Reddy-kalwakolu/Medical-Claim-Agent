import React, { useState, useEffect, useRef } from 'react';
import { Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ComposedChart, PieChart, Pie, Cell, Sector } from 'recharts';

//-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=
// INLINE SVG ICONS (Replaces lucide-react dependency)
//-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=

const Icon = ({ className, children }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>{children}</svg>;

const Home = ({ className }) => <Icon className={className}><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></Icon>;
const Info = ({ className }) => <Icon className={className}><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></Icon>;
const Mail = ({ className }) => <Icon className={className}><rect width="20" height="16" x="2" y="4" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></Icon>;
const Linkedin = ({ className }) => <Icon className={className}><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect width="4" height="12" x="2" y="9"></rect><circle cx="4" cy="4" r="2"></circle></Icon>;
const LayoutDashboard = ({ className }) => <Icon className={className}><rect width="7" height="9" x="3" y="3" rx="1"></rect><rect width="7" height="5" x="14" y="3" rx="1"></rect><rect width="7" height="9" x="14" y="12" rx="1"></rect><rect width="7" height="5" x="3" y="16" rx="1"></rect></Icon>;
const FileText = ({ className }) => <Icon className={className}><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><line x1="10" y1="9" x2="8" y2="9"></line></Icon>;
const PlusSquare = ({ className }) => <Icon className={className}><rect width="18" height="18" x="3" y="3" rx="2"></rect><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></Icon>;
const ChevronRight = ({ className }) => <Icon className={className}><path d="m9 18 6-6-6-6"></path></Icon>;
const Search = ({ className }) => <Icon className={className}><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></Icon>;
const Filter = ({ className }) => <Icon className={className}><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></Icon>;
const UploadCloud = ({ className }) => <Icon className={className}><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"></path><path d="M12 12v9"></path><path d="m16 16-4-4-4 4"></path></Icon>;
const File = ({ className }) => <Icon className={className}><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline></Icon>;
const Copy = ({ className }) => <Icon className={className}><rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path></Icon>;
const Loader2 = ({ className }) => <Icon className={className}><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></Icon>;
const Calendar = ({ className }) => <Icon className={className}><rect width="18" height="18" x="3" y="4" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></Icon>;

//-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=
// STYLING & MOCK DATA
//-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=

// Consistent glassmorphism style for main containers
const glassCardStyle = "bg-white/30 backdrop-blur-xl border border-white/40 shadow-lg rounded-3xl";

// --- NEW MOCK DATA FOR REDESIGNED DASHBOARD ---
const kpiData = [
    { title: 'Total Cases Analyzed', value: '132', change: '+12% from last month', changeColor: 'text-green-600' },
    { title: 'Appeal Success Rate', value: '78%', change: '+3.1% from last month', changeColor: 'text-green-600' },
    { title: 'Avg. Analysis Time', value: '4m 28s', change: '-12s from last month', changeColor: 'text-green-600' },
    { title: 'Cases Pending Approval', value: '3', change: '', changeColor: 'text-gray-500' },
];

const newCaseVolumeData = [
  { name: 'Aug 2', cases: 4, successRate: 75 },
  { name: 'Aug 4', cases: 8, successRate: 80 },
  { name: 'Aug 6', cases: 5, successRate: 60 },
  { name: 'Aug 8', cases: 12, successRate: 91 },
  { name: 'Aug 10', cases: 9, successRate: 78 },
  { name: 'Aug 12', cases: 15, successRate: 85 },
];

const newCaseStatusData = [
  { name: 'Analyzing', value: 2 },
  { name: 'Pending Approval', value: 1 },
  { name: 'Complete', value: 3 },
];

const approvalCasesData = [
    { name: 'Johnathan P. Smith', caseId: '#012A', description: 'Aortic Valve Replacement' },
    { name: 'Maria Garcia', caseId: '#012B', description: 'Spinal Fusion Surgery' },
    { name: 'David Chen', caseId: '#012C', description: 'Chemotherapy Cycle 3' },
];

const newRecentActivityData = [
    { activity: 'Appeal letter for Case #006 was approved.', time: '2m ago' },
    { activity: 'New case created for patient Sarah Jenkins.', time: '58m ago' },
    { activity: 'Analysis for Case #008 failed to find a strong argument.', time: '3h ago' },
    { activity: 'Case #007 successfully closed.', time: '1d ago' },
    { activity: 'Documents uploaded for patient Michael R.', time: '1d ago' },
];
// --- END NEW MOCK DATA ---

const allCasesData = [
    { id: 'C-001', patient: 'Virginia Rhodes', billed: 639787.37, recovered: 16001.57, status: 'Analyzing', insurer: 'United Healthcare', created: '2023-07-19' },
    { id: 'C-002', patient: 'Maria Chen', billed: 3400.00, recovered: 0.00, status: 'Pending Approval', insurer: 'Aetna', created: '2023-07-18' },
    { id: 'C-003', patient: 'Ravi Kumar', billed: 5725.00, recovered: 2000.00, status: 'Complete', insurer: 'Cigna', created: '2023-07-17' },
    { id: 'C-004', patient: 'Sarah Johnson', billed: 2200.00, recovered: 2200.00, status: 'Complete', insurer: 'Blue Cross Blue Shield', created: '2023-07-16' },
    { id: 'C-005', patient: 'David Lee', billed: 15000.00, recovered: 12500.00, status: 'Analyzing', insurer: 'Humana', created: '2023-07-15' },
    { id: 'C-006', patient: 'Emily White', billed: 8900.00, recovered: 0.00, status: 'Pending Approval', insurer: 'Kaiser Permanente', created: '2023-07-14' },
];

const mockDocuments = [
    { name: 'Initial Claim Denial.pdf', content: 'This document outlines the initial denial of the claim by the insurer, citing policy termination before the service date. The patient, Virginia Rhodes, was treated on 12/19/2022. The policy was reportedly terminated on 12/15/2022. However, records indicate a grace period was in effect.' },
    { name: 'Patient Policy Agreement.pdf', content: 'The patient policy agreement with United Healthcare, effective 01/01/2022. Section 4.B details a 30-day grace period for premium payments, during which coverage remains active. The last payment was made on 11/20/2022, placing the service date within this grace period.' },
    { name: 'Medical Records Summary.pdf', content: 'A summary of medical services provided to Virginia Rhodes. CPT Codes listed: 99204, 82947, 99406. Diagnosis confirms the medical necessity of all procedures performed. No disputes regarding the services rendered are noted.' },
];

//-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=
// REUSABLE UI COMPONENTS
//-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=

/**
 * A styled status badge that changes color based on the status text.
 * @param {{status: 'Analyzing' | 'Pending Approval' | 'Complete'}} props
 */
const StatusBadge = ({ status }) => {
    const baseStyle = "inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold";
    const statusStyles = {
        'Analyzing': 'bg-yellow-100 text-yellow-800',
        'Pending Approval': 'bg-blue-100 text-blue-800',
        'Complete': 'bg-green-100 text-green-800',
    };
    return <span className={`${baseStyle} ${statusStyles[status] || 'bg-gray-100 text-gray-800'}`}>{status}</span>;
};

/**
 * A component for the animated bubble background.
 */



const BubbleBackground = () => {
    useEffect(() => {
        const bubbleContainer = document.getElementById('bubble-container');
        if (!bubbleContainer) return;

        // Clear existing bubbles on re-render to avoid duplication
        while (bubbleContainer.firstChild) {
            bubbleContainer.removeChild(bubbleContainer.firstChild);
        }

        const numberOfBubbles = 25;
        const gradients = [
            'radial-gradient(circle at 30% 30%, #a7f3d0, #6ee7b7 90%)',
            'radial-gradient(circle at 70% 70%, #bfdbfe, #93c5fd 90%)',
            'radial-gradient(circle at 60% 30%, #ddd6fe, #c4b5fd 90%)',
            'radial-gradient(circle at 30% 70%, #fef3c7, #fde68a 90%)'
        ];

        for (let i = 0; i < numberOfBubbles; i++) {
            const bubble = document.createElement('div');
            bubble.className = 'bubble fixed bottom-[-200px] rounded-full animate-floatUp';
            
            const size = Math.random() * 120 + 30;
            const left = Math.random() * 100;
            const animationDuration = Math.random() * 20 + 15;
            const animationDelay = Math.random() * 20;
            const xDrift = (Math.random() - 0.5) * 100;
            const gradient = gradients[Math.floor(Math.random() * gradients.length)];

            bubble.style.width = `${size}px`;
            bubble.style.height = `${size}px`;
            bubble.style.left = `${left}%`;
            bubble.style.animationDuration = `${animationDuration}s`;
            bubble.style.animationDelay = `${animationDelay}s`;
            bubble.style.setProperty('--x-drift', xDrift);
            bubble.style.backgroundImage = gradient;

            bubbleContainer.appendChild(bubble);
        }
    }, []);

    return <div id="bubble-container" className="fixed top-0 left-0 w-full h-full -z-10 pointer-events-none"></div>;
};


//-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=
// LAYOUT COMPONENTS
//-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=

/**
 * The main header component with logo and top navigation.
 * @param {{activePage: string, setActivePage: Function}} props
 */
const Header = ({ activePage, setActivePage }) => {
    const navItems = [
        { name: 'Home', icon: Home },
        { name: 'Dashboard', icon: LayoutDashboard },
        { name: 'All Cases', icon: FileText },
        { name: 'New Case', icon: PlusSquare },
        { name: 'About', icon: Info },
        { name: 'Contact', icon: Mail },
    ];

    return (
        <header className={`${glassCardStyle} p-4 flex items-center justify-between sticky top-0 z-10`}>
            {/* Left side: Logo */}
            <div className="flex-1 flex justify-start">
                <div className="flex items-center gap-3">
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
                </div>
            </div>

            {/* Center: Navigation Links */}
            <nav className="flex justify-center">
                <ul className="flex items-center gap-1 sm:gap-2">
                    {navItems.map(item => (
                        <li key={item.name}>
                            <a
                                href="#"
                                onClick={(e) => { e.preventDefault(); setActivePage(item.name); }}
                                className={`flex items-center gap-2 py-2 px-3 sm:px-4 rounded-lg transition-all duration-200 text-sm font-semibold ${
                                    activePage === item.name
                                        ? 'bg-blue-600 text-white shadow-md'
                                        : 'text-gray-600 hover:bg-white/50 hover:text-gray-900'
                                }`}
                            >
                                <item.icon className="w-5 h-5 sm:w-4 sm:h-4" />
                                <span className="hidden md:inline">{item.name}</span>
                            </a>
                        </li>
                    ))}
                </ul>
            </nav>
            
            {/* Right side: Placeholder for balance */}
            <div className="flex-1 flex justify-end">
                {/* This div is for spacing to center the nav. It ensures the left and right sides of the nav are balanced. */}
            </div>
        </header>
    );
};

/**
 * The main footer component.
 */
const Footer = () => (
    <footer className="text-center py-4 mt-auto">
        <p className="text-sm text-gray-500">© 2025 ERISA Agent Pro. All Rights Reserved.</p>
    </footer>
);


//-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=
// PAGE COMPONENTS
//-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=

/**
 * The Home landing page.
 * @param {{setActivePage: Function}} props
 */
const HomePage = ({ setActivePage }) => (
    <div className="flex items-center justify-center h-full text-center p-4">
        <div>
            <h1 className="text-5xl md:text-6xl font-extrabold text-gray-800 tracking-tight">
                Revolutionize Your ERISA Appeals.
            </h1>
            <p className="mt-4 max-w-3xl mx-auto text-lg md:text-xl text-gray-600">
                Leverage advanced AI to analyze complex case files, identify critical contradictions, and draft expert-level appeal letters in minutes.
            </p>
            <button
                onClick={() => setActivePage('Dashboard')}
                className="mt-8 bg-blue-600 text-white font-bold py-4 px-8 rounded-lg shadow-lg hover:bg-blue-700 transition text-lg"
            >
                Go to Dashboard
            </button>
        </div>
    </div>
);

/**
 * The About page.
 */
const AboutPage = () => (
    <div className={`${glassCardStyle} p-6 sm:p-8 max-w-4xl mx-auto`}>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-6 text-center">About ERISA Agent Pro</h1>
        <div className="space-y-4 text-gray-700">
            <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed non risus. Suspendisse lectus tortor, dignissim sit amet, adipiscing nec, ultricies sed, dolor. Cras elementum ultrices diam. Maecenas ligula massa, varius a, semper congue, euismod non, mi. Proin porttitor, orci nec nonummy molestie, enim est eleifend mi, non fermentum diam nisl sit amet erat.</p>
            <p>Duis semper. Duis arcu massa, scelerisque vitae, consequat in, pretium a, enim. Pellentesque congue. Ut in risus volutpat libero pharetra tempor. Cras vestibulum bibendum augue. Praesent egestas leo in pede. Praesent blandit odio eu enim. Pellentesque sed dui ut augue blandit sodales. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia Curae; Aliquam nibh.</p>
             <p>Curabitur sodales ligula in libero. Sed dignissim lacinia nunc. Curabitur tortor. Pellentesque nibh. Aenean quam. In scelerisque sem at dolor. Maecenas mattis. Sed convallis tristique sem. Proin ut ligula vel nunc egestas porttitor. Morbi lectus risus, iaculis vel, suscipit quis, luctus non, massa. Fusce ac turpis quis ligula lacinia aliquet.</p>
        </div>
    </div>
);

/**
 * The Contact page.
 */
const ContactPage = () => (
    <div className={`${glassCardStyle} p-8 max-w-2xl mx-auto text-center`}>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-4">Get In Touch</h1>
        <p className="text-lg text-gray-600 mb-8">
            We'd love to hear from you. Please reach out via email or connect with us on LinkedIn.
        </p>
        <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <a href="mailto:chandraprakashreddykalwakolu@gmail.com" className="flex items-center justify-center gap-3 bg-blue-600 text-white font-bold py-3 px-6 rounded-lg shadow-lg hover:bg-blue-700 transition">
                <Mail className="w-5 h-5" />
                Send an Email
            </a>
            <a href="https://www.linkedin.com/in/chandra-prakash-reddy-kalwakolu-60a119229/" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-3 bg-gray-700 text-white font-bold py-3 px-6 rounded-lg shadow-lg hover:bg-gray-800 transition">
                <Linkedin className="w-5 h-5" />
                Connect on LinkedIn
            </a>
        </div>
    </div>
);


/**
 * The main dashboard page with charts and stats.
 * @param {{setActivePage: Function}} props
 */
const DashboardPage = ({ setActivePage }) => {
    const COLORS = ['#3b82f6', '#f59e0b', '#10b981']; // Blue, Amber, Green

    return (
        <div className="space-y-8">
            {/* Dashboard Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
                    <div className="flex items-center gap-2 text-gray-500 mt-1">
                        <Calendar className="w-5 h-5" />
                        <span>Aug 23, 2025</span>
                    </div>
                </div>
                <button 
                    onClick={() => setActivePage('New Case')}
                    className="bg-blue-600 text-white font-bold py-3 px-6 rounded-lg shadow-lg hover:bg-blue-700 transition flex items-center gap-2 w-full sm:w-auto"
                >
                    <PlusSquare className="w-5 h-5" />
                    Create New Case
                </button>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {kpiData.map(item => (
                    <div key={item.title} className={`${glassCardStyle} p-5`}>
                        <h3 className="text-md font-semibold text-gray-600">{item.title}</h3>
                        <p className="text-3xl font-bold text-gray-800 mt-2">{item.value}</p>
                        {item.change && <p className={`text-sm mt-1 ${item.changeColor}`}>{item.change}</p>}
                    </div>
                ))}
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Main Chart & Status */}
                <div className="lg:col-span-2 space-y-8">
                    <div className={`${glassCardStyle} p-6`}>
                        <h3 className="text-xl font-bold text-gray-800 mb-4">Case Volume & Success Rate Over Time</h3>
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <ComposedChart data={newCaseVolumeData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.4)" />
                                    <XAxis dataKey="name" stroke="#4b5563" />
                                    <YAxis yAxisId="left" label={{ value: 'Cases', angle: -90, position: 'insideLeft' }} stroke="#4b5563" />
                                    <YAxis yAxisId="right" orientation="right" domain={[0, 100]} label={{ value: 'Success Rate (%)', angle: 90, position: 'insideRight' }} stroke="#16a34a" />
                                    <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', border: '1px solid rgba(255, 255, 255, 0.4)', borderRadius: '1rem' }} />
                                    <Legend />
                                    <Bar yAxisId="left" dataKey="cases" name="Cases Analyzed" fill="#3b82f6" barSize={20} />
                                    <Line yAxisId="right" type="monotone" dataKey="successRate" name="Success Rate" stroke="#16a34a" strokeWidth={2} />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    <div className={`${glassCardStyle} p-6`}>
                        <h3 className="text-xl font-bold text-gray-800 mb-4">Cases by Current Status</h3>
                        <div className="h-48 flex items-center justify-center">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={newCaseStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={60} label>
                                        {newCaseStatusData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Right Column: Approvals & Activity */}
                <div className="space-y-8">
                    <div className={`${glassCardStyle} p-6`}>
                        <h3 className="text-xl font-bold text-gray-800 mb-4">Cases Awaiting Your Approval</h3>
                        <div className="space-y-4">
                            {approvalCasesData.map(item => (
                                <div key={item.caseId} className="bg-white/40 p-4 rounded-lg flex items-center justify-between">
                                    <div>
                                        <p className="font-bold text-gray-800">{item.name} - {item.caseId}</p>
                                        <p className="text-sm text-gray-600">{item.description}</p>
                                    </div>
                                    <button className="bg-blue-100 text-blue-700 font-semibold py-1 px-4 rounded-md hover:bg-blue-200 transition">Review</button>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className={`${glassCardStyle} p-6`}>
                        <h3 className="text-xl font-bold text-gray-800 mb-4">Recent Activity</h3>
                        <ul className="space-y-4">
                            {newRecentActivityData.map((item, index) => (
                                <li key={index} className="border-l-2 border-blue-400 pl-4">
                                    <p className="text-gray-800">{item.activity}</p>
                                    <p className="text-sm text-gray-500">{item.time}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

/**
 * Page for displaying a table of all cases.
 * @param {{setActivePage: Function, setSelectedCase: Function}} props
 */
const AllCasesPage = ({ setActivePage, setSelectedCase }) => {
    const handleViewCase = (caseData) => {
        setSelectedCase(caseData);
        setActivePage('Case Detail');
    };

    return (
        <div className={`${glassCardStyle} p-6 sm:p-8`}>
            <div className="flex flex-col sm:flex-row justify-between items-center mb-6">
                <div className="relative w-full sm:w-auto mb-4 sm:mb-0">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                        <Search className="w-5 h-5 text-gray-500" />
                    </span>
                    <input type="text" placeholder="Search cases..." className="w-full sm:w-64 bg-white/50 border border-white/50 rounded-lg py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-400 transition placeholder-gray-500 text-gray-800"/>
                </div>
                <button className="flex items-center gap-2 bg-white/50 border border-white/50 rounded-lg py-2 px-4 hover:bg-white/70 transition text-gray-700">
                    <Filter className="w-5 h-5" />
                    <span>Filter</span>
                </button>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left whitespace-nowrap">
                    <thead className="text-sm text-gray-600 uppercase border-b-2 border-white/50">
                        <tr>
                            <th className="p-4">Case ID</th>
                            <th className="p-4">Patient</th>
                            <th className="p-4">Billed</th>
                            <th className="p-4">Recovered</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Insurer</th>
                            <th className="p-4">Created Date</th>
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/30 text-gray-800">
                        {allCasesData.map(caseItem => (
                            <tr key={caseItem.id} className="hover:bg-white/20 transition-colors duration-200">
                                <td className="p-4 font-medium text-blue-700">{caseItem.id}</td>
                                <td className="p-4">{caseItem.patient}</td>
                                <td className="p-4">${caseItem.billed.toLocaleString()}</td>
                                <td className="p-4 text-green-700 font-medium">${caseItem.recovered.toLocaleString()}</td>
                                <td className="p-4"><StatusBadge status={caseItem.status} /></td>
                                <td className="p-4">{caseItem.insurer}</td>
                                <td className="p-4">{caseItem.created}</td>
                                <td className="p-4">
                                    <button onClick={() => handleViewCase(caseItem)} className="flex items-center gap-1 text-gray-700 hover:text-blue-600 font-semibold">
                                        <ChevronRight className="w-5 h-5" />
                                        Workspace
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

/**
 * Page for creating a new case by uploading files.
 */
const NewCasePage = () => {
    const FileUploadZone = ({ title }) => (
        <div className={`${glassCardStyle} p-8 text-center border-2 border-dashed border-white/60 hover:border-white/90 hover:bg-white/40 transition-all duration-300 cursor-pointer`}>
            <UploadCloud className="w-16 h-16 mx-auto text-blue-600" />
            <h3 className="mt-4 text-xl font-bold text-gray-800">{title}</h3>
            <p className="mt-2 text-gray-600">Drag & drop files here or click to browse</p>
        </div>
    );

    return (
        <div className="flex flex-col items-center justify-center h-full p-8">
            <div className="text-center mb-12">
                <h2 className="text-4xl font-extrabold text-gray-800">Create a New Case</h2>
                <p className="text-lg text-gray-600 mt-2">Upload the necessary documents to begin the analysis.</p>
            </div>
            <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-8">
                <FileUploadZone title="Denial Letter" />
                <FileUploadZone title="Medical Records" />
                <FileUploadZone title="Policy Documents" />
            </div>
             <div className="w-full max-w-5xl text-center mt-8">
                <button className="bg-blue-600 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:bg-blue-700 transition">
                    Submit Case for Analysis
                </button>
            </div>
        </div>
    );
};

/**
 * The detailed case workspace page with AI workflow simulation.
 * @param {{caseData: object}} props
 */
const CaseDetailPage = ({ caseData }) => {
    const [workflowState, setWorkflowState] = useState('initial'); // 'initial', 'analyzing', 'approval', 'complete'
    const [selectedDoc, setSelectedDoc] = useState(mockDocuments[0]);
    const finalLetterRef = useRef(null);

    const handleBeginAnalysis = () => {
        setWorkflowState('analyzing');
        setTimeout(() => {
            setWorkflowState('approval');
        }, 3000); // Simulate 3-second analysis time
    };
    
    const handleApproval = () => {
        setWorkflowState('complete');
    };

    const handleCopyToClipboard = () => {
        if (finalLetterRef.current) {
            finalLetterRef.current.select();
            document.execCommand('copy');
            // You would typically show a toast notification here
        }
    };

    const ActionPanel = () => {
        switch (workflowState) {
            case 'analyzing':
                return (
                    <div className="text-center p-8 flex flex-col items-center justify-center h-full">
                        <Loader2 className="w-16 h-16 text-blue-600 animate-spin" />
                        <p className="mt-4 text-xl font-bold text-gray-700">Analyzing...</p>
                        <p className="text-gray-600">The AI is reviewing documents for compliance issues and recovery opportunities.</p>
                    </div>
                );
            case 'approval':
                return (
                    <div className="p-4 space-y-4">
                        <h3 className="text-lg font-bold text-gray-800">Analysis Complete</h3>
                        <div className={`${glassCardStyle} p-4`}>
                            <h4 className="font-bold text-blue-700">Key Finding:</h4>
                            <p className="text-sm text-gray-800 mt-1">Policy grace period violation identified. Service date (12/19/2022) falls within the 30-day grace period, making the denial invalid.</p>
                        </div>
                         <div className={`${glassCardStyle} p-4`}>
                            <h4 className="font-bold text-green-700">Recommendation:</h4>
                            <p className="text-sm text-gray-800 mt-1">Draft an appeal letter citing Section 4.B of the patient policy agreement.</p>
                        </div>
                        <div className="flex gap-4 mt-4">
                            <button onClick={handleApproval} className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-700 transition">Approve & Draft Letter</button>
                            <button className="w-full bg-red-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-red-600 transition">Reject</button>
                        </div>
                    </div>
                );
            case 'complete': {
                const finalLetter = `[Date]\n\nAppeals Department\nUnited Healthcare\n\nRE: Claim ID ${caseData.id}, Patient: ${caseData.patient}\n\nDear Sir or Madam,\n\nThis letter is a formal appeal of the denial for the above-referenced claim. The denial, based on policy termination, is incorrect.\n\nAs per the patient's policy agreement, Section 4.B, a 30-day grace period is granted for premium payments. The service date of 12/19/2022 falls within this period, and therefore, the policy was active.\n\nPlease reprocess this claim for payment. Supporting documents are attached.\n\nSincerely,\nERISA Agent Pro`;
                return (
                    <div className="p-4 space-y-4">
                          <h3 className="text-lg font-bold text-gray-800">Final Appeal Letter</h3>
                          <div className={`${glassCardStyle} p-4`}>
                            <textarea
                                ref={finalLetterRef}
                                readOnly
                                className="w-full h-64 bg-transparent border-0 text-sm text-gray-800 font-mono focus:ring-0 resize-none"
                                value={finalLetter}
                            />
                          </div>
                          <button onClick={handleCopyToClipboard} className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition">
                               <Copy className="w-5 h-5" />
                               Copy to Clipboard
                          </button>
                    </div>
                );
            }
            default: // 'initial'
                return (
                    <div className="p-4">
                        <h3 className="text-lg font-bold text-gray-800">Case Status</h3>
                        <div className="my-4"><StatusBadge status={caseData.status} /></div>
                        <p className="text-sm text-gray-600 mb-6">Ready to begin AI-powered analysis of case documents.</p>
                        <button onClick={handleBeginAnalysis} className="w-full bg-white/50 border border-white/50 rounded-lg py-3 px-4 hover:bg-white/70 transition text-gray-800 font-bold">
                            Begin Analysis
                        </button>
                    </div>
                );
        }
    };

    return (
        <div className={`${glassCardStyle} p-6 h-full`}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
                {/* Left Column: Documents */}
                <div className="lg:col-span-3 h-full flex flex-col">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Case Documents</h3>
                    <ul className="space-y-2 overflow-y-auto">
                        {mockDocuments.map(doc => (
                            <li key={doc.name}>
                                <a
                                    href="#"
                                    onClick={(e) => { e.preventDefault(); setSelectedDoc(doc); }}
                                    className={`flex items-center gap-3 p-3 rounded-lg transition-all duration-200 ${
                                        selectedDoc.name === doc.name ? 'bg-blue-100 text-blue-800' : 'hover:bg-white/30'
                                    }`}
                                >
                                    <File className="w-5 h-5 flex-shrink-0" />
                                    <span className="text-sm font-medium truncate">{doc.name}</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Center Column: Document Viewer */}
                <div className="lg:col-span-5 h-full flex flex-col">
                    <h3 className="text-lg font-bold text-gray-800 mb-4 truncate">{selectedDoc.name}</h3>
                    <div className={`${glassCardStyle} p-4 flex-grow`}>
                        <textarea
                            readOnly
                            value={selectedDoc.content}
                            className="w-full h-full bg-transparent border-0 text-gray-800 focus:ring-0 resize-none"
                        />
                    </div>
                </div>

                {/* Right Column: Action Panel */}
                <div className="lg:col-span-4 h-full flex flex-col">
                       <div className={`${glassCardStyle} flex-grow`}>
                           <ActionPanel />
                       </div>
                </div>
            </div>
        </div>
    );
};


//-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=
// MAIN APP COMPONENT
//-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=

export default function App() {
    // State to manage which page is currently displayed
    const [activePage, setActivePage] = useState('Home');
    // State to hold the data of the case selected for detail view
    const [selectedCase, setSelectedCase] = useState(allCasesData[0]);

    // Function to render the correct page based on the activePage state
    const renderContent = () => {
        switch (activePage) {
            case 'Home':
                return <HomePage setActivePage={setActivePage} />;
            case 'Dashboard':
                return <DashboardPage setActivePage={setActivePage} />;
            case 'All Cases':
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
                <style>{`
                    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
                    body {
                        font-family: 'Inter', sans-serif;
                        background-color: #f0f2f5;
                        /* Removed overflow: hidden to allow page scroll */
                    }
                    /* Ensure bubbles don't cause overflow */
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

                {/* Top Navigation Bar */}
                <Header activePage={activePage} setActivePage={setActivePage} />

                {/* Main Content Area */}
                <main className="flex-1 w-full max-w-screen-2xl mx-auto">
                    {renderContent()}
                </main>
                
                {/* Footer */}
                <Footer />
            </div>
        </>
    );
}
