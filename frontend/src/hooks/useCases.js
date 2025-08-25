import { useContext } from 'react';
import { CaseContext } from '../context/CaseContext'; // Import the context from its file

// Define and export the hook here
export const useCases = () => {
    const context = useContext(CaseContext);
    if (context === undefined) {
        throw new Error('useCases must be used within a CaseProvider');
    }
    return context;
};