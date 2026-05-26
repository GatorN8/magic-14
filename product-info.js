function clean(s=''){return String(s).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();}
function domainShop(host=''){
  host=host.replace(/^www\./,'').toLowerCase();
  if(host.includes('penguinmagic')) return 'Penguin Magic';
  if(host.includes('alakazam')) return 'Alakazam Magic';
  if(host.includes('vanishinginc')) return 'Vanishing Inc.';
  if(host.includes('theory11')) return 'Theory11';
  if(host.includes('ellusionist')) return 'Ellusionist';
  if(host.includes('murphysmagic')) return "Murphy's Magic";
  if(host.includes('tccmagic')) return 'TCC Magic';
  if(host.includes('tangomagic')) return 'Tango Magic';
  if(host.includes('youtube')) return 'YouTube';
  return 'Other';
}
function guessCategory(text=''){
  const t=text.toLowerCase();
  if(/coin|half dollar|quarter|shell|flipper|scotch|okito/.test(t)) return 'Coin Magic';
  if(/card|deck|aces|packet|bicycle|brainwave/.test(t)) return 'Card Magic';
  if(/mental|prediction|mind|psychic|thought/.test(t)) return 'Mentalism';
  if(/fire|flash|burn/.test(t)) return 'Fire / Visual';
  if(/kid|sponge|silk/.test(t)) return 'Kids / Family';
  if(/lecture|download|dvd|book/.test(t)) return 'Learning Resource';
  return 'General Magic';
}
function guessNameFromUrl(url){
  try { const u=new URL(url); const seg=decodeURIComponent(u.pathname.split('/').filter(Boolean).pop() || u.hostname); return seg.replace(/[-_]+/g,' ').replace(/\b\w/g,m=>m.toUpperCase()); } catch { return url; }
}
function meta(html, prop){
  const re1=new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]+content=["']([^"']+)["'][^>]*>`, 'i');
  const re2=new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${prop}["'][^>]*>`, 'i');
  return (html.match(re1)||html.match(re2)||[])[1] || '';
}
function findPrice(html){
  const candidates = [
    meta(html,'product:price:amount'), meta(html,'og:price:amount'), meta(html,'twitter:data1'),
    (html.match(/"price"\s*:\s*"?\$?([0-9]+(?:\.[0-9]{2})?)"?/i)||[])[1],
    (html.match(/itemprop=["']price["'][^>]*content=["']([0-9]+(?:\.[0-9]{2})?)["']/i)||[])[1],
    (html.match(/\$\s*([0-9]{1,4}(?:\.[0-9]{2})?)/)||[])[1]
  ].filter(Boolean);
  const p = String(candidates[0]||'').replace(/[^0-9.]/g,'');
  return p || '';
}
function findJsonLd(html){
  const blocks=[...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);
  for (const b of blocks){
    try{
      const data=JSON.parse(b.trim());
      const arr=Array.isArray(data)?data:[data];
      const flat=[];
      const walk=o=>{ if(!o||typeof o!=='object')return; flat.push(o); Object.values(o).forEach(v=>Array.isArray(v)?v.forEach(walk):walk(v)); };
      arr.forEach(walk);
      const product=flat.find(x=>String(x['@type']||'').toLowerCase().includes('product')) || flat.find(x=>x.name && (x.offers||x.image));
      if(product){
        let offer=Array.isArray(product.offers)?product.offers[0]:product.offers || {};
        return {name:product.name||'', image:Array.isArray(product.image)?product.image[0]:product.image||'', price:String(offer.price||'').replace(/[^0-9.]/g,''), description:clean(product.description||'')};
      }
    }catch{}
  }
  return {};
}
function creatorFromTitle(title=''){
  const m=title.match(/\s+by\s+(.+?)(?:\s+[|–-]\s+|$)/i);
  return m ? clean(m[1]) : '';
}
module.exports = async function handler(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  const url=req.query.url;
  if(!url) return res.status(400).json({error:'Missing url'});
  let u;
  try{u=new URL(url)}catch{return res.status(400).json({error:'Invalid url'});}
  const fallback={name:guessNameFromUrl(url), shop:domainShop(u.hostname), link:url, category:'General Magic', partial:true};
  try{
    const r=await fetch(url,{headers:{'user-agent':'Mozilla/5.0 MagicHQBot/1.0','accept':'text/html,application/xhtml+xml'}});
    const html=await r.text();
    const ld=findJsonLd(html);
    const title=clean(ld.name || meta(html,'og:title') || meta(html,'twitter:title') || (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)||[])[1] || fallback.name);
    const desc=clean(ld.description || meta(html,'og:description') || meta(html,'description') || '');
    const image=ld.image || meta(html,'og:image') || meta(html,'twitter:image') || '';
    const price=ld.price || findPrice(html);
    const creator=creatorFromTitle(title) || creatorFromTitle(desc);
    return res.status(200).json({name:title.replace(/\s*[|–-]\s*(Penguin Magic|Alakazam.*|Vanishing Inc.*|Theory11|Ellusionist).*$/i,''), creator, shop:fallback.shop, price, image, notes:desc, category:guessCategory(title+' '+desc), link:url, partial:!title || (!price && !desc)});
  } catch(e){
    return res.status(200).json(fallback);
  }
}
