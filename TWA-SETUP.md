# 📱 Como gerar o APK (TWA) do NewsHub Brasil

## Pré-requisito
O site precisa estar publicado e funcionando na Vercel (HTTPS), com a
variável `ANTHROPIC_API_KEY` já configurada.

## Caminho mais simples — PWABuilder (sem linha de comando)

1. Acesse **https://www.pwabuilder.com**
2. Cole a URL do seu projeto: `https://seu-projeto.vercel.app`
3. Aguarde a análise (ele lê o `manifest.json` e o `sw.js` automaticamente)
4. Clique em **Package for stores → Android**
5. Baixe o **APK** (para testar) ou o **AAB** (para enviar à Play Store)

Esse caminho já entrega o app com Digital Asset Links configurado
automaticamente — não precisa editar nada manualmente.

## Caminho avançado — Bubblewrap CLI

```bash
npm install -g @bubblewrap/cli
mkdir newshub-twa && cd newshub-twa
bubblewrap init --manifest https://seu-projeto.vercel.app/manifest.json
bubblewrap build
```

Isso gera `app-release-signed.apk` e `app-release-bundle.aab`.

**Guarde a senha da keystore** gerada na primeira execução — você
precisará dela para toda atualização futura do app.

## Testar no celular

```bash
adb install app-release-signed.apk
```

## Publicar na Google Play Store

1. Crie conta de desenvolvedor (taxa única de US$ 25): **play.google.com/console**
2. Crie um novo app e envie o arquivo `.aab`
3. Preencha ficha da loja (descrição, screenshots, política de privacidade)
4. Envie para revisão

## Atualizações futuras

Como o TWA carrega o conteúdo direto do seu site na Vercel, **não
precisa gerar novo APK** ao atualizar `index.html` ou a lógica do app —
basta fazer `git push` e a Vercel já atualiza tudo.

Só é necessário gerar um novo APK se você alterar o `manifest.json`,
os ícones, ou o nome do pacote (Application ID).
