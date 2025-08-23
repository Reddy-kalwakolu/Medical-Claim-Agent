import React, { useState, useRef } from 'react';
import StatusBadge from '../components/StatusBadge';

// Inline Icons
const Icon = ({ className, children }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>{children}</svg>;
const File = ({ className }) => <Icon className={className}><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline></Icon>;
const Copy = ({ className }) => <Icon className={className}><rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path></Icon>;
const Loader2 = ({ className }) => <Icon className={className}><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></Icon>;

const glassCardStyle = "bg-white/30 backdrop-blur-xl border border-white/40 shadow-lg rounded-3xl";

const mockDocuments = [
    { name: 'denial_letter.txt', content: 'This document outlines the initial denial of the claim by the insurer, citing policy termination before the service date. The patient, Virginia Rhodes, was treated on 12/19/2022. The policy was reportedly terminated on 12/15/2022. However, records indicate a grace period was in effect.' },
    { name: 'emr_note.txt', content: 'The patient policy agreement with United Healthcare, effective 01/01/2022. Section 4.B details a 30-day grace period for premium payments, during which coverage remains active. The last payment was made on 11/20/2022, placing the service date within this grace period.' },
    { name: 'spd_excerpt.txt', content: 'A summary of medical services provided to Virginia Rhodes. CPT Codes listed: 99204, 82947, 99406. Diagnosis confirms the medical necessity of all procedures performed. No disputes regarding the services rendered are noted.' },
];


const CaseDetailPage = ({ caseData }) => {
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
            case 'complete': { // <-- FIX: Added opening brace
                const finalLetter = "[Date]\n\nAppeals Department\n[Insurer Name]\n\nRE: Claim ID "
                    + caseData.id + ", Patient: " + caseData.patient
                    + "\n\nDear Sir or Madam,\n\nThis letter is a formal appeal of the denial for the above-referenced claim. The denial is incorrect based on the plan's grace period policy.\n\n"
                    + "As per the patient's policy agreement, Section 4.B, a 30-day grace period is granted. The service date falls within this period, and therefore, the policy was active.\n\n"
                    + "Please reprocess this claim for payment.\n\nSincerely,\nERISA Agent Pro";
                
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
            } // <-- FIX: Added closing brace
            default: // 'initial'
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
        return <div className={`${glassCardStyle} p-6 h-full flex items-center justify-center`}><p>Please select a case from the 'All Cases' list.</p></div>;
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