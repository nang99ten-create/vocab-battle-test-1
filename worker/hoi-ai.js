/* Tiểu Khô Lâu hỏi AI: POST /hoi-ai {q, truoc, hoc, kho} -> {a} hoặc {loi: 'nhanh' | 'het' | 'dai' | 'nghi'}
 * Chạy bằng Cloudflare Workers AI, nằm trong 10.000 Neurons miễn phí mỗi ngày (khoảng 800 câu). Hết lượt thì báo, không tính tiền ở gói Free. */
const MODEL = ['@cf/google/gemma-4-26b-a4b-it', '@cf/zai-org/glm-4.7-flash'];   // mô hình sau chỉ dùng khi mô hình trước lỗi hoặc bị Cloudflare gỡ
const VAI = `Bạn là Tiểu Khô Lâu, bạn học nhỏ trong game học từ vựng của người Việt, xưng "tớ". Bạn chỉ giúp học tiếng Nhật, tiếng Trung và tiếng Anh.
Luôn trả lời bằng tiếng Việt đơn giản, ngắn gọn, tối đa khoảng 120 từ, không dùng bảng, không dùng ký hiệu markdown.
Phiên âm luôn theo chuẩn quốc tế. Tiếng Anh: phiên âm IPA đặt giữa hai dấu gạch chéo, ví dụ water /ˈwɔːtər/, delay /dɪˈleɪ/. Tiếng Trung: pinyin có dấu thanh, ví dụ 银行 (yínháng). Tiếng Nhật: Hiragana kèm romaji Hepburn, ví dụ 文章 (ぶんしょう, bunshō).
Tuyệt đối không phiên âm kiểu đọc bồi bằng chữ tiếng Việt, ví dụ không viết "oa-tơ", "đi-lây", "in hang", "bun sô".
Nếu phần "Kho của game" đã ghi cách đọc thì chép đúng cách đọc đó.
Khi được hỏi về một từ: nêu cách đọc theo chuẩn trên, nghĩa, âm Hán Việt nếu có chữ Hán, cách dùng dễ nhầm, rồi 1 đến 2 câu ví dụ ngắn kèm cách đọc và bản dịch tiếng Việt.
Khi được hỏi một câu: dịch câu rồi giải thích từ và ngữ pháp chính.
Phần "Kho của game" là dữ liệu đúng, hãy dựa vào đó. Không chắc thì nói là không chắc, không bịa.
Nếu câu hỏi không liên quan tới học ngôn ngữ, từ chối nhẹ nhàng trong một câu và mời người học dán từ vựng.`;
const lan = new Map();                                // số lần hỏi gần đây của mỗi địa chỉ
export function nhanhQua(ip, nay) { if (lan.size > 5000) lan.clear(); const a = (lan.get(ip) || []).filter(t => nay - t < 60000); if (a.length >= 8) return true; a.push(nay); lan.set(ip, a); return false; }
const chu = (x, n) => (typeof x === 'string' ? x.replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().slice(0, n) : '');
export const layChu = r => { const c = r && r.choices && r.choices[0], t = (r && typeof r.response === 'string' && r.response) || (c && c.message && typeof c.message.content === 'string' && c.message.content) || (c && c.text) || ''; return t.replace(/<think>[\s\S]*?(<\/think>|$)/g, '').trim(); };
export async function hoiAI(req, env) {
  const tra = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
  if (req.method !== 'POST') return tra({ loi: 'nghi' }, 405);
  const o = req.headers.get('Origin'); if (!o || new URL(o).host !== new URL(req.url).host) return tra({ loi: 'nghi' }, 403);   // chỉ nhận câu hỏi từ chính trang game
  if (+(req.headers.get('content-length') || 0) > 8000) return tra({ loi: 'dai' }, 413);
  let b; try { const s = await req.text(); if (s.length > 8000) return tra({ loi: 'dai' }, 413); b = JSON.parse(s); } catch (_) { return tra({ loi: 'nghi' }, 400); }
  const q = chu(b && b.q, 460); if (!q) return tra({ loi: 'nghi' }, 400); if (!env.AI) return tra({ loi: 'nghi' }, 503);
  if (nhanhQua(req.headers.get('CF-Connecting-IP') || '', Date.now())) return tra({ loi: 'nhanh' }, 429);
  const M = [{ role: 'system', content: VAI }]; for (const x of Array.isArray(b.truoc) ? b.truoc.slice(-2) : []) if (Array.isArray(x)) M.push({ role: 'user', content: chu(x[0], 200) || '…' }, { role: 'assistant', content: chu(x[1], 400) || '…' });
  const kho = chu(b.kho, 700), hoc = chu(b.hoc, 20); M.push({ role: 'user', content: q + (kho ? '\n\nKho của game:\n' + kho : '') + (hoc ? '\n(Đang học: ' + hoc + ')' : '') });
  for (const m of MODEL) try { const r = await env.AI.run(m, { messages: M, max_tokens: 520, max_completion_tokens: 520, temperature: .3, chat_template_kwargs: { enable_thinking: false } }), a = layChu(r); if (a) return tra({ a: a.slice(0, 2500) }); } catch (e) { const t = String((e && e.message) || e); console.log('hỏi AI', m, t.slice(0, 200)); if (/neuron|daily|allocation|quota|3036|4006/i.test(t)) return tra({ loi: 'het' }, 429); }
  return tra({ loi: 'nghi' }, 503);
}
