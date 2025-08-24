import React from 'react';

// Inline Icons
const Icon = ({ className, children }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>{children}</svg>;
const Home = ({ className }) => <Icon className={className}><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></Icon>;
const Info = ({ className }) => <Icon className={className}><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></Icon>;
const Mail = ({ className }) => <Icon className={className}><rect width="20" height="16" x="2" y="4" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></Icon>;
const LayoutDashboard = ({ className }) => <Icon className={className}><rect width="7" height="9" x="3" y="3" rx="1"></rect><rect width="7" height="5" x="14" y="3" rx="1"></rect><rect width="7" height="9" x="14" y="12" rx="1"></rect><rect width="7" height="5" x="3" y="16" rx="1"></rect></Icon>;
const FileText = ({ className }) => <Icon className={className}><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><line x1="10" y1="9" x2="8" y2="9"></line></Icon>;
const PlusSquare = ({ className }) => <Icon className={className}><rect width="18" height="18" x="3" y="3" rx="2"></rect><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></Icon>;

const glassCardStyle = "bg-white/30 backdrop-blur-xl border border-white/40 shadow-lg rounded-3xl";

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
        <header className={`${glassCardStyle} p-4 flex items-center justify-between sticky top-6 z-10 max-w-screen-2xl mx-auto w-full`}>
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
            <div className="flex-1 flex justify-end"></div>
        </header>
    );
};

export default Header;