// File: frontend/src/pages/AboutPage.jsx (c:/Users/Kcpre/OneDrive/Desktop/Erisa_Agent/frontend/src/pages/AboutPage.jsx)
import React from 'react';

const glassCardStyle = "bg-white/30 backdrop-blur-xl border border-white/40 shadow-lg rounded-3xl";

const AboutPage = () => (
    <div className={`${glassCardStyle} p-6 sm:p-8 max-w-4xl mx-auto`}>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-6 text-center">About ERISA Agent Pro</h1>
        <div className="space-y-4 text-gray-700">
            <p>This application leverages a sophisticated AI agent to automate the complex process of reviewing and appealing ERISA disability claims. By combining a knowledge graph of legal rules, a vector store of medical and legal documents, and a multi-step reasoning process, the agent can analyze case files with expert-level nuance.</p>
            <p>The system is designed with a Human-in-the-Loop checkpoint, ensuring that a human expert always provides final approval on the AI's strategic recommendations before any official documents are generated. This blend of AI efficiency and human oversight creates a powerful, reliable tool for legal professionals.</p>
        </div>
    </div>
);

export default AboutPage;