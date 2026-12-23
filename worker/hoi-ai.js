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
/* Trò chuyện nhập vai (public/tro-chuyen.js): {q, canh, lang, cap, truoc}. Cảnh và cấp độ chỉ nhận trong danh sách này, không nhận lời dặn từ trang. */
export const CANH = { quan: ['nhân viên quán ăn', 'khách vào quán gọi món'], cho: ['người bán hàng', 'khách đi mua đồ và hỏi giá'], duong: ['người địa phương thân thiện', 'du khách hỏi đường'], ban: ['bạn mới quen', 'người đang làm quen, nói về sở thích và cuối tuần'], viec: ['người phỏng vấn lịch sự', 'người đi xin việc'], kham: ['nhân viên lễ tân phòng khám', 'người gọi đặt lịch khám'],
  ga: ['nhân viên bán vé tàu', 'khách mua vé'], khachsan: ['lễ tân khách sạn', 'khách tới nhận phòng'], taxi: ['tài xế taxi', 'khách đi xe'], rap: ['người bạn thân', 'người đang hẹn bạn đi chơi cuối tuần'], giadinh: ['bạn cùng lớp', 'người kể về gia đình mình'], thoiquen: ['bạn cùng lớp', 'người kể về giờ giấc và thói quen hằng ngày'], thuenha: ['người cho thuê nhà', 'người đi xem phòng'], trahang: ['nhân viên cửa hàng', 'khách muốn đổi hoặc trả hàng'], hop: ['trưởng nhóm ở công ty', 'nhân viên báo cáo tiến độ'], khieunai: ['nhân viên tổng đài chăm sóc khách hàng', 'khách phàn nàn đơn hàng bị trễ'] };
const TIENG = { ja: 'tiếng Nhật', zh: 'tiếng Trung giản thể', en: 'tiếng Anh' };
export const locTu = v => (Array.isArray(v) ? v : []).filter(x => typeof x === 'string' && /^[\p{L}\p{M}ー々' -]{1,24}$/u.test(x)).slice(0, 5);   // từ của bài học: chỉ nhận chữ, tối đa 5 từ
export const vaiDien = (canh, lang, cap, tu) => { const c = Object.hasOwn(CANH, canh) && CANH[canh], t = Object.hasOwn(TIENG, lang) && TIENG[lang]; if (!c || !t) return ''; return `Bạn đang đóng vai ${c[0]}, người học đóng vai ${c[1]}. Đây là bài luyện nói ${t} cho người Việt, trình độ ${/^[\w .-]{1,12}$/.test(cap || '') ? cap : 'cơ bản'}.
Nói câu ngắn, từ dễ, đúng trình độ đó, mỗi lượt 1 đến 2 câu và kết thúc bằng một câu hỏi để người học nói tiếp. Giữ đúng vai và đúng cảnh.${locTu(tu).length ? ` Người học vừa học các từ: ${locTu(tu).join(', ')}. Khi hợp cảnh thì hỏi sao cho người học có dịp dùng các từ đó, và dùng chúng trong câu mẫu ở dòng GOI. Không ép nếu câu trở nên gượng.` : ''} Nếu người học nói tiếng Việt hoặc lạc đề thì nhẹ nhàng kéo về cảnh.
Luôn trả lời đủ 4 dòng theo đúng thứ tự, dòng đầu tiên bắt buộc là NOI, không thêm gì khác:
NOI: câu của bạn, chỉ viết bằng ${t}
NGHIA: bản dịch tiếng Việt của câu trên
SUA: nếu câu vừa rồi của người học có lỗi thì viết câu đúng bằng ${t}, rồi chỉ ra chữ nào sai và phải đổi thành gì bằng một câu tiếng Việt ngắn, không nêu quy tắc ngữ pháp nếu không chắc chắn; nếu không có lỗi thì viết OK
GOI: một câu mẫu bằng ${t} người học có thể nói tiếp | nghĩa tiếng Việt`; };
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
  const dien = b.canh ? vaiDien(b.canh, b.lang, b.cap, b.tu) : ''; if (b.canh && !dien) return tra({ loi: 'nghi' }, 400);
  const M = [{ role: 'system', content: dien || VAI }]; for (const x of Array.isArray(b.truoc) ? b.truoc.slice(dien ? -6 : -2) : []) if (Array.isArray(x)) M.push({ role: 'user', content: chu(x[0], 200) || '…' }, { role: 'assistant', content: chu(x[1], 400) || '…' });
  const kho = dien ? '' : chu(b.kho, 700), hoc = dien ? '' : chu(b.hoc, 20); M.push({ role: 'user', content: q + (kho ? '\n\nKho của game:\n' + kho : '') + (hoc ? '\n(Đang học: ' + hoc + ')' : '') });
  let tam = '';                                       // nhập vai mà thiếu dòng NOI thì hỏi lại một lần, rồi mới sang mô hình sau
  for (const m of dien ? [MODEL[0], ...MODEL] : MODEL) try { const r = await env.AI.run(m, { messages: M, max_tokens: 520, max_completion_tokens: 520, temperature: .3, chat_template_kwargs: { enable_thinking: false } }), a = layChu(r); if (a && dien && !/^\W*N[OÓ]I\s*[:：]\s*\S/im.test(a)) { tam = a; continue; } if (a) return tra({ a: a.slice(0, 2500) }); } catch (e) { const t = String((e && e.message) || e); console.log('hỏi AI', m, t.slice(0, 200)); if (/neuron|daily|allocation|quota|3036|4006/i.test(t)) return tra({ loi: 'het' }, 429); }
  return tam ? tra({ a: tam.slice(0, 2500) }) : tra({ loi: 'nghi' }, 503);
}
