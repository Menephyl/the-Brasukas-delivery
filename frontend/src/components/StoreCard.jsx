import { Star, Clock, ShoppingBag, Motorbike } from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import { Link } from 'wouter';

export function StoreCardSkeleton() {
  return (
    <div className="bg-white dark:bg-[#161616] rounded-xl overflow-hidden shadow-sm border border-gray-100 dark:border-white/5 h-full flex flex-col animate-pulse">
      <div className="h-32 bg-gray-200 dark:bg-gray-800 w-full relative">
        <div className="absolute -bottom-6 left-4 w-12 h-12 rounded-full bg-gray-300 dark:bg-gray-700 border-4 border-white dark:border-gray-900"></div>
      </div>
      <div className="pt-8 p-4 flex-1 flex flex-col gap-3">
        <div className="h-5 bg-gray-300 dark:bg-gray-700 rounded w-3/4"></div>
        <div className="flex gap-2">
          <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-12"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-16"></div>
        </div>
        <div className="mt-auto h-px bg-gray-100 dark:bg-gray-800 my-2"></div>
        <div className="flex justify-between">
          <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-20"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-16"></div>
        </div>
      </div>
    </div>
  );
}

export default function StoreCard({ store }) {
  const coverImage = store.coverImage || "https://via.placeholder.com/400x300?text=Loja";
  const logoImage = store.image || `https://api.dicebear.com/7.x/initials/svg?seed=${store.name}`;
  const rating = store.rating || "Novo";
  const deliveryTime = "30-45 min"; // fixo por enquanto (pode vir do backend depois)
  const deliveryFee = "R$ 5,00"; // fixo
  const category = store.category || "Geral";

  return (
    <Link href={`/store/${store._id}`}>
      <div className="group bg-white dark:bg-[#161616] rounded-xl overflow-hidden shadow-sm border border-gray-100 dark:border-white/5 hover:shadow-md hover:border-green-200 dark:hover:border-green-900/50 transition-all cursor-pointer h-full flex flex-col">
        {/* Cover Image */}
        <div className="h-32 w-full relative overflow-visible">
          <img
            src={coverImage}
            alt={`${store.name} capa`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>

          {/* Logo Avatar */}
          <div className="absolute -bottom-6 left-4 w-20 h-20 rounded-full border-4 border-white dark:border-[#161616] bg-white dark:bg-[#161616] shadow-sm overflow-hidden z-10">
            <img
              src={logoImage}
              alt={`${store.name} logo`}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Badge "Novo" */}
          <span className="absolute top-2 right-2 bg-green-500 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-sm uppercase tracking-wide">
            Novo
          </span>
        </div>

        {/* Content */}
        <div className="pt-8 p-4 flex-1 flex flex-col">
          <div className="flex justify-between items-start mb-1">
            <h3 className="font-bold text-gray-900 dark:text-gray-100 text-lg group-hover:text-green-700 dark:group-hover:text-green-400 transition-colors line-clamp-1">
              {store.name}
            </h3>
            <div className="flex items-center gap-1 text-xs font-bold bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 px-1.5 py-0.5 rounded border border-yellow-100 dark:border-yellow-900/30">
              <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
              {rating}
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-4">
            <span>{category}</span>
            <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600"></span>
            <span className="text-gray-400 dark:text-gray-500">0.5km</span>
          </div>

          <div className="mt-auto border-t border-gray-50 dark:border-gray-800 pt-3 flex items-center justify-between text-xs font-medium text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-gray-400 dark:text-gray-500" />
              {deliveryTime}
            </div>
            <div className="flex items-center gap-1.5 text-green-600 dark:text-green-400 font-bold">
              <Motorbike className="w-3.5 h-3.5" />
              {deliveryFee}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}