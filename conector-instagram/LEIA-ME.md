# Conector do Instagram (planejador da grade)

O planejador da grade pode puxar os posts atuais de **@goya.terra** sozinho, sempre atualizados.
Para isso, o Instagram exige uma conexão oficial, feita **uma vez só**. O token fica guardado em
segredo neste conector (um Cloudflare Worker), nunca na página pública.

Enquanto o conector não estiver ligado, o planejador funciona com imagens adicionadas à mão
("Adicionar posts atuais").

## O que é preciso

- A conta **@goya.terra como conta profissional** (comercial ou criador de conteúdo). Pelo perfil, já parece ser.
- Uma conta de desenvolvedor na Meta (gratuita): <https://developers.facebook.com/>
- Uma conta na Cloudflare (gratuita). A mesma do login do painel do site serve.

## Passo a passo

### 1. Criar o app na Meta (uns 10 minutos)

1. Em <https://developers.facebook.com/apps>, **Criar app** → tipo **Empresa** (ou "Outro" → "Empresa").
2. No painel do app, adicione o produto **Instagram** → **API com login do Instagram**.
3. Em **Gerar tokens de acesso**, clique em **Adicionar conta** e entre com o Instagram da Goya Terra.
4. Clique em **Gerar token** ao lado da conta. Copie o token (é longo; vale 60 dias e o conector renova sozinho).
   - Permissão necessária: `instagram_business_basic`.
5. O app pode ficar em modo de desenvolvimento: para ler o próprio perfil não precisa de revisão da Meta.

### 2. Publicar o conector na Cloudflare

No Terminal, dentro desta pasta (`conector-instagram`):

```bash
npx wrangler@4 login
```

```bash
npx wrangler@4 kv namespace create GOYA_IG
```

Cole o `id` que aparecer no lugar de `COLE_AQUI_O_ID_DO_KV`, no arquivo `wrangler.toml`.

```bash
npx wrangler@4 secret put IG_TOKEN
```

(cole o token da Meta quando pedir)

```bash
npx wrangler@4 deploy
```

O comando mostra o endereço do conector, algo como `https://goya-instagram.<sua-conta>.workers.dev`.
Teste abrindo `…/midia` no navegador: deve aparecer uma lista de posts.

### 3. Ligar na ferramenta

No arquivo `config.js` da ferramenta, preencha:

```js
perfilUrl: 'https://goya-instagram.<sua-conta>.workers.dev',
```

Publique a ferramenta. Pronto: no planejador aparece **Atualizar do Instagram**.

## Sobre os fixados

A API do Instagram não informa quais posts estão fixados. No planejador, o cliente marca os
fixados uma vez com o alfinete, e a ferramenta lembra.

## Se parar de funcionar

- O token vence se ficar mais de 60 dias sem renovar (o conector renova todo dia; só vence se o
  conector ficar fora do ar). Gere um novo na Meta e rode de novo `npx wrangler@4 secret put IG_TOKEN`.
- Se a senha do Instagram mudar, a Meta pode invalidar o token: mesmo procedimento.
