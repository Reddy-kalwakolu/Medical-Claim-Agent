// in frontend/src/pages/AllCasesPage.jsx

import React, { useState, useEffect } from 'react';
import StatusBadge from '../components/StatusBadge';

// Inline Icons
// This is the corrected line with "0 0 24 24"
const Icon = ({ className, children }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>{children}</svg>;
// const Icon = ({ className, children }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>{children}</svg>;
const ChevronRight = ({ className }) => <Icon className={className}><path d="m9 18 6-6-6-6"></path></Icon>;
const Search = ({ className }) => <Icon className={className}><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></Icon>;
const Filter = ({ className }) => <Icon className={className}><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></Icon>;

const glassCardStyle = "bg-white/30 backdrop-blur-xl border border-white/40 shadow-lg rounded-3xl";

const AllCasesPage = ({ setActivePage, setSelectedCase }) => {
    const [cases, setCases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetch('http://127.0.0.1:8000/api/cases/')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok. Is the Django server running?');
                }
                return response.json();
            })
            .then(data => {
                // --- THE FIX: Safely access the results array ---
                // If data.results exists and is an array, use it. Otherwise, use an empty array.
                setCases(Array.isArray(data.results) ? data.results : Array.isArray(data) ? data : []);
                // setCases(Array.isArray(data.results) ? data.results : []);
                
                setLoading(false);
            })
            .catch(error => {
                console.error("Error fetching cases:", error);
                setError(error.message);
                setLoading(false);
            });
    }, []);

    const handleViewCase = (caseData) => {
        setSelectedCase(caseData);
        setActivePage('Case Detail');
    };

    if (loading) {
        return <div className={`${glassCardStyle} p-6 sm:p-8 text-center text-gray-700`}>Loading cases...</div>;
    }
    
    if (error) {
        return (
            <div className={`${glassCardStyle} p-6 sm:p-8 text-center text-red-600`}>
                <p className="font-bold">Error:</p>
                <p>{error}</p>
            </div>
        );
    }

    return (
        <div className={`${glassCardStyle} p-6 sm:p-8`}>
            {/* ... (rest of your JSX is the same) ... */}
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
                            <th className="p-4">Status</th>
                            <th className="p-4">Created Date</th>
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/30 text-gray-800">
                        {cases.map(caseItem => (
                            <tr key={caseItem.id} className="hover:bg-white/20 transition-colors duration-200">
                                <td className="p-4 font-mono text-xs text-blue-700">{caseItem.id}</td>
                                <td className="p-4">{caseItem.patient_name || 'N/A'}</td>
                                <td className="p-4"><StatusBadge status={caseItem.status} /></td>
                                <td className="p-4">{new Date(caseItem.created_at).toLocaleDateString()}</td>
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

export default AllCasesPage;