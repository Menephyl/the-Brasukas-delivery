import React from 'react';
import { Link } from 'wouter';

const PromoSection = () => {
    const promos = [
        {
            id: 1,
            title: 'Restaurantes',
            description: 'Aproveite estas promoções!',
            leftBg: 'bg-[#FFEB3B]', // Yellow
            rightBg: 'bg-[#00BCD4]', // Cyan-ish
            image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80',
            path: '/restaurantes'
        },

        {
            id: 3,
            title: 'Mercados',
            description: 'Conheça as promos e economize!',
            leftBg: 'bg-[#2962FF]', // Deep Blue
            rightBg: 'bg-[#FF5252]', // Bright Red
            image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80',
            path: '/mercados'
        }
    ];



    return (
        <section className="w-full py-8 bg-white dark:bg-gray-950">
            <div className="container mx-auto px-4">
                <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-6">
                    Não perca estas promoções
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
                    {promos.map((promo) => (
                        <Link key={promo.id} href={promo.path}>
                            <div className="group relative flex h-40 md:h-48 rounded-2xl overflow-hidden cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300">
                                        {/* Left Side - Text Content */}
                                        <div className={`w-1/2 ${promo.leftBg} p-4 md:p-6 flex flex-col justify-center gap-1`}>
                                            <h3 className="text-xl md:text-2xl font-black text-gray-900 leading-tight">
                                                {promo.title}
                                            </h3>
                                            <p className="text-xs md:text-sm font-medium text-gray-800 leading-snug">
                                                {promo.description}
                                            </p>
                                        </div>

                                        {/* Right Side - Image/Visual */}
                                        <div className={`relative w-1/2 ${promo.rightBg} overflow-hidden`}>
                                            <img
                                                src={promo.image}
                                                alt={promo.title}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                            />
                                            {/* Subtle overlay to blend */}
                                            <div className="absolute inset-0 bg-black/5"></div>
                                        </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default PromoSection;
