import React from 'react';

// Inline Icon
const Icon = ({ className, children }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>{children}</svg>;
const UploadCloud = ({ className }) => <Icon className={className}><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"></path><path d="M12 12v9"></path><path d="m16 16-4-4-4 4"></path></Icon>;

const glassCardStyle = "bg-white/30 backdrop-blur-xl border border-white/40 shadow-lg rounded-3xl";

const FileUploadZone = ({ title }) => (
    <div className={`${glassCardStyle} p-8 text-center border-2 border-dashed border-white/60 hover:border-white/90 hover:bg-white/40 transition-all duration-300 cursor-pointer`}>
        <UploadCloud className="w-16 h-16 mx-auto text-blue-600" />
        <h3 className="mt-4 text-xl font-bold text-gray-800">{title}</h3>
        <p className="mt-2 text-gray-600">Drag & drop files here or click to browse</p>
    </div>
);

const NewCasePage = () => {
    return (
        <div className="flex flex-col items-center justify-center h-full p-8">
            <div className="text-center mb-12">
                <h2 className="text-4xl font-extrabold text-gray-800">Create a New Case</h2>
                <p className="text-lg text-gray-600 mt-2">Upload the necessary documents to begin the analysis.</p>
            </div>
            <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-8">
                <FileUploadZone title="Denial Letter" />
                <FileUploadZone title="EMR Note" />
                <FileUploadZone title="SPD Excerpt" />
            </div>
            <div className="w-full max-w-5xl text-center mt-8">
                <button className="bg-blue-600 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:bg-blue-700 transition">
                    Submit Case for Analysis
                </button>
            </div>
        </div>
    );
};

export default NewCasePage;