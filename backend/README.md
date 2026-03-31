# Brazukas Delivery - Backend 🚀

O coração do sistema de delivery **Brazukas**, focado no mercado de Ciudad del Este (Paraguai). Esta API robusta gerencia desde a autenticação de usuários até o rastreamento em tempo real de pedidos e integrações de pagamento via PIX.

---

## 🛠 Tecnologias & Arquitetura

A aplicação segue uma arquitetura modular, focada em escalabilidade e facilidade de manutenção.

- **Runtime:** Node.js (v18+) com suporte nativo a ES Modules.
- **Framework:** [Express.js](https://expressjs.com/) para roteamento e middlewares.
- **Banco de Dados:** MongoDB (Atlas) utilizando [Mongoose](https://mongoosejs.com/) para modelagem de dados.
- **Real-time:** [Socket.io](https://socket.io/) para notificações instantâneas e rastreamento.
- **Autenticação:** JWT (JSON Web Tokens) com suporte a roles (Admin, Store, Delivery, Customer).
- **Segurança:** 
    - [Helmet](https://helmetjs.github.io/) (Headers de segurança)
    - [Express Rate Limit](https://www.npmjs.com/package/express-rate-limit) (Proteção contra ataques de força bruta/DoS)
    - [BCrypt.js](https://www.npmjs.com/package/bcryptjs) (Hash de senhas)
- **Mensageria:** Nodemailer / SendGrid / Firebase para comunicações.
- **Testes:** [Vitest](https://vitest.dev/) para suíte de testes unitários e de integração.

---

## ✨ Funcionalidades Principais

### 🔐 Autenticação & Usuários
- Login e Cadastro (E-mail/Senha + Google Auth).
- Recuperação de senha via e-mail.
- Perfis diferenciados: Cliente, Lojista, Entregador e Administrador.

### 🏪 Gerenciamento de Lojas
- Registro de novas lojas com fluxo de aprovação via Admin.
- Dashboard completo para lojistas: vendas diárias, histórico e status.
- Configurações de horários, categorias e logística própria.

### 📦 Catálogo de Produtos
- Gestão completa de produtos (CRUD).
- Suporte a variações (tamanho, cor, adicionais) e modificadores.
- Categorização inteligente.

### 🛒 Carrinho & Pedidos
- Persistência de carrinho no backend.
- Fluxo completo de pedido: Pendente → Em Preparo → Em Rota → Entregue → Concluído.
- Atualização em tempo real via WebSockets.

### 💳 Pagamentos (PIX)
- Integração com a API **Inovanti iBaaS** para geração de QR Code dinâmico.
- Sistema de Webhooks para confirmação automática de pagamento.
- Possibilidade de marcação manual de pagamento (via Admin/Store).

### 🔔 Notificações & Rastreamento
- Notificações In-app e Push para mudança de status.
- Integração com Google Maps API para cálculo de rotas e rastreamento.

---

## 📁 Estrutura de Pastas

```text
src/
├── config/       # Configurações de DB, e-mail e serviços externos
├── controllers/  # Lógica de recebimento de requisições e resposta
├── middlewares/  # Autenticação, Roles e validações de segurança
├── models/       # Schemas do Mongoose (MongoDB)
├── routes/       # Definição dos endpoints da API
├── services/     # Lógica de negócio e integrações externas (iBaaS, etc.)
├── utils/        # Funções utilitárias e tratador de erros global
└── validators/   # Esquemas de validação de dados (Zod/Joi style)
```

---

## 🚀 Como Iniciar

1. **Instalação:**
   ```bash
   npm install
   ```

2. **Configuração:**
   Crie um arquivo `.env` baseado no `.env.example` e preencha as variáveis necessárias (MongoDB URI, JWT Secret, etc).

3. **Iniciando o Servidor:**
   ```bash
   # Desenvolvimento (com hot-reload)
   npm run dev

   # Produção
   npm start
   ```

4. **Popular o Banco de Dados (Seeds):**
   ```bash
   # Todas as informações (Lojas, Produtos, Usuários de teste)
   npm run seed:all
   ```

---

## 🧪 Testes & Qualidade

Nosso backend preza pela confiabilidade. Para rodar a suíte de testes:

```bash
# Rodar todos os testes
npm test

# Modo watch (desenvolvimento)
npm run test:watch

# Lint e Formatação
npm run lint
npm run format
```

---

## ❓ Q&A - Perguntas Frequentes (QA Mode)

**1. Como é feita a segurança das rotas?**  
Utilizamos um middleware de autenticação que valida o token JWT no header `Authorization`. Além disso, cada rota pode ter restrições de `role` (ex: apenas `admin` pode acessar o painel de aprovação).

**2. O sistema suporta múltiplas moedas (Guarani vs Real)?**  
A estrutura atual é otimizada para Real/Guarani, dado que a iBaaS lida com PIX (Brasil), mas o sistema de preços permite campos flexíveis no banco de dados.

**3. Como as notificações em tempo real funcionam se o usuário estiver offline?**  
O Socket.io gerencia a conexão ativa. Caso o usuário não esteja online, as notificações são persistidas no MongoDB (Model `Notification`) e, opcionalmente, enviadas via e-mail/Firebase Cloud Messaging.

**4. Como depurar problemas de banco de dados?**  
Existem scripts auxiliares na raiz do projeto como `debug-db.js`, `verify-seed.js` e `wait-for-db.js` que ajudam a checar a integridade da conexão e dos dados populados.

**5. Qual a estratégia de tratamento de erros?**  
Utilizamos um `errorHandler` global (middleware) que captura exceções e formata a resposta JSON padrão, garantindo que o cliente sempre receba um erro descritivo sem expor detalhes sensíveis da stack trace em produção.

---

> **Nota:** Este projeto é parte integrante do sistema Brazukas. Para o frontend, consulte o repositório paralelo.