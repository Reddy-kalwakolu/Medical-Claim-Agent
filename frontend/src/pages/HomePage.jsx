import React from 'react';
import { useNavigate } from 'react-router-dom'; // 1. Import the useNavigate hook

// 2. Remove setActivePage from the component's props
const HomePage = () => {
    const navigate = useNavigate(); // 3. Get the navigate function from the hook

    return (
        <div className="flex items-center justify-center h-full text-center p-4">
            <div>
                <h1 className="text-5xl md:text-6xl font-extrabold text-gray-800 tracking-tight">
                    Revolutionize Your ERISA Appeals.
                </h1>
                <p className="mt-4 max-w-3xl mx-auto text-lg md:text-xl text-gray-600">
                    Leverage advanced AI to analyze complex case files, identify critical contradictions, and draft expert-level appeal letters in minutes.
                </p>
                <button
                    // 4. Use the navigate function to change the page
                    onClick={() => navigate('/dashboard')}
                    className="mt-8 bg-blue-600 text-white font-bold py-4 px-8 rounded-lg shadow-lg hover:bg-blue-700 transition text-lg"
                >
                    Go to Dashboard
                </button>
            </div>
        </div>
    );
};

export default HomePage;