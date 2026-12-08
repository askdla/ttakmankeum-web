// Vercel 서버리스 함수: 쇼핑몰 링크 → 상품명·이미지·가격
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

function meta(html, key) {
  const k = key.replace(/[:.]/g, '\\$&');
  const r1 = new RegExp(`<meta[^>]+(?:property|name|itemprop)=["']${k}["'][^>]*content=["']([^"']*)["']`, 'i');
  const r2 = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name|itemprop)=["']${k}["']`, 'i');
  const m = html.match(r1) || html.match(r2);
  return m ? decode(m[1]) : '';
}
const decode = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();

function findPrice(html) {
  const metaP = meta(html, 'product:price:amount') || meta(html, 'og:price:amount') || meta(html, 'price');
  if (+metaP > 0) return Math.round(+metaP);
  const pats = [/"discountedSalePrice"\s*:\s*(\d+)/, /"dispDiscountedSalePrice"\s*:\s*(\d+)/, /"salePrice"\s*:\s*"?(\d+)/, /"finalPrice"\s*:\s*"?(\d+)/, /"lowPrice"\s*:\s*"?(\d+)/, /"price"\s*:\s*"?(\d{3,})/];
  for (const p of pats) { const m = html.match(p); if (m && +m[1] > 0) return +m[1]; }
  const t = html.match(/([\d,]{3,})\s*원/);
  return t ? +t[1].replace(/,/g, '') : 0;
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const url = String((req.query && req.query.url) || '');
  let u;
  try { u = new URL(url); } catch (e) { return res.status(400).json({ error: 'bad url' }); }
  if (!/^https?:$/.test(u.protocol) || /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(u.hostname)) return res.status(400).json({ error: 'bad url' });
  try {
    const r = await fetch(u.href, { redirect: 'follow', headers: { 'User-Agent': UA, 'Accept-Language': 'ko-KR,ko;q=0.9', Accept: 'text/html,*/*' } });
    const html = (await r.text()).slice(0, 2_000_000);
    let title = meta(html, 'og:title') || ((html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || '');
    title = decode(title).replace(/\s*[:|\-]\s*(네이버\s*쇼핑|네이버\s*스마트스토어|스마트스토어|쿠팡!?|G마켓|11번가|SSG\.COM|마켓컬리|컬리)\s*$/i, '').trim();
    let image = meta(html, 'og:image');
    if (image.startsWith('//')) image = 'https:' + image;
    const site = meta(html, 'og:site_name') || new URL(r.url).hostname;
    if (!title) return res.status(422).json({ error: 'no product info', url: r.url, status: r.status });
    res.setHeader('Cache-Control', 's-maxage=3600');
    res.status(200).json({ url: r.url, title, image, price: findPrice(html), site });
  } catch (e) {
    res.status(502).json({ error: 'fetch failed' });
  }
};
