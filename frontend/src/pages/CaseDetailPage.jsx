import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import StatusBadge from '../components/StatusBadge';
import { File, Copy, Loader2, AlertTriangle, RefreshCw } from '../components/Icons';
import api from '../utils/api';

const glassCardStyle = "bg-white/30 backdrop-blur-xl border border-white/40 shadow-lg rounded-3xl";

// --- ActionPanel Component ---
// This component is now self-contained but receives state controllers from its parent.
const ActionPanel = ({ caseDetails, onApproval, onReject, onRetry, onRevisionSubmit, isRevising, setIsRevising }) => {
    // This state is local to the form, so typing only re-renders this small component.
    const [revisionFeedback, setRevisionFeedback] = useState('');
    const finalLetterRef = useRef(null);

    const handleCopyToClipboard = () => {
        if (finalLetterRef.current) {
            navigator.clipboard.writeText(finalLetterRef.current.value);
            alert("Letter copied to clipboard!");
        }
    };

    const handleRevisionFormSubmit = (e) => {
        e.preventDefault();
        onRevisionSubmit(revisionFeedback);
        setIsRevising(false);
        setRevisionFeedback('');
    };

    if (!caseDetails) return null;
    
    const inProgressStatus = {
        'Parsing': 'Parsing Documents...',
        'Analyzing': 'AI Agent is Analyzing...',
        'Finalizing': 'Generating Final Letter...',
        'Revising': 'Revising Argument...'
    };

    if (inProgressStatus[caseDetails.status]) {
        return (
            <div className="text-center p-8 flex flex-col items-center justify-center h-full">
                <Loader2 className="w-16 h-16 text-blue-600 animate-spin" />
                <p className="mt-4 text-xl font-bold text-gray-700">{inProgressStatus[caseDetails.status]}</p>
                <p className="mt-2 text-gray-600">This may take several minutes. The status will update automatically.</p>
            </div>
        );
    }

    switch (caseDetails.status) {
        case 'Pending Approval':
            if (isRevising) {
                return (
                    <form onSubmit={handleRevisionFormSubmit} className="p-4 space-y-4">
                         <h3 className="text-lg font-bold text-gray-800">Revise Argument</h3>
                         <p className="text-sm text-gray-600">Provide feedback to the AI on how to improve the argument.</p>
                         <textarea 
                            value={revisionFeedback}
                            onChange={(e) => setRevisionFeedback(e.target.value)}
                            placeholder="e.g., 'Focus more on the patient's documented pain levels.'"
                            className="w-full h-48 bg-white/40 p-2 rounded-lg border border-white/40 focus:ring-2 focus:ring-blue-400"
                            autoFocus
                         />
                         <div className="flex gap-4">
                            <button type="submit" className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700">Submit Feedback</button>
                            <button type="button" onClick={() => setIsRevising(false)} className="w-full bg-gray-200 text-gray-700 font-bold py-2 px-4 rounded-lg hover:bg-gray-300">Cancel</button>
                         </div>
                    </form>
                );
            }
            return (
                <div className="p-4 space-y-4">
                    <h3 className="text-lg font-bold text-gray-800">Analysis Complete</h3>
                    <div className="bg-white/40 p-4 rounded-lg">
                        <h4 className="font-bold text-blue-700">Appeal Strength:</h4>
                        <p className="text-sm text-gray-800 mt-1 font-semibold">{caseDetails.analysis_result?.appeal_strength || 'N/A'}</p>
                    </div>
                    <div className="bg-white/40 p-4 rounded-lg">
                        <h4 className="font-bold text-green-700">Core Argument:</h4>
                        <p className="text-sm text-gray-800 mt-1">{caseDetails.analysis_result?.core_argument || 'No argument found.'}</p>
                    </div>
                    <div className="flex flex-col gap-4 mt-4">
                        <button onClick={onApproval} className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-700">Approve & Write Letter</button>
                        <button onClick={() => setIsRevising(true)} className="w-full bg-yellow-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-yellow-600">Revise Argument</button>
                        <button onClick={onReject} className="w-full bg-red-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-red-600">Reject Case</button>
                    </div>
                </div>
            );
        case 'Complete':
            return (
                <div className="p-4 space-y-4">
                    <h3 className="text-lg font-bold text-gray-800">Final Appeal Letter</h3>
                    <div className="bg-white/40 p-4 rounded-lg">
                        <textarea ref={finalLetterRef} readOnly className="w-full h-96 bg-transparent border-0 text-sm text-gray-800 font-mono focus:ring-0 resize-none" value={caseDetails.analysis_result?.final_letter || "No letter was generated."} />
                    </div>
                    <button onClick={handleCopyToClipboard} className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition">
                        <Copy className="w-5 h-5" />
                        Copy to Clipboard
                    </button>
                </div>
            );
        case 'Failed':
            return (
                <div className="text-center p-8 flex flex-col items-center justify-center h-full">
                    <AlertTriangle className="w-16 h-16 text-red-600" />
                    <p className="mt-4 text-xl font-bold text-gray-700">Analysis Failed</p>
                    <p className="mt-2 text-gray-600">The AI agent encountered an error.</p>
                    <div className="mt-4 w-full text-left bg-red-50 p-3 rounded-lg max-h-48 overflow-y-auto">
                        <p className="text-xs text-red-700 font-mono whitespace-pre-wrap">
                            {caseDetails.analysis_result?.error_message || 'No specific error details were provided.'}
                        </p>
                    </div>
                    <button onClick={onRetry} className="w-full mt-6 flex items-center justify-center gap-2 bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition">
                        <RefreshCw className="w-5 h-5" />
                        Retry Analysis
                    </button>
                </div>
            );
        default:
            return (
                <div className="p-4 text-center">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Case Status</h3>
                    <div className="my-4"><StatusBadge status={caseDetails.status} /></div>
                    <p className="text-gray-600">This case is not currently being processed.</p>
                </div>
            );
    }
};

// --- Main Page Component ---
const CaseDetailPage = () => {
    const { caseId } = useParams();
    const navigate = useNavigate();

    const [caseDetails, setCaseDetails] = useState(null);
    const [selectedDoc, setSelectedDoc] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    // This state now lives in the parent to control polling
    const [isRevising, setIsRevising] = useState(false);

    const fetchCaseDetails = useCallback(async () => {
        if (!caseDetails) setIsLoading(true);
        try {
            const response = await api.get(`/api/cases/${caseId}/`);
            const data = response.data;
            setCaseDetails(data);
            if (!selectedDoc && data.documents && data.documents.length > 0) {
                setSelectedDoc(data.documents[0]);
            }
        } catch (err) {
            setError(err.message || "Failed to fetch case details.");
            setCaseDetails(prev => ({ ...prev, status: 'Error' }));
        } finally {
            setIsLoading(false);
        }
    }, [caseId, selectedDoc, caseDetails]);

    useEffect(() => {
        // Pause polling when the revision form is open
        if (isRevising) {
            return;
        }

        const isProcessing = caseDetails?.status === 'Parsing' || caseDetails?.status === 'Analyzing' || caseDetails?.status === 'Finalizing' || caseDetails?.status === 'Revising';
        
        if (!caseDetails) {
            fetchCaseDetails();
        }
        
        let interval;
        if (isProcessing) {
            interval = setInterval(fetchCaseDetails, 5000);
        }

        return () => clearInterval(interval);
    }, [caseId, caseDetails, fetchCaseDetails, isRevising]);


    const handleApproval = async () => {
        setIsLoading(true);
        await api.post(`/api/cases/${caseId}/finalize/`);
        setCaseDetails(prev => ({ ...prev, status: 'Finalizing' }));
    };

    const handleReject = async () => {
        if (window.confirm("Are you sure you want to reject this case? This action cannot be undone.")) {
            await api.post(`/api/cases/${caseId}/reject/`);
            navigate('/cases');
        }
    };

    const handleRetryAnalysis = async () => {
        setIsLoading(true);
        await api.post(`/api/cases/${caseId}/retry/`);
        setCaseDetails(prev => ({ ...prev, status: 'Parsing' }));
    };
    
    const handleRevisionSubmit = async (feedback) => {
        setIsLoading(true);
        setCaseDetails(prev => ({ ...prev, status: 'Revising' }));
        try {
            await api.post(`/api/cases/${caseId}/revise/`, { feedback });
        } catch (err) {
            setError(err.message || "Failed to submit revision.");
            setIsLoading(false);
        }
    };

    if (isLoading && !caseDetails) {
        return <div className={`${glassCardStyle} p-6 h-full flex items-center justify-center`}><Loader2 className="w-10 h-10 text-blue-600 animate-spin" /></div>;
    }
    
    if (error) {
         return (
            <div className={`${glassCardStyle} p-6 h-full flex items-center justify-center`}>
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-red-700">Error</h2>
                    <p className="mt-2 text-gray-600">{error}</p>
                </div>
            </div>
         );
    }
    
    return (
        <div className={`${glassCardStyle} p-6 h-full`}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
                <div className="lg:col-span-3 h-full flex flex-col">
                    <div className='flex justify-between items-center mb-4'>
                      <h3 className="text-lg font-bold text-gray-800">Documents</h3>
                      <StatusBadge status={caseDetails?.status} />
                    </div>
                    <ul className="space-y-2 overflow-y-auto">
                        {caseDetails?.documents?.map(doc => (
                            <li key={doc.id}>
                                <a href="#" onClick={(e) => { e.preventDefault(); setSelectedDoc(doc); }} className={`flex items-center gap-3 p-3 rounded-lg transition-all duration-200 ${selectedDoc?.id === doc.id ? 'bg-blue-100 text-blue-800' : 'hover:bg-white/30'}`}>
                                    <File className="w-5 h-5 flex-shrink-0" />
                                    <span className="text-sm font-medium truncate">{doc.doc_type}</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="lg:col-span-5 h-full flex flex-col">
                    <h3 className="text-lg font-bold text-gray-800 mb-4 truncate">{selectedDoc?.doc_type} Document Content</h3>
                    <div className={`${glassCardStyle} p-4 flex-grow`}>
                        <textarea readOnly value={selectedDoc?.content || ''} className="w-full h-full bg-transparent border-0 text-gray-800 focus:ring-0 resize-none" />
                    </div>
                </div>
                <div className="lg:col-span-4 h-full flex flex-col">
                    <div className={`${glassCardStyle} flex-grow`}>
                        <ActionPanel 
                            caseDetails={caseDetails}
                            onApproval={handleApproval}
                            onReject={handleReject}
                            onRetry={handleRetryAnalysis}
                            onRevisionSubmit={handleRevisionSubmit}
                            isRevising={isRevising}
                            setIsRevising={setIsRevising}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CaseDetailPage;