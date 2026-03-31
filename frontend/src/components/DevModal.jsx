import React from 'react';
import { X, Construction } from 'lucide-react';

const DevModal = ({ isOpen, onClose, featureName = "Sobre nós" }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-200 flex items-center justify-center px-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity"
                onClick={onClose}
            ></div>

            {/* Modal Card */}
            <div className="relative w-full max-w-[400px] bg-[#0c0c0c] border border-gray-800 rounded-3xl p-8 flex flex-col items-center text-center shadow-2xl animate-in fade-in zoom-in duration-300">

                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
                >
                    <X className="w-6 h-6" />
                </button>

                {/* Icon Circle */}
                <div className="w-20 h-20 bg-gray-900 rounded-full flex items-center justify-center mb-6">
                    <Construction className="w-10 h-10 text-green-500" />
                </div>

                {/* Content */}
                <h2 className="text-2xl font-bold text-white mb-4">
                    {featureName}
                </h2>

                <p className="text-gray-400 text-lg leading-relaxed mb-8">
                    Esta funcionalidade estará disponível em breve. <br />
                    Estamos trabalhando para melhor atendê-lo!
                </p>

                {/* Button */}
                <button
                    onClick={onClose}
                    className="w-full h-14 bg-[#10b981] text-white rounded-2xl font-bold text-lg hover:bg-[#059669] transition-all shadow-lg active:scale-95"
                >
                    Entendi, obrigado!
                </button>
            </div>
        </div>
    );
};

export default DevModal;
