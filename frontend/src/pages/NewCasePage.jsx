import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCases } from '../hooks/useCases'; // Corrected import path
import api from '../utils/api'; // 1. Import our authenticated api client
import { UploadCloud } from '../components/Icons';

const glassCardStyle = "bg-white/30 backdrop-blur-xl border border-white/40 shadow-lg rounded-3xl";

const FileUploadZone = ({ title, onFileSelect, selectedFile }) => {
    const handleFileChange = (event) => {
        if (event.target.files && event.target.files[0]) {
            onFileSelect(event.target.files[0]);
        }
    };
    return (
        <div className={`${glassCardStyle} p-6 text-center border-2 border-dashed ${selectedFile ? 'border-green-500' : 'border-white/60'} hover:border-white/90 hover:bg-white/40 transition-all duration-300 cursor-pointer relative`}>
            <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleFileChange} />
            <UploadCloud className="w-12 h-12 mx-auto text-blue-600" />
            <h3 className="mt-4 text-lg font-bold text-gray-800">{title}</h3>
            {selectedFile ? (
                <p className="mt-2 text-sm text-green-700 font-semibold truncate">{selectedFile.name}</p>
            ) : (
                <p className="mt-2 text-sm text-gray-600">Click to browse</p>
            )}
        </div>
    );
};

const NewCasePage = () => {
    const [denialLetter, setDenialLetter] = useState(null);
    const [emrNote, setEmrNote] = useState(null);
    const [spdExcerpt, setSpdExcerpt] = useState(null);
    const [status, setStatus] = useState({ message: '', type: '' });
    
    const navigate = useNavigate();
    const { fetchCases } = useCases();

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!denialLetter || !emrNote || !spdExcerpt) {
            setStatus({ message: 'Please upload all three required documents.', type: 'error' });
            return;
        }
        setStatus({ message: 'Uploading and creating case...', type: 'loading' });

        const formData = new FormData();
        formData.append('denial_letter', denialLetter);
        formData.append('emr_note', emrNote);
        formData.append('spd_excerpt', spdExcerpt);

        try {
            // 2. Use the 'api' client instead of 'fetch' for the authenticated request
            const response = await api.post('/api/cases/', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            // Axios nests the response data under a 'data' property
            const newCase = response.data;
            setStatus({ message: `Successfully created Case. Redirecting...`, type: 'success' });
            
            await fetchCases(); // Refresh the global case list
            setTimeout(() => {
                navigate(`/cases/${newCase.id}`);
            }, 1500);

        } catch (error) {
            // Axios provides more detailed error objects
            const errorMessage = error.response?.data?.error || error.message || 'Failed to create case.';
            setStatus({ message: errorMessage, type: 'error' });
        }
    };

    return (
        <div className="flex flex-col items-center justify-center h-full p-8">
            <div className="text-center mb-12">
                <h2 className="text-4xl font-extrabold text-gray-800">Create a New Case</h2>
                <p className="text-lg text-gray-600 mt-2">Upload the necessary documents to begin the analysis automatically.</p>
            </div>
            <form onSubmit={handleSubmit} className="w-full max-w-5xl">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <FileUploadZone title="Denial Letter" onFileSelect={setDenialLetter} selectedFile={denialLetter} />
                    <FileUploadZone title="EMR Note" onFileSelect={setEmrNote} selectedFile={emrNote} />
                    <FileUploadZone title="SPD Excerpt" onFileSelect={setSpdExcerpt} selectedFile={spdExcerpt} />
                </div>
                <div className="w-full text-center mt-8">
                    <button type="submit" className="bg-blue-600 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:bg-blue-700 transition disabled:bg-gray-400" disabled={status.type === 'loading'}>
                        {status.type === 'loading' ? 'Processing...' : 'Upload & Begin Analysis'}
                    </button>
                </div>
            </form>
            {status.message && (
                <div className={`mt-6 p-4 rounded-lg text-center font-semibold ${
                    status.type === 'success' ? 'bg-green-100 text-green-800' 
                    : status.type === 'error' ? 'bg-red-100 text-red-800'
                    : 'bg-blue-100 text-blue-800'
                }`}>
                    {status.message}
                </div>
            )}
        </div>
    );
};

export default NewCasePage;