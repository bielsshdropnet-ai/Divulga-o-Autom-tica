# DROPNET — Divulgação automática

## O que este projeto faz
Painel estático para GitHub Pages com login Supabase, cadastro de destinos Telegram, envio de mensagem de teste grátis e histórico. O bot do Telegram precisa ser administrador dos canais/grupos e ter permissão para publicar.

## Limite importante do WhatsApp
A API oficial padrão do WhatsApp Business não permite disparar mensagens livremente para qualquer grupo existente. Este projeto não automatiza grupos WhatsApp. Evite bibliotecas não oficiais/WhatsApp Web automatizado, que podem causar bloqueio da conta. O painel pode ser ampliado com um canal de envio permitido pela Meta, quando aplicável.

## 1. Criar projeto Supabase
1. Crie um projeto em https://supabase.com/.
2. Em SQL Editor, execute `supabase/schema.sql`.
3. Em Authentication > Users, crie seu usuário administrador.
4. Em Project Settings > API, copie Project URL e anon/public key.
5. Copie `config.example.js` para `config.js` e preencha as duas informações. A chave `anon` é pública; nunca coloque service role ou token do bot no frontend.

## 2. Criar bot Telegram
1. No Telegram, abra `@BotFather` e crie um bot.
2. Adicione o bot ao canal/grupo e dê permissão de administrador para publicar.
3. Guarde o token em segredo.
4. Cadastre no painel o @username do canal público ou o ID numérico do chat.

## 3. Publicar função Supabase
Instale Supabase CLI e faça login:
```bash
supabase login
supabase link --project-ref SEU_PROJECT_REF
supabase functions deploy send-test
supabase secrets set TELEGRAM_BOT_TOKEN=SEU_TOKEN
```
A função também usa os secrets padrão do projeto Supabase.

## 4. GitHub Pages
1. Envie `index.html`, `style.css`, `app.js` e `config.js` para a raiz de um repositório GitHub.
2. Em Settings > Pages, escolha Deploy from a branch, branch `main`, pasta `/root`.
3. Acesse a URL publicada.

## 5. Teste
Entre com o usuário criado no Supabase, cadastre um destino Telegram e envie uma mensagem de teste. Primeiro teste em um canal privado seu.

## Segurança
Ative confirmação de e-mail e use senha forte. Não publique `TELEGRAM_BOT_TOKEN`, `SUPABASE_SERVICE_ROLE_KEY` ou arquivos `.env` no GitHub. Se algum segredo for publicado, revogue-o imediatamente.
