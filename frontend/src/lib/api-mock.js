// Simulação de delay de rede
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const MERCHANTS_DATA = [
    {
        id: 11,
        name: "Burger King",
        logoUrl: "https://api.dicebear.com/7.x/initials/svg?seed=BK&backgroundColor=ef4444",
        coverUrl: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=800&q=80",
        rating: 4.5,
        category: "Lanches",
        deliveryTime: "30-45 min",
        deliveryFee: "Grátis",
        isNew: true,
        products: [
            {
                id: 101,
                name: "Whopper",
                description: "Hambúrguer grelhado no fogo, alface, tomate, maionese, ketchup, picles e cebola.",
                price: 29.90,
                imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80",
                category: "Lanches"
            },
            {
                id: 102,
                name: "BK Chicken",
                description: "Pão com gergelim, filé de frango empanado, maionese e alface.",
                price: 24.90,
                imageUrl: "https://images.unsplash.com/photo-1615557960916-5f4791effe9d?w=400&q=80",
                category: "Lanches"
            },
            {
                id: 103,
                name: "Batata Frita Média",
                description: "Batatas fritas crocantes e douradas.",
                price: 12.90,
                imageUrl: "https://images.unsplash.com/photo-1573080496987-aeb7d53385c7?w=400&q=80",
                category: "Acompanhamentos"
            }
        ]
    },
    {
        id: 12,
        name: "Pizza Hut",
        logoUrl: "https://api.dicebear.com/7.x/initials/svg?seed=PH&backgroundColor=dc2626",
        coverUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80",
        rating: 4.2,
        category: "Pizza",
        deliveryTime: "40-50 min",
        deliveryFee: "R$ 5,00",
        isNew: false,
        products: [
            {
                id: 201,
                name: "Pizza Pepperoni",
                description: "Massa Pan, molho de tomate, queijo mussarela e fatias de pepperoni.",
                price: 69.90,
                imageUrl: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400&q=80",
                category: "Pizzas"
            },
            {
                id: 202,
                name: "Pizza Mussarela",
                description: "Massa Pan, molho de tomate e muito queijo mussarela.",
                price: 59.90,
                imageUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&q=80",
                category: "Pizzas"
            }
        ]
    },
    {
        id: 13,
        name: "Sushi House",
        logoUrl: "https://api.dicebear.com/7.x/initials/svg?seed=SH&backgroundColor=1f2937",
        coverUrl: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&q=80",
        rating: 4.8,
        category: "Japonesa",
        deliveryTime: "50-60 min",
        deliveryFee: "R$ 10,00",
        isNew: false,
        products: [
            {
                id: 301,
                name: "Combinado Salmão 20 peças",
                description: "5 sashimis, 5 niguiris, 5 uramakis e 5 hossomakis de salmão.",
                price: 89.90,
                imageUrl: "https://images.unsplash.com/photo-1617196019294-dc35f5a89437?w=400&q=80",
                category: "Combinados"
            }
        ]
    },
    {
        id: 14,
        name: "Acai Tropical",
        logoUrl: "https://api.dicebear.com/7.x/initials/svg?seed=AT&backgroundColor=7e22ce",
        coverUrl: "https://images.unsplash.com/photo-1590301157890-4810ed352733?w=800&q=80",
        rating: 4.9,
        category: "Sobremesa",
        deliveryTime: "15-25 min",
        deliveryFee: "Grátis",
        isNew: true,
        products: [
            {
                id: 401,
                name: "Açaí no Copo 500ml",
                description: "Açaí puro com 3 acompanhamentos à escolha.",
                price: 22.00,
                imageUrl: "https://images.unsplash.com/photo-1598514983318-2f64f8f4796c?w=400&q=80",
                category: "Açaí"
            }
        ]
    },
    {
        id: 15,
        name: "Churrascaria Gaúcha",
        logoUrl: "https://api.dicebear.com/7.x/initials/svg?seed=CG&backgroundColor=b45309",
        coverUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?w=800&q=80",
        rating: 4.7,
        category: "Brasileira",
        deliveryTime: "45-60 min",
        deliveryFee: "R$ 8,00",
        isNew: false,
        products: []
    },
    {
        id: 16,
        name: "Taco Bell",
        logoUrl: "https://api.dicebear.com/7.x/initials/svg?seed=TB&backgroundColor=6366f1",
        coverUrl: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&q=80",
        rating: 4.3,
        category: "Mexicana",
        deliveryTime: "25-35 min",
        deliveryFee: "R$ 4,00",
        isNew: false,
        products: []
    },
];

export async function fetchMerchants() {
    await delay(800); // 800ms de delay simulado
    return MERCHANTS_DATA;
}
