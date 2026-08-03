// api/live-status.js
// Função serverless (roda na Vercel de graça) que verifica se o TikTok
// @rafael.volker está ao vivo agora, e devolve { "live": true } ou { "live": false }
//
// Essa função abre a página do perfil e procura um identificador chamado
// "roomId" escondido no HTML — ele só existe (com valor diferente de "0")
// quando a pessoa está transmitindo ao vivo naquele momento.
// É um método não-oficial (engenharia reversa), então pode parar de
// funcionar se o TikTok mudar a estrutura da página. Se isso acontecer,
// me avise que a gente ajusta.

module.exports = async function handler(req, res) {
  const username = 'rafael.volker';
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=15, stale-while-revalidate');

  try {
    const response = await fetch(`https://www.tiktok.com/@${username}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'
      }
    });
    const html = await response.text();

    // Procura o roomId embutido no HTML da página do perfil.
    // Quando existe e não é "0", a pessoa está ao vivo agora.
    const match = html.match(/"roomId":"(\d+)"/);
    const roomId = match ? match[1] : null;
    const isLive = !!(roomId && roomId !== '0');

    return res.status(200).json({ live: isLive, roomId: roomId || null });
  } catch (err) {
    return res.status(200).json({ live: false, error: 'check_failed' });
  }
};
