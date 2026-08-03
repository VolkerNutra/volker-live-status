// api/live-status.js
// Função serverless (roda na Vercel de graça) que verifica se o TikTok
// @rafael.volker está ao vivo agora, e devolve { "live": true } ou { "live": false }
//
// AVISO IMPORTANTE: o TikTok não tem uma API oficial pública pra isso.
// Essa função usa um "truque" conhecido: pede a página /live do TikTok
// sem seguir redirecionamento. Quando você está ao vivo, o TikTok mantém
// a resposta na própria URL /live (200). Quando você NÃO está ao vivo,
// o TikTok redireciona pra outro lugar (30x). Funciona bem na prática,
// mas pode parar de funcionar se o TikTok mudar esse comportamento no futuro.
// Se isso acontecer, me avise que a gente ajusta ou troca por um serviço pago
// mais robusto (TikAPI, Euler Stream, Apify, etc).

module.exports = async function handler(req, res) {
  const username = 'rafael.volker';

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=15, stale-while-revalidate');

  try {
    const response = await fetch(`https://www.tiktok.com/@${username}/live`, {
      method: 'GET',
      redirect: 'manual',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'
      }
    });

    // 200 = continuou na página /live (ao vivo agora)
    // 301/302/303/307/308 = foi redirecionado pra outro lugar (não está ao vivo)
    const isLive = response.status === 200;

    return res.status(200).json({ live: isLive });
  } catch (err) {
    // Em caso de erro, responde "false" pra não travar o site do jeito errado
    return res.status(200).json({ live: false, error: 'check_failed' });
  }
};
