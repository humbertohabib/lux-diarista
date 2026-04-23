# Lux Diarista

MVP em português (pt-BR) para conectar clientes e diaristas em Suzano (SP), com foco em validação rápida do modelo de negócio.

## O que este MVP entrega

- Landing page com proposta de valor e perfis em destaque
- Cadastro e login simples para cliente, diarista e admin
- Busca de diaristas por cidade e bairro
- Perfil da diarista com foto, valor da diária, disponibilidade e avaliações
- Agendamento de serviço com data, horário, tipo de limpeza e observações
- Link direto para contato via WhatsApp
- Histórico de serviços do cliente
- Gestão de pedidos na área da diarista
- Painel administrativo com aprovação de cadastros, bloqueio de usuários e visão operacional

## Stack

- Node.js
- Express
- EJS
- CSS responsivo
- Dados em memória para simplificar a primeira versão

## Observação importante

Este projeto usa armazenamento em memória. Isso significa que dados cadastrados durante o uso são perdidos ao reiniciar o servidor ou redeployar no Render. Para a próxima etapa, o caminho natural é migrar para PostgreSQL.

## Executar localmente

```bash
npm install
npm start
```

Abra `http://localhost:10000`.

## Acessos de demonstração

- Cliente: `11987654321`
- Diarista: `11990001111`
- Admin: `11999990000`

## Deploy no Render

O projeto já inclui `render.yaml`, então você pode:

1. Subir este repositório no GitHub
2. Criar um novo Web Service no Render apontando para o repositório
3. Confirmar os comandos padrão:
   `npm install`
   `npm start`

## Estrutura principal

- `server.js`: inicialização do servidor
- `src/app.js`: rotas e regras da aplicação
- `src/data/store.js`: base em memória com dados iniciais
- `views/`: páginas EJS
- `public/css/styles.css`: identidade visual do MVP

## Próximos passos sugeridos

- Autenticação com senha e recuperação de acesso
- Banco PostgreSQL
- Upload real de foto
- Notificações
- Pagamentos
- Geolocalização e raio de atendimento
