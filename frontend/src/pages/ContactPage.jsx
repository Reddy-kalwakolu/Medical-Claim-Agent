// File: frontend/src/pages/ContactPage.jsx (c:/Users/Kcpre/OneDrive/Desktop/Erisa_Agent/frontend/src/pages/ContactPage.jsx)
import React from 'react';

const Icon = ({ className, children }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>{children}</svg>;
const Mail = ({ className }) => <Icon className={className}><rect width="20" height="16" x="2" y="4" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></Icon>;
const Linkedin = ({ className }) => <Icon className={className}><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect width="4" height="12" x="2" y="9"></rect><circle cx="4" cy="4" r="2"></circle></Icon>;

const glassCardStyle = "bg-white/30 backdrop-blur-xl border border-white/40 shadow-lg rounded-3xl";

const ContactPage = () => (
    <div className={`${glassCardStyle} p-8 max-w-2xl mx-auto text-center`}>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-4">Get In Touch</h1>
        <p className="text-lg text-gray-600 mb-8">
            We'd love to hear from you. Please reach out via email or connect with us on LinkedIn.
        </p>
        <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <a href="mailto:contact@erisaagentpro.com" className="flex items-center justify-center gap-3 bg-blue-600 text-white font-bold py-3 px-6 rounded-lg shadow-lg hover:bg-blue-700 transition">
                <Mail className="w-5 h-5" />
                Send an Email
            </a>
            <a href="https://www.linkedin.com/" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-3 bg-gray-700 text-white font-bold py-3 px-6 rounded-lg shadow-lg hover:bg-gray-800 transition">
                <Linkedin className="w-5 h-5" />
                Connect on LinkedIn
            </a>
        </div>
    </div>
);

export default ContactPage;