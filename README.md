# 📰 NewsHub Brasil

Agregador de notícias do Brasil com IA em tempo real, rodando na Vercel.

## 🔒 Como a chave de API é protegida

A chave da Anthropic **nunca aparece no código que o navegador recebe**.
Ela fica guardada como variável de ambiente no painel da Vercel e é usada
apenas dentro da função serverless (`api/news.js`), que roda no servidor.

```
Navegador do usuário  →  /api/news (Vercel Function)  →  Anthropic API
     (sem chave)              (chave protegida aqui)
```

## 🚀 Deploy — passo a passo

### 1. Subir para o GitHub
Crie um repositório (pode ser **privado**) e suba todo o conteúdo desta pasta.

```bash
git init
git add .
git commit -m "NewsHub Brasil"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/newshub-brasil.git
git push -u origin main
```

### 2. Importar na Vercel
1. Acesse **vercel.com** → **Add New → Project**
2. Selecione o repositório (a Vercel pode acessar repos privados normalmente)
3. Ela detecta automaticamente que é um projeto estático + função serverless
4. **Antes de clicar em Deploy**, vá em **Environment Variables** e adicione:

   | Nome | Valor |
   |------|-------|
   | `ANTHROPIC_API_KEY` | `sk-ant-sua-chave-aqui` |

5. Clique em **Deploy**

Pronto — em ~1 minuto seu app estará em `https://seu-projeto.vercel.app`,
com a chave protegida e funcionando.

### 3. Atualizações futuras
Qualquer `git push` na branch `main` faz a Vercel atualizar o site
automaticamente (deploy contínuo).

### Se esquecer de configurar a variável de ambiente
O app vai mostrar o erro: *"Chave de API não configurada no servidor"*
em cada seção. Basta adicionar a variável no painel da Vercel
(Settings → Environment Variables) e fazer um **Redeploy**.

## 📱 Transformar em app Android (TWA)

1. Com o site já publicado em HTTPS na Vercel, acesse **pwabuilder.com**
2. Cole a URL do seu projeto (`https://seu-projeto.vercel.app`)
3. Clique em **Package for stores → Android**
4. Baixe o APK/AAB gerado — já vem com a configuração de Digital Asset Links

Para publicar na Google Play Store, crie conta de desenvolvedor em
**play.google.com/console** (taxa única de US$ 25) e envie o `.aab`.

## 📦 Estrutura

```
newshub-brasil/
├── index.html         # Frontend (HTML/CSS/JS puro, sem build)
├── api/
│   └── news.js        # Função serverless — chama a Anthropic com a chave protegida
├── manifest.json       # Configuração PWA
├── sw.js                # Service Worker (cache offline)
├── icons/               # Ícones do app (72px a 512px)
├── vercel.json          # Headers HTTP
└── package.json
```

## 🛠 Testar localmente (opcional)

```bash
npm install -g vercel
vercel dev
```

Isso roda o site E a função serverless localmente em `http://localhost:3000`,
puxando a variável de ambiente de um arquivo `.env.local` que você cria com:

```
ANTHROPIC_API_KEY=sk-ant-sua-chave-aqui
```

(Esse arquivo nunca deve ser commitado — já está no `.gitignore`.)
