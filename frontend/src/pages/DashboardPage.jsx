import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bar, PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, XAxis, YAxis, CartesianGrid, BarChart } from 'recharts';
import api from '../utils/api';
import { PlusSquare, Calendar, Loader2 } from '../components/Icons';
import StatusBadge from '../components/StatusBadge';

const glassCardStyle = "bg-white/30 backdrop-blur-xl border border-white/40 shadow-lg rounded-3xl";

// Helper to calculate "time ago"
const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    return Math.floor(seconds) + " seconds ago";
};

// Helper function to format seconds into "Xm Ys"
const formatDuration = (totalSeconds) => {
    if (totalSeconds === 0) return '0s';
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes > 0 ? `${minutes}m ` : ''}${seconds}s`;
};

const DashboardPage = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get('/api/cases/dashboard-stats/');
                setStats(response.data);
            } catch (err) {
                setError(err.message || 'Failed to load dashboard data.');
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) {
        return <div className={`${glassCardStyle} p-6 h-full flex items-center justify-center`}><Loader2 className="w-10 h-10 text-blue-600 animate-spin" /></div>;
    }

    if (error || !stats) {
        return <div className={`${glassCardStyle} p-6 h-full text-center text-red-600`}>{error || 'No data available.'}</div>;
    }
    
    const kpiData = [
        { title: 'Total Cases Analyzed', value: stats.kpi.total_analyzed },
        { title: 'Success Rate', value: `${stats.kpi.success_rate}%` },
        { title: 'Avg. Analysis Time', value: formatDuration(stats.kpi.avg_duration_seconds) },
        { title: 'Cases Pending Approval', value: stats.kpi.pending_approval },
    ];

    const getActivityText = (caseItem) => {
        const patient = caseItem.patient_name || `Case #${caseItem.id.substring(0,4)}`;
        switch (caseItem.status) {
            case 'Complete': return `Appeal letter for ${patient} was generated.`;
            case 'Pending Approval': return `Analysis for ${patient} is ready for review.`;
            case 'Failed': return `Analysis for ${patient} failed.`;
            default: return `Case for ${patient} was updated.`;
        }
    };

    const COLORS = ['#3B82F6', '#F59E0B', '#10B981', '#EF4444', '#6366F1', '#8B5CF6'];

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
                    <div className="flex items-center gap-2 text-gray-500 mt-1">
                        <Calendar className="w-5 h-5" />
                        <span>{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                    </div>
                </div>
                <Link to="/new-case" className="bg-blue-600 text-white font-bold py-3 px-6 rounded-lg shadow-lg hover:bg-blue-700 transition flex items-center gap-2 w-full sm:w-auto">
                    <PlusSquare className="w-5 h-5" />
                    Create New Case
                </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {kpiData.map(item => (
                    <div key={item.title} className={`${glassCardStyle} p-5`}>
                        <h3 className="text-md font-semibold text-gray-600">{item.title}</h3>
                        <p className="text-3xl font-bold text-gray-800 mt-2">{item.value}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <div className={`${glassCardStyle} p-6`}>
                        <h3 className="text-xl font-bold text-gray-800 mb-4">Case Volume (Last 7 Days)</h3>
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={stats.case_volume}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
                                    <XAxis dataKey="name" stroke="#4b5563" />
                                    <YAxis stroke="#4b5563" allowDecimals={false} />
                                    <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '1rem' }} />
                                    <Legend />
                                    <Bar dataKey="cases" name="Cases Created" fill="#3b82f6" barSize={30} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
                
                <div className="space-y-8">
                     <div className={`${glassCardStyle} p-6`}>
                        <h3 className="text-xl font-bold text-gray-800 mb-4">Awaiting Your Approval</h3>
                        <div className="space-y-4">
                            {stats.pending_approval_cases.length > 0 ? stats.pending_approval_cases.map(item => (
                                <div key={item.id} className="bg-white/40 p-4 rounded-lg flex items-center justify-between">
                                    <div>
                                        <p className="font-bold text-gray-800">{item.patient_name || 'N/A'}</p>
                                        <p className="text-sm text-gray-600">Claim: {item.claim_id || 'N/A'}</p>
                                    </div>
                                    <button onClick={() => navigate(`/cases/${item.id}`)} className="bg-blue-100 text-blue-700 font-semibold py-1 px-4 rounded-md hover:bg-blue-200 transition">
                                        Review
                                    </button>
                                </div>
                            )) : <p className="text-gray-500 text-sm">No cases are pending approval.</p>}
                        </div>
                    </div>
                    <div className={`${glassCardStyle} p-6`}>
                        <h3 className="text-xl font-bold text-gray-800 mb-4">Recent Activity</h3>
                        <ul className="space-y-4">
                            {stats.recent_activity.length > 0 ? stats.recent_activity.map(item => (
                                <li key={item.id} className="border-l-2 border-blue-400 pl-4">
                                    <p className="text-gray-800 text-sm">{getActivityText(item)}</p>
                                    <div className="flex items-center justify-between text-xs text-gray-500 mt-1">
                                        <span>{timeAgo(item.updated_at)}</span>
                                        <StatusBadge status={item.status} />
                                    </div>
                                </li>
                            )) : <p className="text-gray-500 text-sm">No recent activity.</p>}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;