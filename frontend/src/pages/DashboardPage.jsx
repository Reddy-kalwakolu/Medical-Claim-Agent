import React from 'react';
import { Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ComposedChart, PieChart, Pie, Cell } from 'recharts';

// Inline Icons
const Icon = ({ className, children }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>{children}</svg>;
const PlusSquare = ({ className }) => <Icon className={className}><rect width="18" height="18" x="3" y="3" rx="2"></rect><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></Icon>;
const Calendar = ({ className }) => <Icon className={className}><rect width="18" height="18" x="3" y="4" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></Icon>;

const glassCardStyle = "bg-white/30 backdrop-blur-xl border border-white/40 shadow-lg rounded-3xl";

// Mock Data
const kpiData = [
    { title: 'Total Cases Analyzed', value: '132', change: '+12% from last month', changeColor: 'text-green-600' },
    { title: 'Appeal Success Rate', value: '78%', change: '+3.1% from last month', changeColor: 'text-green-600' },
    { title: 'Avg. Analysis Time', value: '4m 28s', change: '-12s from last month', changeColor: 'text-green-600' },
    { title: 'Cases Pending Approval', value: '3', change: '', changeColor: 'text-gray-500' },
];
const newCaseVolumeData = [
    { name: 'Aug 2', cases: 4, successRate: 75 }, { name: 'Aug 4', cases: 8, successRate: 80 }, { name: 'Aug 6', cases: 5, successRate: 60 },
    { name: 'Aug 8', cases: 12, successRate: 91 }, { name: 'Aug 10', cases: 9, successRate: 78 }, { name: 'Aug 12', cases: 15, successRate: 85 },
];
const newCaseStatusData = [ { name: 'Analyzing', value: 2 }, { name: 'Pending Approval', value: 1 }, { name: 'Complete', value: 3 }, ];
const approvalCasesData = [
    { name: 'Johnathan P. Smith', caseId: '#012A', description: 'Aortic Valve Replacement' },
    { name: 'Maria Garcia', caseId: '#012B', description: 'Spinal Fusion Surgery' },
    { name: 'David Chen', caseId: '#012C', description: 'Chemotherapy Cycle 3' },
];
const newRecentActivityData = [
    { activity: 'Appeal letter for Case #006 was approved.', time: '2m ago' }, { activity: 'New case created for patient Sarah Jenkins.', time: '58m ago' },
    { activity: 'Analysis for Case #008 failed to find a strong argument.', time: '3h ago' }, { activity: 'Case #007 successfully closed.', time: '1d ago' },
    { activity: 'Documents uploaded for patient Michael R.', time: '1d ago' },
];

const DashboardPage = ({ setActivePage }) => {
    const COLORS = ['#F59E0B', '#3B82F6', '#10B981']; // Amber, Blue, Green

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
                    <div className="flex items-center gap-2 text-gray-500 mt-1">
                        <Calendar className="w-5 h-5" />
                        <span>August 23, 2025</span>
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {kpiData.map(item => (
                    <div key={item.title} className={`${glassCardStyle} p-5`}>
                        <h3 className="text-md font-semibold text-gray-600">{item.title}</h3>
                        <p className="text-3xl font-bold text-gray-800 mt-2">{item.value}</p>
                        {item.change && <p className={`text-sm mt-1 ${item.changeColor}`}>{item.change}</p>}
                    </div>
                ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <div className={`${glassCardStyle} p-6`}>
                        <h3 className="text-xl font-bold text-gray-800 mb-4">Case Volume & Success Rate</h3>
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
                                    <Pie 
                                        data={newCaseStatusData} 
                                        dataKey="value" 
                                        nameKey="name" 
                                        cx="50%" 
                                        cy="50%" 
                                        outerRadius={60} 
                                        label
                                    >
                                        {newCaseStatusData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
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

export default DashboardPage;