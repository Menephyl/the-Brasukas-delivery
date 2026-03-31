import { useContext } from 'react';
import { DevModalContext } from './DevModalContext';

export const useDevModal = () => {
    const context = useContext(DevModalContext);
    if (!context) {
        throw new Error('useDevModal must be used within a DevModalProvider');
    }
    return context;
};
