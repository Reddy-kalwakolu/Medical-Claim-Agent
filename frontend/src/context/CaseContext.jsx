import React, { createContext, useState, useCallback, useContext } from 'react';
import api from '../utils/api'; // Use our authenticated api client
import AuthContext from './AuthContext';

// eslint-disable-next-line react-refresh/only-export-components
export const CaseContext = createContext();

export const CaseProvider = ({ children }) => {
    const [cases, setCases] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user } = useContext(AuthContext);

    const fetchCases = useCallback(async (searchTerm = '') => {
        if (!user) return; // Don't fetch if no user is logged in
        setIsLoading(true);
        setError(null);
        try {
            const response = await api.get(`/api/cases/?search=${searchTerm}`);
            // Handle paginated response
            setCases(response.data.results || []);
        } catch (error) {
            console.error("Error fetching cases:", error);
            setError(error.message);
        } finally {
            setIsLoading(false);
        }
    }, [user]);

    const value = { cases, isLoading, error, fetchCases };

    return <CaseContext.Provider value={value}>{children}</CaseContext.Provider>;
};