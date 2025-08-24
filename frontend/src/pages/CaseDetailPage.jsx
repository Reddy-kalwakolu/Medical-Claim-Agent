// in frontend/src/pages/CaseDetailPage.jsx

import React, { useState, useRef } from 'react';
import StatusBadge from '../components/StatusBadge';
// --- THE FIX: Import icons from your central Icons.jsx file ---
import { File, Copy, Loader2 } from '../components/Icons';



const glassCardStyle = "bg-white/30 backdrop-blur-xl border border-white/40 shadow-lg rounded-3xl";

const mockDocuments = [
    { name: 'denial_letter.txt', content: 'This document outlines the initial denial...' },
    { name: 'emr_note.txt', content: 'The patient policy agreement details...' },
    { name: 'spd_excerpt.txt', content: 'A summary of medical services provided...' },
];

const CaseDetailPage = ({ caseData }) => {
    // ... (The rest of the component logic remains the same)
    const [workflowState, setWorkflowState] = useState('initial');
    const [selectedDoc, setSelectedDoc] = useState(mockDocuments[0]);
    const finalLetterRef = useRef(null);

    const handleBeginAnalysis = () => {
        setWorkflowState('analyzing');
        setTimeout(() => setWorkflowState('approval'), 3000);
    };

    const handleApproval = () => setWorkflowState('complete');

    const handleCopyToClipboard = () => {
        if (finalLetterRef.current) {
            finalLetterRef.current.select();
            document.execCommand('copy');
        }
    };

    const ActionPanel = () => {
        switch (workflowState) {
            case 'analyzing':
                return (
                    <div className="text-center p-8 flex flex-col items-center justify-center h-full">
                        <Loader2 className="w-16 h-16 text-blue-600 animate-spin" />
                        <p className="mt-4 text-xl font-bold text-gray-700">Analyzing...</p>
                        <p className="text-gray-600">The AI is reviewing documents.</p>
                    </div>
                );
            case 'approval':
                return (
                    <div className="p-4 space-y-4">
                        <h3 className="text-lg font-bold text-gray-800">Analysis Complete</h3>
                        <div className={`${glassCardStyle} p-4`}>
                            <h4 className="font-bold text-blue-700">Appeal Strength:</h4>
                            <p className="text-sm text-gray-800 mt-1 font-semibold">Moderate</p>
                        </div>
                        <div className={`${glassCardStyle} p-4`}>
                            <h4 className="font-bold text-green-700">Core Argument:</h4>
                            <p className="text-sm text-gray-800 mt-1">Denial is technically correct, but a nuanced appeal can be made based on medical appropriateness.</p>
                        </div>
                        <div className="flex gap-4 mt-4">
                            <button onClick={handleApproval} className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-700 transition">Approve & Write Letter</button>
                            <button className="w-full bg-red-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-red-600 transition">Reject</button>
                        </div>
                    </div>
                );
            case 'complete': {
                const finalLetter = "[Date]\n\nAppeals Department\n[Insurer Name]\n\nRE: Claim ID "
                    + (caseData ? caseData.id : 'N/A') + ", Patient: " + (caseData ? caseData.patient : 'N/A')
                    + "\n\nDear Sir or Madam,\n\nThis letter is a formal appeal...\n\nSincerely,\nERISA Agent Pro";

                return (
                    <div className="p-4 space-y-4">
                        <h3 className="text-lg font-bold text-gray-800">Final Appeal Letter</h3>
                        <div className={`${glassCardStyle} p-4`}>
                            <textarea ref={finalLetterRef} readOnly className="w-full h-64 bg-transparent border-0 text-sm text-gray-800 font-mono focus:ring-0 resize-none" value={finalLetter} />
                        </div>
                        <button onClick={handleCopyToClipboard} className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition">
                            <Copy className="w-5 h-5" />
                            Copy to Clipboard
                        </button>
                    </div>
                );
            }
            default:
                return (
                    <div className="p-4">
                        <h3 className="text-lg font-bold text-gray-800">Case Status</h3>
                        <div className="my-4"><StatusBadge status={caseData ? caseData.status : 'Uploaded'} /></div>
                        <p className="text-sm text-gray-600 mb-6">Ready to begin AI-powered analysis of case documents.</p>
                        <button onClick={handleBeginAnalysis} className="w-full bg-white/50 border border-white/50 rounded-lg py-3 px-4 hover:bg-white/70 transition text-gray-800 font-bold">
                            Begin Analysis
                        </button>
                    </div>
                );
        }
    };

    if (!caseData) {
        return (
            <div className={`${glassCardStyle} p-6 h-full flex items-center justify-center`}>
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-800">No Case Selected</h2>
                    <p className="mt-2 text-gray-600">Please select a case from the "All Cases" page to view its details.</p>
                </div>
            </div>
        );
    }

    return (
        <div className={`${glassCardStyle} p-6 h-full`}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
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
                <div className="lg:col-span-5 h-full flex flex-col">
                    <h3 className="text-lg font-bold text-gray-800 mb-4 truncate">{selectedDoc.name}</h3>
                    <div className={`${glassCardStyle} p-4 flex-grow`}>
                        <textarea readOnly value={selectedDoc.content} className="w-full h-full bg-transparent border-0 text-gray-800 focus:ring-0 resize-none" />
                    </div>
                </div>
                <div className="lg:col-span-4 h-full flex flex-col">
                    <div className={`${glassCardStyle} flex-grow`}>
                        <ActionPanel />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CaseDetailPage;