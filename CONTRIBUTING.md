# Contribuindo com o Assenso

Obrigado pelo interesse em melhorar o Assenso. Correções, sugestões de experiência e novas ideias são bem-vindas.

## Antes de começar

- procure uma issue existente antes de abrir outra;
- para mudanças maiores, abra uma discussão ou issue antes da implementação;
- mantenha cada Pull Request focado em um único objetivo;
- nunca inclua dados pessoais, credenciais ou arquivos `.env`.

## Ambiente local

Requisitos: Node.js 22.13 ou superior e pnpm 11.25.0.

```bash
git clone https://github.com/devfreitasy/Assenso.git
cd Assenso
corepack enable
pnpm install
pnpm dev
```

## Fluxo de contribuição

1. Faça um fork e crie uma branch a partir de `main`.
2. Use um nome descritivo, como `feat/filtro-por-categoria` ou `fix/calculo-anual`.
3. Implemente a mudança respeitando o padrão visual e a abordagem local-first.
4. Execute as verificações locais.

```bash
pnpm lint
pnpm build
```

5. Escreva commits objetivos e abra um Pull Request usando o template do projeto.

## Padrões esperados

- TypeScript com tipos explícitos quando melhorarem a leitura;
- componentes acessíveis e utilizáveis por teclado;
- interface responsiva e consistente nos temas claro e escuro;
- nenhuma coleta de dados pessoais ou dependência de backend sem discussão prévia;
- atualização da documentação quando o comportamento público mudar.

Ao participar, você concorda em seguir o [Código de Conduta](CODE_OF_CONDUCT.md).
