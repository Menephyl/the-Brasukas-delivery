import { Map } from 'lucide-react';

export default function Hero() {
    return (
        <section className="bg-[#00a550] text-white relative overflow-hidden">
            {/* Decorative Patterns */}
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                <div className="absolute top-[-10%] right-[-5%] w-64 h-64 rounded-full bg-white blur-3xl"></div>
                <div className="absolute bottom-[-10%] left-[-5%] w-80 h-80 rounded-full bg-lime-300 blur-3xl"></div>
            </div>

            <div className="container mx-auto px-4 py-16 md:py-24 relative z-10 text-center">
                <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-1.5 rounded-full text-sm font-medium mb-6 border border-white/20">
                    <span className="animate-pulse">⚡</span> Novo em Ciudad del Este
                </div>

                <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
                    O Delivery da <br className="hidden md:block" />
                    <span className="text-lime-300">Comunidade</span>
                </h1>

                <p className="text-lg md:text-xl text-emerald-50 max-w-2xl mx-auto mb-10 leading-relaxed">
                    Peça dos melhores estabelecimentos da fronteira. Rápido, seguro e feito por brasileiros para brasileiros.
                </p>

                <button
                    onClick={() => {
                        const el = document.getElementById('lojas');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="group bg-white text-green-700 px-8 py-4 rounded-full font-bold text-lg shadow-xl hover:shadow-2xl hover:bg-gray-50 transition-all transform hover:-translate-y-1 flex items-center gap-3 mx-auto"
                >
                    Ver Lojas
                    <Map className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                </button>
            </div>
        </section>
    );
}
