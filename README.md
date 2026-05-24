# APP Service

## Visão geral

O **APP Service** é um aplicativo mobile-first para gestão de serviços de limpeza e inspeção, com foco em:

- login por telefone para colaboradores;
- leitura de QR code para iniciar serviços;
- preenchimento de checklists por setor;
- registro de ocorrências e fotos;
- histórico de serviços concluídos;
- painel administrativo para gestão de checklists, locais, usuários e modelos reutilizáveis.

A interface é construída com **React + TypeScript + Vite**, estilizada com **Tailwind CSS** e componentes **shadcn/ui**.

## Principais funcionalidades

### Colaborador

- login com telefone cadastrado;
- escaneamento de QR code do local;
- início e finalização de serviço;
- preenchimento do checklist do serviço;
- visualização do histórico diário e tempo médio de execução;
- registro de ocorrências relacionadas ao serviço.

### Administrador

- dashboard com métricas e visão geral do uso;
- gerenciamento de usuários;
- criação e edição de checklists e setores;
- gerenciamento de locais e QR codes;
- criação de modelos reutilizáveis de setores.

## Arquitetura

- **Frontend:** React, TypeScript, Vite, React Router, Tailwind CSS
- **UI:** shadcn/ui, Radix UI, Recharts, Sonner, Lucide React
- **Backend / dados:** Supabase (`@supabase/supabase-js`)
- **Autenticação:** fluxo customizado com `localStorage` em `src/contexts/AuthContext.tsx`
- **PWA:** manifest e assets em `public/`

A documentação detalhada da estrutura está em [STRUCTURE.md](STRUCTURE.md).

## Como rodar localmente

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar variáveis de ambiente

O projeto já inclui um `.env` com os valores de conexão do Supabase. Se quiser reutilizar o mesmo ambiente, basta manter o arquivo.

Variáveis esperadas:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_SUPABASE_PROJECT_ID`

### 3. Iniciar o servidor de desenvolvimento

```bash
npm run dev
```

A aplicação ficará disponível em `http://localhost:5173`.

## Scripts disponíveis

```bash
npm run dev
npm run build
npm run preview
npm run test
npm run lint
```

## Fluxo de autenticação

A autenticação não usa o `Supabase Auth` diretamente. O fluxo atual é:

1. o usuário informa telefone ou credenciais de admin na tela de login;
2. o app consulta a tabela `profiles` no Supabase;
3. o contexto de autenticação grava o usuário em `localStorage` via `app_user`.

As rotas principais são:

- `/` → redireciona para a tela de login
- `/admin` → dashboard administrativo
- `/admin/users` → usuários
- `/admin/checklists` → checklists
- `/admin/locations` → locais
- `/user` → histórico de serviços
- `/user/new-service` → início de novo serviço

## Banco de dados

A pasta `supabase/migrations` contém as migrations do projeto, incluindo:

- `profiles`, `user_roles`, `checklists`, `checklist_spaces`, `checklist_items`
- `locations`
- `services`
- `service_issue_reports`
- `space_templates`

O cliente Supabase é gerado em `src/integrations/supabase/client.ts` e os tipos em `src/integrations/supabase/types.ts`.

## Observações importantes

- O app salva a sessão no `localStorage`, então o login persiste no navegador.
- O fluxo do QR code e o estado dos serviços são lidos/atualizados com o contexto de dados em `src/contexts/DataContext.tsx`.
- O README base de template do Lovable foi substituído por uma documentação alinhada ao comportamento atual do projeto.

## Suporte

Se precisar atualizar a documentação novamente, altere o README e/ou o [STRUCTURE.md](STRUCTURE.md) e envie as mudanças para o GitHub.
