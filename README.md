<div align="center">
  <img src="./public/readme-cover.svg" alt="Assenso — controle inteligente de assinaturas" width="100%" />
</div>

<h1 align="center">Assenso</h1>

<div align="center">
  <strong>Controle suas assinaturas. Entenda seus gastos. Renove com consciência.</strong>
  <br />
  <sub>Um painel local-first para transformar cobranças recorrentes em decisões financeiras claras.</sub>
</div>

<br />

<div align="center">
  <a href="https://github.com/devfreitasy/Assenso/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/devfreitasy/Assenso?style=flat-square&color=0a0a0a" /></a>
  <a href="https://github.com/devfreitasy/Assenso/network/members"><img alt="GitHub forks" src="https://img.shields.io/github/forks/devfreitasy/Assenso?style=flat-square&color=0a0a0a" /></a>
  <a href="https://github.com/devfreitasy/Assenso/issues"><img alt="GitHub issues" src="https://img.shields.io/github/issues/devfreitasy/Assenso?style=flat-square&color=0a0a0a" /></a>
  <a href="https://github.com/devfreitasy/Assenso/actions/workflows/quality.yml"><img alt="Quality" src="https://img.shields.io/github/actions/workflow/status/devfreitasy/Assenso/quality.yml?branch=main&style=flat-square&label=quality&color=0a0a0a" /></a>
  <a href="./LICENSE"><img alt="Licença MIT" src="https://img.shields.io/badge/license-MIT-0a0a0a?style=flat-square" /></a>
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-0a0a0a?style=flat-square&logo=nextdotjs&logoColor=white" />
  <img alt="React 19" src="https://img.shields.io/badge/React-19-0a0a0a?style=flat-square&logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.9-0a0a0a?style=flat-square&logo=typescript&logoColor=white" />
</div>

<div align="center">
  <a href="https://assenso-painel.iagofreitasshorts2.chatgpt.site"><strong>Ver demonstração</strong></a>&nbsp;&nbsp;•&nbsp;&nbsp;
  <a href="#-sobre-o-projeto">Sobre</a>&nbsp;&nbsp;•&nbsp;&nbsp;
  <a href="#-funcionalidades">Funcionalidades</a>&nbsp;&nbsp;•&nbsp;&nbsp;
  <a href="#-como-executar">Instalação</a>&nbsp;&nbsp;•&nbsp;&nbsp;
  <a href="#-privacidade-e-dados">Privacidade</a>&nbsp;&nbsp;•&nbsp;&nbsp;
  <a href="#-como-contribuir">Contribuição</a>
</div>

---

## ✦ Sobre o projeto

O **Assenso** centraliza assinaturas e cobranças recorrentes em uma interface limpa, responsiva e orientada a decisões. Além de mostrar quanto cada serviço custa, o painel normaliza cobranças mensais e anuais, converte valores entre moedas e ajuda a identificar renovações próximas, aumentos de preço e oportunidades de economia.

O projeto segue uma abordagem **local-first**: assinaturas, preferências, foto de perfil e histórico permanecem no navegador. Não é necessário criar conta, configurar banco de dados ou enviar informações financeiras para um servidor da aplicação.

### Por que usar o Assenso?

| Clareza financeira | Decisões no prazo | Privacidade por padrão |
| :--- | :--- | :--- |
| Consolide custos mensais, projeções anuais e orçamento em uma única visão. | Receba contexto para manter ou cancelar antes da próxima cobrança. | Seus dados pessoais ficam no `localStorage` do navegador. |

## ◫ Interface

<div align="center">
  <a href="https://assenso-painel.iagofreitasshorts2.chatgpt.site">
    <img src="./public/screenshots/dashboard-desktop.png" alt="Dashboard do Assenso em tema claro" width="100%" />
  </a>
</div>

<br />

<div align="center">
  <img src="./public/screenshots/dashboard-dark.png" alt="Dashboard do Assenso em tema escuro" width="72%" />
  <img src="./public/screenshots/dashboard-mobile.png" alt="Dashboard do Assenso em dispositivo móvel" width="22%" />
</div>

<div align="center">
  <sub>Tema claro, tema escuro e experiência responsiva.</sub>
</div>

## ◈ Funcionalidades

### Gestão de assinaturas

- cadastro, edição, exclusão e visualização detalhada;
- busca por nome, filtros por status e ordenação por data, nome ou valor;
- frequências mensal e anual, com equivalência mensal automática;
- categorias, métodos de pagamento e lembretes configuráveis;
- identificação automática de categoria, domínio e logo para serviços conhecidos;
- histórico de alterações de preço preservado a cada edição.

### Inteligência financeira

- visão consolidada do gasto mensal e da projeção anual;
- orçamento mensal com barra de progresso e saldo disponível;
- destaque da assinatura de maior custo e da economia planejada;
- gráfico de evolução de gastos;
- suporte a **BRL, USD, EUR, GBP, JPY, CAD, AUD e CHF**;
- conversão cambial automática com atualização periódica e fallback em cache.

### Renovação e portabilidade

- central de lembretes para cobranças nos próximos 30 dias;
- registro de decisão entre manter ou não renovar;
- exportação das cobranças ativas para calendário em formato `.ics`;
- backup completo e restauração por arquivo `.json`;
- exclusão segura dos dados armazenados localmente.

### Experiência

- layout responsivo para desktop, tablet e celular;
- temas claro e escuro;
- foto e nome de perfil personalizados;
- feedback visual por notificações e ações reversíveis;
- ferramentas WebMCP opcionais para listar, criar e registrar decisões de renovação em navegadores compatíveis.

## ⟡ Como funciona

```mermaid
flowchart LR
    U[Usuário] --> UI[Dashboard React]
    UI <--> LS[(localStorage)]
    UI --> FX[Frankfurter API<br/>cotações públicas]
    UI --> LG[Catálogo de logos<br/>e favicons]
    LS --> BK[Backup JSON]
    UI --> CAL[Calendário ICS]
    MCP[WebMCP opcional] --> UI

    classDef core fill:#0a0a0a,color:#ffffff,stroke:#0a0a0a;
    classDef local fill:#f3f3ef,color:#0a0a0a,stroke:#c9c9c2;
    class UI core;
    class LS,BK,CAL local;
```

O câmbio é consultado na [Frankfurter API](https://frankfurter.dev/). Se a atualização não estiver disponível, o Assenso mantém a última cotação válida salva no navegador, evitando interromper a experiência.

## ⚙ Stack

| Camada | Tecnologias |
| :--- | :--- |
| Interface | React 19, Next.js 16, Vinext e Vite |
| Linguagem | TypeScript 5.9 |
| Estilos | Tailwind CSS 4 e shadcn/ui |
| Formulários | React Hook Form e Zod |
| Visualização | Recharts |
| Ícones e feedback | Lucide React e Sonner |
| Persistência | Web Storage API (`localStorage`) |
| Runtime de produção | Cloudflare Workers via Wrangler |

## 🚀 Como executar

### Pré-requisitos

- [Node.js](https://nodejs.org/) **22.13.0 ou superior**;
- [pnpm](https://pnpm.io/) **11.25.0** — a versão está fixada no `packageManager` do projeto;
- Git.

### Instalação

```bash
git clone https://github.com/devfreitasy/Assenso.git
cd Assenso
corepack enable
pnpm install
pnpm dev
```

Abra no navegador o endereço exibido no terminal.

### Build de produção

```bash
pnpm build
pnpm start
```

### Comandos disponíveis

| Comando | Descrição |
| :--- | :--- |
| `pnpm dev` | inicia o ambiente local de desenvolvimento |
| `pnpm build` | gera e valida a versão otimizada de produção |
| `pnpm start` | executa localmente o bundle gerado para o Cloudflare Workers |
| `pnpm lint` | analisa o projeto com ESLint |
| `pnpm db:generate` | gera artefatos Drizzle quando um schema D1 for adotado |

> [!NOTE]
> O funcionamento atual do Assenso não depende de variáveis de ambiente nem de banco de dados. A estrutura Drizzle/D1 presente no repositório é opcional e está preparada para futuras integrações.

## 🗂 Estrutura do projeto

```text
Assenso/
├── app/
│   ├── page.tsx          # dashboard, regras de negócio e persistência local
│   ├── layout.tsx        # metadados e estrutura raiz
│   └── globals.css       # design system, temas e responsividade
├── components/ui/        # componentes reutilizáveis da interface
├── public/               # favicon e recursos visuais
├── db/                   # base opcional para integração com Cloudflare D1
├── examples/d1/          # exemplo de schema e rota usando D1
├── build/                # integração do Vinext com o ambiente de hosting
├── scripts/              # instalação, execução e build verificado
├── drizzle.config.ts     # configuração do Drizzle Kit
├── vite.config.ts        # pipeline Vite/Vinext/Cloudflare
└── package.json          # dependências e scripts do projeto
```

## 🔒 Privacidade e dados

O Assenso foi desenhado para operar sem backend próprio:

- assinaturas, perfil, preferências, orçamento e históricos ficam no `localStorage`;
- não há autenticação, telemetria ou banco de dados ativo na configuração atual;
- a rede é utilizada para buscar cotações públicas e recursos visuais de serviços;
- o backup exportado inclui os dados do perfil e das assinaturas para permitir uma restauração completa;
- limpar os dados do site no navegador remove as informações locais — exporte um backup antes se quiser preservá-las.

Nenhum número de cartão, credencial bancária ou dado de pagamento sensível é solicitado pelo painel. O campo de pagamento registra apenas uma descrição, como “Cartão de crédito” ou “Pix”.

## 🤝 Como contribuir

Contribuições são bem-vindas. Para propor uma melhoria:

1. faça um fork do repositório;
2. crie uma branch descritiva: `git switch -c feat/minha-melhoria`;
3. implemente a mudança e execute `pnpm lint` e `pnpm build`;
4. registre um commit objetivo;
5. envie a branch e abra um Pull Request com contexto e evidências visuais quando aplicável.

Leia o [guia de contribuição](CONTRIBUTING.md) antes de começar. Para relatar problemas ou sugerir funcionalidades, utilize as [Issues](https://github.com/devfreitasy/Assenso/issues). Vulnerabilidades devem seguir a [política de segurança](SECURITY.md).

## 📄 Licença

Distribuído sob a licença MIT. Consulte o arquivo [LICENSE](LICENSE) para os termos completos.

As mudanças de cada versão estão registradas no [CHANGELOG](CHANGELOG.md).

## 👤 Autor

Desenvolvido por **Iago Freitas**.

<div align="center">
  <br />
  <a href="https://github.com/devfreitasy/Assenso">
    <img alt="Assenso" src="https://img.shields.io/badge/ASSENSO-organize%20hoje%2C%20decida%20melhor-0a0a0a?style=for-the-badge" />
  </a>
  <br /><br />
  <sub>Se o Assenso foi útil para você, considere deixar uma ⭐ no repositório.</sub>
</div>
