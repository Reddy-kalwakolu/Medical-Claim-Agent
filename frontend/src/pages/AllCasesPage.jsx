import React, { useEffect } from 'react'; // <-- This is the corrected line
import { useNavigate, useLocation } from 'react-router-dom';
import { useCases } from '../hooks/useCases';
import StatusBadge from '../components/StatusBadge';
import { ChevronRight, Search, Filter } from '../components/Icons';

const glassCardStyle = "bg-white/30 backdrop-blur-xl border border-white/40 shadow-lg rounded-3xl";

const AllCasesPage = () => {
    const { cases, isLoading, error, fetchCases } = useCases();
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        // This effect will now run every time the location changes (i.e., when you navigate to this page)
        fetchCases();
    }, [fetchCases, location]);

    const handleViewCase = (caseId) => {
        navigate(`/cases/${caseId}`);
    };

    if (isLoading) {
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
                                <td className="p-4 font-mono text-xs text-blue-700">{caseItem.id.split('-')[0]}...</td>
                                <td className="p-4">{caseItem.patient_name || 'N/A'}</td>
                                <td className="p-4"><StatusBadge status={caseItem.status} /></td>
                                <td className="p-4">{new Date(caseItem.created_at).toLocaleDateString()}</td>
                                <td className="p-4">
                                    <button onClick={() => handleViewCase(caseItem.id)} className="flex items-center gap-1 text-gray-700 hover:text-blue-600 font-semibold">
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