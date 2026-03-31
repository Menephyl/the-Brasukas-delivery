import { Plus } from "lucide-react";
import toast from "react-hot-toast"; // novo import
import api from "../lib/api";
import useCartStore from "../store/cartStore";

export default function ProductCard({ product }) {
  const handleAddToCart = async () => {
    try {
      await useCartStore.getState().addToCart(product._id, 1);
      toast.success(`${product.name} adicionado ao carrinho!`, {
        duration: 3000,
        position: "top-right",
      });
      // NÃO precisa chamar openCart aqui — o store já faz isso no addToCart
    } catch (error) {
      toast.error("Erro ao adicionar produto");
    }
  };

  return (
    <div className="group bg-white dark:bg-[#161616] rounded-xl overflow-hidden border border-gray-100 dark:border-white/5 hover:shadow-lg transition-all duration-300 flex flex-col h-full">
      {/* Imagem em cima */}
      {product.image && (
        <div className="w-full h-48 relative overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>
      )}

      {/* Conteúdo abaixo da imagem */}
      <div className="flex-1 p-4 flex flex-col justify-between">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-green-600 transition-colors">
          {product.name}
        </h3>

        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 flex-1">
          {product.description || "Sem descrição disponível"}
        </p>

        <div className="flex items-center justify-between mt-auto">
          <span className="font-bold text-lg text-green-600 dark:text-green-400">
            R$ {product.price.toFixed(2).replace(".", ",")}
          </span>

          <button
            onClick={handleAddToCart}
            className="p-3 bg-green-600 text-white rounded-full hover:bg-green-700 transition-colors shadow-sm"
            title="Adicionar ao carrinho"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
