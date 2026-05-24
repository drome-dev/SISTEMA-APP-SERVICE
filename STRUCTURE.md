# Estrutura do Projeto — Sistema App-Service

## Visão geral

Aplicativo mobile-first para gestão de serviços de limpeza e inspeção com checklists, QR codes, histórico de serviços e painel administrativo.

- **Frontend:** React + TypeScript + Vite
- **Estilo:** Tailwind CSS + shadcn/ui
- **Dados:** Supabase
- **Autenticação:** fluxo customizado com `localStorage` e consulta à tabela `profiles`

## Estrutura de diretórios

```
.
├── public/                          # Assets estáticos, manifest, PWA
├── supabase/
│   ├── config.toml                  # Configuração do Supabase local
│   └── migrations/                  # Migrations SQL
├── src/
│   ├── components/
│   │   ├── ui/                      # Componentes shadcn/ui
│   │   ├── MobileLayout.tsx         # Layout principal com header/footer/nav
│   │   ├── NavLink.tsx              # Link de navegação estilizado
│   │   ├── QRScanner.tsx            # Leitor de QR code
│   │   └── StatCard.tsx             # Card de estatística
│   ├── contexts/
│   │   ├── AuthContext.tsx          # Sessão customizada e role atual
│   │   └── DataContext.tsx          # CRUD de checklists, locais, serviços e templates
│   ├── hooks/
│   │   ├── use-mobile.tsx           # Detecção de mobile
│   │   └── use-toast.ts              # Notificações
│   ├── integrations/supabase/
│   │   ├── client.ts                # Cliente Supabase
│   │   └── types.ts                 # Tipos gerados
│   ├── lib/
│   │   └── utils.ts                 # Utilitários
│   ├── pages/
│   │   ├── Index.tsx                # Redireciona para login ou área do usuário
│   │   ├── Login.tsx                # Tela de autenticação customizada
│   │   ├── NotFound.tsx             # 404
│   │   ├── admin/
│   │   │   ├── AdminChecklists.tsx  # CRUD de checklists
│   │   │   ├── AdminDashboard.tsx   # Dashboard administrativo
│   │   │   ├── AdminLocations.tsx   # CRUD de locais
│   │   │   └── AdminUsers.tsx       # Gerenciamento de usuários
│   │   └── user/
│   │       ├── UserNewService.tsx   # Início de serviços e leitura de QR
│   │       └── UserServices.tsx     # Histórico e detalhes de serviços
│   ├── test/
│   │   ├── example.test.ts
│   │   └── setup.ts
│   ├── App.tsx                      # Rotas e providers
│   ├── App.css                      # Estilos globais
│   ├── index.css                    # Tailwind directives
│   └── main.tsx                     # Entry point
├── .env                             # Variáveis do Supabase
├── package.json
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── eslint.config.js
└── vitest.config.ts
```

## Autenticação

- A aplicação **não usa o Supabase Auth** diretamente.
- O login do colaborador consulta a tabela `profiles` pelo telefone.
- O login do administrador consulta `profiles` por nome ou telefone e compara a senha informada.
- O usuário autenticado é persistido em `localStorage` em `app_user`.
- O estado de role é lido de `AuthContext` e usado para habilitar rotas administrativas.

## Banco de dados

As migrations em `supabase/migrations` definem as tabelas principais e o esquema de dados utilizado pela aplicação.

### Tabelas principais

| Tabela                  | Descrição                                |
| ----------------------- | ---------------------------------------- |
| `profiles`              | Usuários e metadados de autenticação     |
| `user_roles`            | Papéis por usuário                       |
| `checklists`            | Modelos de checklist                     |
| `checklist_spaces`      | Setores de um checklist                  |
| `checklist_items`       | Itens de cada setor                      |
| `locations`             | Locais com código QR                     |
| `services`              | Serviços iniciados e concluídos          |
| `service_issue_reports` | Ocorrências registradas em serviços      |
| `space_templates`       | Reutilização de setores entre checklists |

## Fluxos principais

### Admin

1. Gerencia checklists, setores e itens.
2. Cria modelos reutilizáveis de setores.
3. Administra locais e QR codes.
4. Visualiza dashboard com métricas.
5. Gerencia usuários.

### Colaborador

1. Faz login com telefone.
2. Escaneia o QR code do local.
3. Inicia serviço e preenche o checklist.
4. Finaliza o serviço.
5. Consulta o histórico diário.

## Tecnologias

- React 18 + TypeScript
- Vite 6
- Tailwind CSS 3
- shadcn/ui
- Recharts
- html5-qrcode
- html2canvas
- Sonner
- Lucide React
