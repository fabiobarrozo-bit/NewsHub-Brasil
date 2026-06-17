// ============================================================
// NewsHub Brasil — Função Serverless (Vercel)
// Esta função roda no servidor da Vercel, NUNCA no navegador.
// A chave de API fica protegida como variável de ambiente e
// nunca é entregue ao código que o visitante vê.
// ============================================================

const TOPICS = {
  destaques: {
    label: "Destaques",
    prompt: "principais manchetes do Brasil hoje: política, economia, saúde pública, tragédias, eventos de grande repercussão nacional",
    sources: ["G1", "UOL", "CNN Brasil", "R7"],
    color: "#ff3366",
  },
  brasil: {
    label: "Brasil",
    prompt: "notícias nacionais do Brasil hoje: STF, governo federal, congresso, saúde, educação, desastres",
    sources: ["G1", "UOL", "Agência Brasil", "CNN Brasil"],
    color: "#00d4ff",
  },
  tech: {
    label: "Tecnologia",
    prompt: "tecnologia e IA hoje: OpenAI GPT-5, Apple Intelligence, Google Gemini, smartphones, startups",
    sources: ["The Verge", "TechCrunch", "Olhar Digital", "404 Media"],
    color: "#8b5cf6",
  },
  games: {
    label: "Games",
    prompt: "videogames hoje: GTA VI, Nintendo Switch 2, Monster Hunter Wilds, Xbox Game Pass",
    sources: ["IGN", "VGC", "VGDB", "GameSpot"],
    color: "#00ff88",
  },
  ps5hack: {
    label: "PS5 Jailbreak",
    prompt: "PS5 jailbreak homebrew: etaHEN (@LightningMods_), kstuff (@EchoStretch), cheats (@Yharnam_dev/@ryaneddisford), PPPwn, GoldHEN, ps5-linux (@theflow0), firmware Sony",
    sources: ["Wololo.net", "GBAtemp", "GitHub", "Reddit r/ps5homebrew"],
    color: "#3399ff",
  },
  esportes: {
    label: "Esportes",
    prompt: "esportes hoje: Copa do Mundo 2026, Brasileirão, Libertadores, futebol brasileiro",
    sources: ["GE.com", "ESPN Brasil", "Lance!", "UOL Esporte"],
    color: "#ffd700",
  },
  vasco: {
    label: "Vasco",
    prompt: "Vasco da Gama hoje: SAF, mercado de transferências, Brasileirão, Copa Sul-Americana",
    sources: ["SuperVasco", "MeuVasco", "Lance!", "GE.com"],
    color: "#c8c8c8",
  },
  sergipe: {
    label: "Sergipe",
    prompt: "notícias Sergipe hoje: política estadual, Aracaju, eventos, educação, segurança",
    sources: ["G1 Sergipe", "Infonet SE", "F5 News SE", "Só Sergipe"],
    color: "#00c8b4",
  },
  santana: {
    label: "Santana do SF",
    prompt: "Santana do São Francisco SE: artesanato em barro, cerâmica, eventos locais, Rio São Francisco",
    sources: ["@emsantanadosf", "Sebrae SE", "G1 Sergipe"],
    color: "#00b87a",
  },
  economia: {
    label: "Economia",
    prompt: "economia brasileira hoje: dólar, Selic, inflação IPCA, Petrobras, Ibovespa, Bitcoin",
    sources: ["Valor Econômico", "InfoMoney", "CNN Brasil", "Bloomberg"],
    color: "#ffd700",
  },
  mundo: {
    label: "Mundo",
    prompt: "notícias internacionais hoje: geopolítica, eleições, EUA, Europa, China, clima",
    sources: ["Reuters", "BBC", "AFP", "CNN"],
    color: "#9fa8da",
  },
};

function safeJSON(raw) {
  let t = raw.replace(/```json|```/g, "").trim();
  const s = t.indexOf("[");
  const e = t.lastIndexOf("]");
  if (s < 0 || e < 0) throw new Error("Resposta sem array JSON");
  t = t.slice(s, e + 1).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "");

  try {
    return JSON.parse(t);
  } catch (e1) {
    const objs = [];
    const rx = /\{[^{}]*\}/g;
    let m;
    while ((m = rx.exec(t)) !== null) {
      try { objs.push(JSON.parse(m[0])); } catch (_) {}
    }
    if (objs.length > 0) return objs;

    const ts = [...t.matchAll(/"titulo"\s*:\s*"([^"]*)"/g)];
    const rs = [...t.matchAll(/"resumo"\s*:\s*"([^"]*)"/g)];
    const fs = [...t.matchAll(/"fonte"\s*:\s*"([^"]*)"/g)];
    if (ts.length > 0) {
      return ts.map((x, i) => ({
        titulo: x[1],
        resumo: rs[i]?.[1] || "",
        fonte: fs[i]?.[1] || "NewsHub",
        tags: [],
        tempo: "agora",
      }));
    }
    throw new Error("JSON inválido: " + e1.message);
  }
}

async function callClaude(apiKey, topicId, attempt = 0) {
  const topic = TOPICS[topicId];
  if (!topic) throw new Error(`Tópico '${topicId}' não existe`);

  const today = new Date().toLocaleDateString("pt-BR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

  const system = `Você é jornalista agregador de notícias do Brasil. Hoje: ${today}. Gere notícias realistas e atuais com base no seu conhecimento mais recente. RETORNE APENAS o array JSON, sem texto antes ou depois, sem markdown, sem backticks.`;

  const user = `Gere 4 notícias sobre: ${topic.prompt}
Fontes: ${topic.sources.slice(0, 3).join(", ")}

Retorne APENAS este JSON (substitua ... por conteúdo real, sem quebras de linha nos valores):
[{"titulo":"...","resumo":"...","corpo":"...","fonte":"...","url":"...","tags":["...","..."],"tempo":"há X min"},{"titulo":"...","resumo":"...","corpo":"...","fonte":"...","url":"...","tags":["...","..."],"tempo":"há X min"},{"titulo":"...","resumo":"...","corpo":"...","fonte":"...","url":"...","tags":["...","..."],"tempo":"há X min"},{"titulo":"...","resumo":"...","corpo":"...","fonte":"...","url":"...","tags":["...","..."],"tempo":"há X min"}]`;

  const resp = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1600,
      system,
      messages: [{ role: "user", content: user }],
    }),
  });

  if (resp.status === 429) {
    if (attempt >= 2) throw new Error("Limite de requisições atingido. Tente novamente em 1 minuto.");
    await new Promise(r => setTimeout(r, [4000, 9000][attempt]));
    return callClaude(apiKey, topicId, attempt + 1);
  }

  if (!resp.ok) {
    const errText = await resp.text().catch(() => "");
    throw new Error(`Erro da API Anthropic (${resp.status}): ${errText.slice(0, 150)}`);
  }

  const data = await resp.json();
  const raw = (data.content || []).map(b => b.text || "").join("").trim();
  const items = safeJSON(raw);

  return items.slice(0, 4).map((n, i) => ({
    titulo: n.titulo || "Sem título",
    resumo: n.resumo || "",
    corpo: n.corpo || n.resumo || "",
    fonte: n.fonte || topic.sources[0],
    url: n.url || "",
    tags: Array.isArray(n.tags) ? n.tags : [],
    tempo: n.tempo || `há ${5 + i * 4} min`,
    id: `${topicId}-${Date.now()}-${i}`,
    topicId,
    topicColor: topic.color,
  }));
}

// ============================================================
// HANDLER — Vercel Serverless Function
// ============================================================
export default async function handler(req, res) {
  // CORS — permite chamadas vindas do próprio domínio do app
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Método não permitido. Use POST." });
    return;
  }

  // ── A CHAVE FICA AQUI, NO SERVIDOR — NUNCA É ENVIADA AO NAVEGADOR ──
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    res.status(500).json({
      error: "Chave de API não configurada no servidor. Configure ANTHROPIC_API_KEY nas variáveis de ambiente da Vercel."
    });
    return;
  }

  const { topicId } = req.body || {};
  if (!topicId || !TOPICS[topicId]) {
    res.status(400).json({ error: `topicId inválido ou ausente: '${topicId}'` });
    return;
  }

  try {
    const items = await callClaude(apiKey, topicId);
    res.status(200).json({ ok: true, items, topicId });
  } catch (err) {
    console.error(`Erro ao buscar tópico '${topicId}':`, err.message);
    res.status(500).json({ error: err.message || "Erro desconhecido" });
  }
}
