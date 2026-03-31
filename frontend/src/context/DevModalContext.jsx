import React, { useState } from 'react';
import DevModal from '../components/DevModal';



export const DevModalProvider = ({ children }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [feature, setFeature] = useState('');

    const openDevModal = (featureName) => {
        setFeature(featureName);
        setIsOpen(true);
    };

    const closeDevModal = () => setIsOpen(false);

    return (
        <DevModalContext.Provider value={{ openDevModal }}>
            {children}
            <DevModal
                isOpen={isOpen}
                onClose={closeDevModal}
                featureName={feature}
            />
        </DevModalContext.Provider>
    );
};
