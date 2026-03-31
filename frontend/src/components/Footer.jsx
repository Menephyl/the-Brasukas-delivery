import { Link } from 'wouter';
import { Facebook, Instagram, Twitter, Bike } from 'lucide-react';
import { useDevModal } from '../context/useDevModal';

const DESCUBRA_LINKS = [
  { label: 'Cadastre sua loja', href: '/store-dashboard' },
  { label: 'Seja entregador', href: '/entregador' },
  { label: 'Cidades atendidas', modal: 'Cidades atendidas' },
  { label: 'Sobre nós', modal: 'Sobre nós' },
];

const AJUDA_LINKS = [
  { label: 'Central de Ajuda', modal: 'Central de Ajuda' },
  { label: 'Termos de Uso', modal: 'Termos de Uso' },
  { label: 'Política de Privacidade', modal: 'Política de Privacidade' },
  { label: 'Contato', modal: 'Contato' },
];

export default function Footer() {
    const { openDevModal } = useDevModal();

    return (
        <footer className="bg-[#0c0c0c] border-t border-white/5 pt-16 pb-8 transition-colors duration-200">
            <div className="container mx-auto px-4 max-w-7xl">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-16">

                    {/* Logo & Description */}
                    <div className="col-span-1 md:col-span-1 space-y-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-[#10b981] rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-green-500/20">
                                <Bike className="w-6 h-6 fill-current" />
                            </div>
                            <span className="text-2xl font-black tracking-tight text-white">
                                Brazukas
                            </span>
                        </div>
                        <p className="text-[15px] text-gray-400 leading-relaxed max-w-xs">
                            A melhor plataforma de delivery da fronteira. Conectando você aos melhores sabores de Ciudad del Este.
                        </p>
                        <div className="flex gap-3">
                            {[
                                { icon: <Instagram className="w-5 h-5" />, name: 'Instagram' },
                                { icon: <Facebook className="w-5 h-5" />, name: 'Facebook' },
                                { icon: <Twitter className="w-5 h-5" />, name: 'Twitter' }
                            ].map((social) => (
                                <button
                                    key={social.name}
                                    onClick={() => openDevModal(social.name)}
                                    className="w-10 h-10 bg-gray-900/50 border border-gray-800 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-800 hover:-translate-y-1 transition-all"
                                >
                                    {social.icon}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Discover Column */}
                    <div>
                        <h4 className="text-lg font-bold text-white mb-6">Descubra</h4>
                        <ul className="space-y-4 text-[15px] text-gray-400">
                            {DESCUBRA_LINKS.map((item) => (
                                <li key={item.label}>
                                    {item.href ? (
                                        <Link
                                            href={item.href}
                                            className="hover:text-[#10b981] transition-colors text-left block"
                                        >
                                            {item.label}
                                        </Link>
                                    ) : (
                                        <button
                                            onClick={() => openDevModal(item.modal)}
                                            className="hover:text-[#10b981] transition-colors text-left"
                                        >
                                            {item.label}
                                        </button>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Help Column */}
                    <div>
                        <h4 className="text-lg font-bold text-white mb-6">Ajuda</h4>
                        <ul className="space-y-4 text-[15px] text-gray-400">
                            {AJUDA_LINKS.map((item) => (
                                <li key={item.label}>
                                    <button
                                        onClick={() => openDevModal(item.modal)}
                                        className="hover:text-[#10b981] transition-colors text-left"
                                    >
                                        {item.label}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>

                </div>

                {/* Bottom Bar */}
                <div className="pt-8 border-t border-gray-900 flex flex-col md:flex-row items-center justify-between text-[13px] text-gray-500 gap-4">
                    <p>© 2024 Brazukas Delivery. Todos os direitos reservados.</p>
                    <div className="flex items-center gap-1.5 font-medium">
                        Feito com <span className="text-green-500 animate-pulse">💚</span> na fronteira.
                    </div>
                </div>
            </div>
        </footer>
    );
}
