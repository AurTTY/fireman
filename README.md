# Bombeiros Civis - Sistema de Gestão

Sistema completo para gestão de bombeiros civis com Next.js 15+ (App Router) e MongoDB Atlas.

## Funcionalidades

- **Autenticação**: JWT, bcrypt, 3 perfis (ADMIN, SUPERVISOR, BOMBEIRO)
- **Rondas**: Início/fim com cronômetro, validações de tempo, setor obrigatório
- **Checklists**: Por equipe e tipo, status OK/ATENÇÃO/PROBLEMA
- **Materiais**: Controle de estoque, validade, alertas automáticos
- **Registros Técnicos**: Ocorrências com foto obrigatória
- **Relatórios**: Diário, semanal, desempenho (PDF/Excel)
- **Dashboard**: Cards em tempo real, gráficos, alertas

## Pré-requisitos

- Node.js 18+
- MongoDB Atlas (ou MongoDB local)

## Instalação

```bash
cd bombeiros-civis
npm install
cp .env.example .env.local
# Edite .env.local com suas credenciais MongoDB
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000)

## Variáveis de Ambiente

```env
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/bombeiros?appName=bomber
JWT_SECRET=sua-chave-secreta-jwt
NEXTAUTH_URL=http://localhost:3000
```

## Primeiro Acesso

1. Acesse `/register` e crie a primeira conta (será **ADMIN** automaticamente)
2. Faça login em `/login`
3. Cadastre demais usuários em **Usuários** (ADMIN)

## Equipes

| Equipe | Checklists Permitidos |
|--------|----------------------|
| Luiz Felipe & Eliada | extintor, bomba, hidrante |
| Erica & Erick França | mangueira, alarme, luminaria, sprinkler |

## Scripts

```bash
npm run dev      # Desenvolvimento
npm run build    # Build produção
npm run start    # Servidor produção
npm run lint     # ESLint
npm run test     # Testes Vitest
```

## Deploy na Vercel

1. Conecte o repositório na Vercel
2. Configure as variáveis de ambiente
3. Libere IP `0.0.0.0/0` no MongoDB Atlas (Network Access)
4. Deploy automático

## Estrutura

```
src/
├── actions/       # Server Actions (mutations)
├── app/           # App Router (pages + API routes)
├── components/    # Componentes React reutilizáveis
├── lib/           # Utilitários, auth, validações
├── models/        # Schemas Mongoose
└── types/         # TypeScript types
```

## Tecnologias

- Next.js 16 + App Router
- TypeScript
- MongoDB + Mongoose
- Tailwind CSS 4
- Recharts (gráficos)
- jsPDF + xlsx (exportação)
- Vitest (testes)
