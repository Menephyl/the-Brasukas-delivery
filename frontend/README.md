# Brazukas Delivery - Frontend 🎨

A interface moderna e responsiva do ecossistema de delivery **Brazukas**, projetada para oferecer a melhor experiência de usuário em Ciudad del Este (Paraguai). Desenvolvida com as tecnologias mais recentes do mercado para performance e interatividade.

---

## 🛠 Tecnologias & Stack

O frontend foi construído com foco em velocidade de carregamento e interface premium.

- **Framework:** [React 19](https://react.dev/) com [Vite](https://vitejs.dev/) para um build ultra-rápido.
- **Estilização:** [Tailwind CSS 4](https://tailwindcss.com/) para um design system moderno e utilitário.
- **Animações:** [Framer Motion](https://www.framer.com/motion/) para transições suaves e micro-interações.
- **Gerenciamento de Estado:** [Zustand](https://zustand-demo.pmnd.rs/) para um estado global leve e performático (ex: Carrinho).
- **Roteamento:** [Wouter](https://github.com/molefrog/wouter) para uma navegação minimalista e eficiente.
- **Comunicação API:** [Axios](https://axios-http.com/) com interceptors para tratamento de tokens.
- **Real-time:** [Socket.io-client](https://socket.io/) para atualizações de pedidos em tempo real.
- **Ícones:** [Lucide React](https://lucide.dev/) para um set de ícones consistente.
- **Feedback Visual:** [React Hot Toast](https://react-hot-toast.com/) para notificações elegantes.

---

## ✨ Funcionalidades do Lado do Cliente

### 🛍 Experiência de Compra
- Navegação por categorias (Restaurantes, Mercados, Farmácias, Bebidas e Sobremesas).
- Busca dinâmica de lojas e produtos.
- Carrinho de compras lateral (Sidebar) persistente.
- Finalização de pedido com integração de pagamento (Modais de PIX).

### 👥 Área do Usuário
- Autenticação completa: Login, Cadastro e Google OAuth.
- Perfil do usuário com histórico de endereços e pedidos.
- Acompanhamento de pedidos em tempo real com mudanças de status automáticas.

### 🏪 Painéis Especializados
- **Painel do Lojista:** Dashboard de vendas, gestão de produtos e status de pedidos.
- **Painel do Entregador:** Visualização de rotas e gestão de entregas disponíveis.
- **Painel Admin:** Fluxo de aprovação de novas lojas no marketplace.

---

## 📁 Estrutura de Pastas

```text
src/
├── assets/         # Imagens, logotipos e recursos estáticos
├── components/     # Componentes compartilhados (Buttons, Modals, Cards)
├── context/        # Contextos do React para estados específicos
├── hooks/          # Hooks customizados para lógica reutilizável
├── lib/            # Configurações de bibliotecas (Axios, Socket.io)
├── pages/          # Páginas principais da aplicação
├── store/          # Stores do Zustand (Cart, UI state)
├── store-panel/    # Componentes e lógica específica do painel do lojista
└── utils/          # Funções de formatação e helpers (Moeda, Datas)
```

---

## 🚀 Como Iniciar

1. **Instalação:**
   ```bash
   npm install
   ```

2. **Configuração:**
   Crie um arquivo `.env` baseado no `.env.example`. Certifique-se de apontar para a URL correta do backend:
   ```env
   VITE_API_URL=http://localhost:5000/api
   VITE_SOCKET_URL=http://localhost:5000
   VITE_GOOGLE_CLIENT_ID=seu_id_aqui
   ```

3. **Iniciando o Desenvolvimento:**
   ```bash
   npm run dev
   ```

4. **Build para Produção:**
   ```bash
   npm run build
   ```

---

## 🧪 Qualidade & Testes

Mantemos o código limpo e funcional com:

```bash
# Executar testes unitários (Vitest)
npm test

# Linting e verificação de erros
npm run lint
```

---

## ❓ Q&A - Perguntas Frequentes (Frontend)

**1. Por que usamos Wouter em vez de React Router?**  
O Wouter é muito mais leve (cerca de 2kb) e oferece uma API baseada em hooks que se adapta perfeitamente ao tamanho e complexidade do Brazukas, sem o overhead de bibliotecas maiores.

**2. Como o carrinho é persistido entre sessões?**  
Utilizamos o Zustand com o middleware `persist`, que sincroniza automaticamente o estado do carrinho com o `localStorage` do navegador.

**3. O site é responsivo para dispositivos móveis?**  
Sim! Toda a interface foi construída com a abordagem *Mobile-First* do Tailwind CSS, garantindo que usuários de celular tenham uma experiência de "app nativo".

**4. Como funcionam as atualizações em tempo real?**  
Ao fazer login, o frontend estabelece uma conexão WebSocket. Quando o backend emite um evento (ex: `order_status_updated`), o hook do Socket captura a mudança e atualiza a UI instantaneamente sem precisar de refresh.

**5. Como as cores e temas são gerenciados?**  
Utilizamos as novas variáveis CSS do Tailwind 4, permitindo que o design seja consistente em todos os componentes e permitindo fácil customização futura (ex: Dark Mode).

---

> **Nota:** Para o funcionamento pleno, este frontend depende do [Brazukas Backend](../backend).
