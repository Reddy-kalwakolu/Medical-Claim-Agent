import React from 'react';

const StatusBadge = ({ status }) => {
    const baseStyle = "inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold";
    const statusStyles = {
        'Analyzing': 'bg-yellow-100 text-yellow-800',
        'Pending Approval': 'bg-blue-100 text-blue-800',
        'Complete': 'bg-green-100 text-green-800',
        'Uploaded': 'bg-gray-100 text-gray-800',
    };
    return <span className={`${baseStyle} ${statusStyles[status] || 'bg-gray-100 text-gray-800'}`}>{status}</span>;
};

export default StatusBadge;