import React from 'react';
import { Link } from 'wouter';
import { UtensilsCrossed, Store, IceCream, Pill, ChevronRight, Croissant, Beer } from 'lucide-react';

// DADOS DAS CATEGORIAS
const categories = [
    {
        id: 1,
        title: 'Restaurantes',
        path: '/restaurantes',
        color: 'bg-orange-50 dark:bg-orange-950/20',
        hoverColor: 'hover:bg-orange-100 dark:hover:bg-orange-900/30',
        accentColor: 'text-orange-600',
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80',
        icon: <UtensilsCrossed className="w-5 h-5" />,
        description: 'Lanches e pizzas'
    },
    {
        id: 2,
        title: 'Mercados',
        path: '/mercados',
        color: 'bg-green-50 dark:bg-green-950/20',
        hoverColor: 'hover:bg-green-100 dark:hover:bg-green-900/30',
        accentColor: 'text-green-600',
        image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80',
        icon: <Store className="w-5 h-5" />,
        description: 'Essenciais'
    },

    {
        id: 4,
        title: 'Bebidas',
        path: '/bebidas',
        color: 'bg-yellow-50 dark:bg-yellow-950/20',
        hoverColor: 'hover:bg-yellow-100 dark:hover:bg-yellow-900/30',
        accentColor: 'text-yellow-600',
        image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400&q=80',
        icon: <Beer className="w-5 h-5" />,
        description: 'Geladas'
    },
    {
        id: 5,
        title: 'Sobremesas',
        path: '/sobremesas',
        color: 'bg-pink-50 dark:bg-pink-950/20',
        hoverColor: 'hover:bg-pink-100 dark:hover:bg-pink-900/30',
        accentColor: 'text-pink-600',
        image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400&q=80',
        icon: <IceCream className="w-5 h-5" />,
        description: 'Doces e gelados'
    },
    {
        id: 6,
        title: 'Farmácias',
        path: '/farmacias',
        color: 'bg-blue-50 dark:bg-blue-950/20',
        hoverColor: 'hover:bg-blue-100 dark:hover:bg-blue-900/30',
        accentColor: 'text-blue-600',
        image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80',
        icon: <Pill className="w-5 h-5" />,
        description: 'Saúde e cuidados'
    }
];

const HomeCategorySection = () => {

    return (
        <section id="categories-section" className="w-full py-6 md:py-10 bg-white dark:bg-gray-950">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between mb-6 md:mb-8">
                    <div className="space-y-1">
                        <h2 className="text-xl md:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
                            Olá. O que você vai pedir hoje?
                        </h2>
                        <p className="hidden md:block text-gray-500 dark:text-gray-400 text-sm md:text-base">
                            Explore as melhores opções perto de você
                        </p>
                    </div>

                    <div className="hidden md:flex gap-2">
                        <button className="p-2 rounded-full border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors">
                            <ChevronRight className="w-5 h-5 rotate-180" />
                        </button>
                        <button className="p-2 rounded-full border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors">
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Categories Container */}
                <div className="
          flex gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x
          md:grid md:grid-cols-6 md:overflow-visible md:pb-0
        ">
                    {categories.map((category) => (
                        <Link key={category.id} href={category.path}>
                            <div className="flex flex-col items-center gap-2 group shrink-0 snap-start cursor-pointer md:w-full">
                                <div className={`
                      relative w-24 h-24 md:w-full md:h-[160px] 
                      rounded-2xl flex items-center justify-center transition-all duration-300
                      shadow-sm border border-transparent
                      group-hover:shadow-lg group-hover:-translate-y-1
                      ${category.color} ${category.hoverColor}
                      dark:border-white/5 overflow-hidden
                    `}>
                                    <div className="w-full h-full relative">
                                        <div className="hidden md:flex absolute inset-0 z-10 p-5 flex-col justify-between">
                                            <div className="p-2 w-fit rounded-lg bg-white/80 dark:bg-black/20 backdrop-blur-sm group-hover:scale-110 transition-transform">
                                                <span className={category.accentColor}>{category.icon}</span>
                                            </div>
                                        </div>
                                        <div className="md:hidden absolute inset-0 bg-linear-to-b from-transparent to-black/5 z-0"></div>
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <img
                                                src={category.image}
                                                alt={category.title}
                                                className="w-full h-full object-cover md:object-contain md:object-bottom-right opacity-90 md:opacity-80 md:group-hover:scale-110 md:group-hover:-rotate-3 transition-transform duration-500 scale-110 md:scale-100"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <span className="text-[11px] md:text-sm font-bold text-gray-800 dark:text-gray-200 text-center leading-tight group-hover:text-green-600 transition-colors">
                                    {category.title}
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default HomeCategorySection;
