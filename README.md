# Barke Tech

## Publicar na Vercel

1. Extraia o ZIP. A pasta que contém `package.json` é a raiz do projeto.
2. No terminal, abra essa pasta e execute `npx vercel --prod`. Na primeira vez, entre na sua conta e autorize a criação ou seleção do projeto. Aceite o preset Next.js e a pasta atual (`.`).
3. Pelo painel, também é possível enviar os arquivos extraídos para um repositório Git e usar **Add New → Project → Import**. Selecione a raiz, o preset **Next.js**, Node **24.x** e clique em **Deploy**.

A configuração de instalação e compilação está em `vercel.json`. Os contatos funcionam desde o primeiro deploy. Para usar domínio próprio, adicione-o ao projeto na Vercel e, se necessário, defina `NEXT_PUBLIC_SITE_URL` com a URL canônica e faça um novo deploy.

## Conteúdo e contato

A raiz abre em português, com inglês e espanhol disponíveis. Os sete sites estão em `src/content/projects.ts`. As capas em `public/projects` foram preparadas com imagens das próprias páginas. Os nomes, e-mails e números de Thiago e Lucas estão em `src/lib/config.ts`.

O visitante escolhe o assunto, pode escrever uma mensagem e abre o WhatsApp ou o aplicativo de e-mail do sócio escolhido. O envio é concluído no aplicativo escolhido. A prévia visual é gratuita e o prazo é combinado com os sócios conforme a agenda.

## Desenvolvimento

Use Node 24 e pnpm. Execute `pnpm install --frozen-lockfile` e `pnpm dev`. Para produção local, execute `pnpm build` e `pnpm start`.

Com o servidor local rodando, execute `pnpm exec playwright install chromium` e `pnpm test:e2e`. Para usar outro Chromium, defina `CHROMIUM_PATH` com o caminho do executável. Para outra porta, defina `TEST_BASE_URL`.
