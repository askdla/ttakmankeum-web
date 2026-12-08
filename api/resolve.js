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

const DESK = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const unesc = s => { try { return JSON.parse('"' + s + '"'); } catch (e) { return s; } };
function jsonField(html, keys) {
  for (const k of keys) { const m = html.match(new RegExp('"' + k + '"\\s*:\\s*"((?:[^"\\\\]|\\\\.){2,300})"')); if (m) return decode(unesc(m[1])); }
  return '';
}
const isBad = t => !t || /에러|error|오류|접근|captcha|robot/i.test(t);
async function load(url, ua) {
  const r = await fetch(url, { redirect: 'follow', headers: { 'User-Agent': ua, 'Accept-Language': 'ko-KR,ko;q=0.9', Accept: 'text/html,*/*' } });
  return { r, html: (await r.text()).slice(0, 3_000_000) };
}
function parse(html) {
  let title = meta(html, 'og:title') || ((html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || '');
  if (isBad(title)) title = jsonField(html, ['dispName', 'productName', 'name']);
  title = decode(title).replace(/\s*[:|\-]\s*(네이버\s*쇼핑|네이버\s*스마트스토어|스마트스토어|브랜드스토어|쿠팡!?|G마켓|11번가|SSG\.COM|마켓컬리|컬리)\s*$/i, '').trim();
  let image = meta(html, 'og:image') || jsonField(html, ['representativeImageUrl', 'representImageUrl', 'imageUrl', 'url']);
  if (image.startsWith('//')) image = 'https:' + image;
  if (image && !/^https?:/.test(image)) image = '';
  const site = jsonField(html, ['channelName', 'storeName']) || meta(html, 'og:site_name');
  return { title, image, site, price: findPrice(html) };
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const url = String((req.query && req.query.url) || '');
  let u;
  try { u = new URL(url); } catch (e) { return res.status(400).json({ error: 'bad url' }); }
  if (!/^https?:$/.test(u.protocol) || /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(u.hostname)) return res.status(400).json({ error: 'bad url' });
  try {
    let { r, html } = await load(u.href, UA), p = parse(html), finalUrl = r.url;
    // 에러/차단 페이지면 PC 주소·PC 브라우저로 다시 시도
    for (const [url, ua] of [[finalUrl, DESK], [finalUrl.replace('://m.', '://'), DESK]]) {
      if (!isBad(p.title) && p.price) break;
      try { const t = await load(url, ua), q = parse(t.html); if (!isBad(q.title)) { p = { ...q, price: q.price || p.price, image: q.image || p.image }; finalUrl = t.r.url; } else if (!p.price) p.price = q.price; } catch (e) { }
    }
    if (isBad(p.title)) return res.status(422).json({ error: 'no product info', url: finalUrl, price: p.price });
    res.setHeader('Cache-Control', 's-maxage=3600');
    res.status(200).json({ url: finalUrl, title: p.title, image: p.image, price: p.price, site: p.site || new URL(finalUrl).hostname });
  } catch (e) {
    res.status(502).json({ error: 'fetch failed' });
  }
};
