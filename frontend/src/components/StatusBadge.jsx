import React from 'react';

const StatusBadge = ({ status }) => {
    const baseStyle = "inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold";
    
    const statusStyles = {
        'Uploaded': 'bg-gray-100 text-gray-800',
        'Parsing': 'bg-cyan-100 text-cyan-800 animate-pulse',
        'Analyzing': 'bg-yellow-100 text-yellow-800 animate-pulse',
        'Pending Approval': 'bg-blue-100 text-blue-800',
        'Revising': 'bg-purple-100 text-purple-800 animate-pulse',
        'Finalizing': 'bg-indigo-100 text-indigo-800 animate-pulse',
        'Complete': 'bg-green-100 text-green-800',
        'Failed': 'bg-red-100 text-red-800',
        'Rejected': 'bg-pink-100 text-pink-800',
    };
    return <span className={`${baseStyle} ${statusStyles[status] || 'bg-gray-100 text-gray-800'}`}>{status}</span>;
};

export default StatusBadge;