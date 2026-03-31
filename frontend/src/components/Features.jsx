import { Zap, MapPin, ShieldCheck } from 'lucide-react';

export default function Features() {
    const features = [
        {
            icon: <Zap className="w-6 h-6 text-green-600" />,
            title: "Entrega Rápida",
            description: "Receba seu pedido em minutos com nossa frota de entregadores parceiros."
        },
        {
            icon: <MapPin className="w-6 h-6 text-green-600" />,
            title: "Comércio Local",
            description: "Valorize a região comprando dos melhores estabelecimentos da fronteira."
        },
        {
            icon: <ShieldCheck className="w-6 h-6 text-green-600" />,
            title: "100% Seguro",
            description: "Pagamentos processados com segurança e proteção de dados garantida."
        }
    ];

    return (
        <section className="bg-gray-50 dark:bg-gray-950 border-b border-gray-100 dark:border-gray-800">
            <div className="container mx-auto px-4 py-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {features.map((feature, index) => (
                        <div key={index} className="flex items-start gap-4 p-4 rounded-xl hover:bg-white dark:hover:bg-gray-900 hover:shadow-md transition-all group">
                            <div className="bg-green-100 dark:bg-green-900/20 p-3 rounded-lg shrink-0 group-hover:bg-green-200 dark:group-hover:bg-green-900/40 transition-colors">
                                {feature.icon}
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900 dark:text-white mb-1">{feature.title}</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{feature.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
