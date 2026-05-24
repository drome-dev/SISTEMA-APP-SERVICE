# Estrutura do Projeto — Sistema App-Service

## Visão Geral

Aplicativo mobile-first para gestão de serviços de limpeza com checklists, QR codes e relatórios.

- **Frontend:** React + TypeScript + Vite
- **Estilo:** Tailwind CSS + shadcn/ui
- **Backend:** Supabase (PostgreSQL, RLS)
- **Autenticação:** Custom auth via `profiles` + `localStorage` (sem Supabase Auth)

---

## Estrutura de Diretórios

```
.
├── public/                          # Assets estáticos (favicon, manifest, PWA)
│
├── supabase/
│   ├── config.toml                  # Configuração do Supabase local
│   └── migrations/                  # Migrations SQL
│       ├── 20260227195846_...sql    # Tabelas base: profiles, user_roles, checklists, locations, services
│       ├── 20260520_add_...sql      # checklist_spaces + checklist_items.type
│       ├── 20260521_add_...sql      # service_issue_reports
│       └── 20260522_add_...sql      # space_templates
│
├── src/
│   ├── components/
│   │   ├── ui/                      # shadcn/ui components
│   │   ├── MobileLayout.tsx         # Layout principal com header, footer, nav
│   │   ├── NavLink.tsx              # Link de navegação estilizado
│   │   ├── QRScanner.tsx            # Leitor de QR code (html5-qrcode)
│   │   └── StatCard.tsx             # Card de estatística
│   │
│   ├── contexts/
│   │   ├── AuthContext.tsx           # Contexto de autenticação custom (login/logout/role)
│   │   └── DataContext.tsx           # Contexto de dados: CRUD checklists, locations, services, etc.
│   │
│   ├── hooks/
│   │   ├── use-mobile.tsx           # Hook para detectar mobile
│   │   └── use-toast.ts             # Hook de toast notifications
│   │
│   ├── integrations/supabase/
│   │   ├── client.ts                # Cliente Supabase (anon key)
│   │   └── types.ts                 # Tipos gerados do banco
│   │
│   ├── lib/
│   │   └── utils.ts                 # Utilitários (cn, etc.)
│   │
│   ├── pages/
│   │   ├── Index.tsx                # Página inicial (redireciona)
│   │   ├── Login.tsx                # Login custom (busca por phone em profiles)
│   │   ├── NotFound.tsx             # 404
│   │   ├── admin/
│   │   │   ├── AdminChecklists.tsx  # CRUD checklists + gerenciamento de modelos de setores
│   │   │   ├── AdminDashboard.tsx   # Dashboard admin com gráficos
│   │   │   ├── AdminLocations.tsx   # CRUD locais
│   │   │   └── AdminUsers.tsx       # CRUD usuários
│   │   └── user/
│   │       ├── UserNewService.tsx   # Iniciar serviço (leitura QR code)
│   │       └── UserServices.tsx     # Listar e finalizar serviços
│   │
│   ├── test/
│   │   ├── example.test.ts
│   │   └── setup.ts
│   │
│   ├── App.tsx                      # Rotas e providers
│   ├── App.css                      # Estilos globais
│   ├── index.css                    # Tailwind directives
│   └── main.tsx                     # Entry point
│
├── .env                             # Variáveis Supabase
├── package.json
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── eslint.config.js
└── vitest.config.ts
```

---

## Banco de Dados (Supabase)

### Tabelas

| Tabela | Descrição |
|--------|-----------|
| `profiles` | Usuários (id, name, phone, role, created_at) |
| `user_roles` | Roles por usuário (user_id, role) — usado apenas pela função `has_role` |
| `checklists` | Modelos de checklist (id, name, created_at) |
| `checklist_spaces` | Setores dentro de um checklist (id, checklist_id, name, sort_order) |
| `checklist_items` | Itens de um setor (id, space_id, text, type, sort_order) |
| `locations` | Locais com QR code (id, name, address, qr_code_start, qr_code_end) |
| `services` | Serviços realizados (id, user_id, location_id, checklist_id, start_time, end_time, checklist_responses, status) |
| `service_issue_reports` | Ocorrências reportadas em serviços (id, service_id, description, photo_url, created_at) |
| `space_templates` | Modelos reutilizáveis de setores (id, name, items JSONB, created_at) |

### RLS (Row Level Security)

- Desativado em `space_templates` (controle via UI — apenas admin tem acesso às páginas de admin)
- Demais tabelas usam policies com `has_role(auth.uid(), 'admin')` — funcionam via Supabase Auth

### Autenticação

- **Não usa** Supabase Auth
- Login busca por `phone` na tabela `profiles`
- Sessão mantida em `localStorage` (`app_user`)
- Controle de role via `profiles.role` (admin/user)

---

## Fluxos Principais

### Admin
1. Gerencia checklists → setores → itens
2. Cria modelos de setores reutilizáveis
3. Gerencia locais com QR codes
4. Visualiza dashboard com métricas
5. Gerencia usuários

### User (prestador)
1. Faz login com telefone
2. Escaneia QR code do local → inicia serviço
3. Preenche checklist do serviço
4. Finaliza serviço
5. Visualiza histórico

---

## Tecnologias

- React 18 + TypeScript
- Vite 6
- Tailwind CSS 4
- shadcn/ui (Radix primitives)
- Recharts (gráficos)
- html5-qrcode (leitor QR)
- html2canvas (exportar imagem)
- Sonner (toast notifications)
- Lucide React (ícones)
