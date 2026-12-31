"use strict";
const $ = id => document.getElementById(id);

/* ===== خطوط Unicode: تغيّر الحروف الإنجليزية والأرقام فقط، والعربي يبقى كما هو ===== */
const font = (upper, lower, digit) => s => Array.from(s, c => {
  const n = c.charCodeAt(0);
  if (upper && n >= 65 && n <= 90) return String.fromCodePoint(upper + n - 65);
  if (lower && n >= 97 && n <= 122) return String.fromCodePoint(lower + n - 97);
  if (digit && n >= 48 && n <= 57) return String.fromCodePoint(digit + n - 48);
  return c;
}).join("");
const plain = s => s;
const bold = font(0x1D400, 0x1D41A, 0x1D7CE);
const boldItalic = font(0x1D468, 0x1D482);
const script = font(0x1D4D0, 0x1D4EA);
const fraktur = font(0x1D56C, 0x1D586);
const sans = font(0x1D5D4, 0x1D5EE, 0x1D7EC);
const sansItalic = font(0x1D63C, 0x1D656);
const mono = font(0x1D670, 0x1D68A, 0x1D7F6);
const wide = font(0xFF21, 0xFF41, 0xFF10);
const circle = font(0x24B6, 0x24D0);
const small = s => Array.from(s, c => {
  const i = "abcdefghijklmnopqrstuvwxyz".indexOf(c.toLowerCase());
  return i < 0 ? c : "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ"[i];
}).join("");

/* ===== زخرفة عربية: تطويل بعد الحروف المتصلة فقط (دون كسر "لا") ===== */
const joining = "بتثجحخسشصضطظعغفقكلمنهيئ";
const stretch = len => s => s.replace(/[\u0621-\u064A](?=[\u0621-\u064A])/g, (c, i) =>
  joining.includes(c) && !(c === "ل" && "اأإآ".includes(s[i + 1])) ? c + "ـ".repeat(len) : c);
const haraka = mark => s => s.replace(/[\u0628-\u064A](?![\u064B-\u0652])/g, c => c === "ـ" ? c : c + mark);
/* فواصل بين الكلمات أو الحروف الإنجليزية (لا نفصل الحروف العربية) */
const between = sym => s => /[\u0600-\u06FF]/.test(s) ? s.split(" ").join(` ${sym} `) : Array.from(s).join(sym);

/* ===== التصنيفات: لكل منها إطارات "بداية|نهاية" وتحويلات خاصة ===== */
const F = text => text.split(",").map(p => p.split("|"));
const CATS = {
  ff: ["Free Fire", F("꧁༒|༒꧂,亗 | 亗,꧁☬|☬꧂,『亗』|『亗』,么 | 么,乂 | 乂,꧁༺|༻꧂,彡★|★彡,☯︎ 々|々 ☯︎,⚡乂|乂⚡,꧁𓆩|𓆪꧂,♛ 么|么 ♛,▄︻| ︻▄"), [small, fraktur, plain, bold]],
  pubg: ["PUBG", F("︻デ═一 | 一═デ︻,亗•|•亗,×͜× | ×͜×,⌐╦╦═─ | ─═╦╦¬,【PRO】|,★彡[|]彡★,░▒▓| ▓▒░,ム | ツ,〆| 〆,☠︎︎ | ☠︎︎,⫷ | ⫸,✘ | ✘,亗 | 々"), [wide, sans, sansItalic, plain]],
  tiktok: ["TikTok", F("♡ | ♡,✿ | ✿,˚₊‧ | ‧₊˚,୨୧ | ୨୧,🦋 | 🦋,✨ | ✨,☁︎ | ☁︎,⋆｡° | °｡⋆,♪ | ♪,❥ | ツ,🖤 | 🖤,ʚ | ɞ,| ☾"), [script, mono, circle, plain]],
  arabic: ["زخارف عربية", F("꧁ | ꧂,﴾ | ﴿,۞ | ۞,✿ | ✿,♡ | ♡,☆ | ☆,⸙ | ⸙,❀ | ❀,「 | 」,⚜ | ⚜"), [stretch(1), stretch(2), haraka("َ"), haraka("ِ"), haraka("ُ"), stretch(3), plain]],
  english: ["زخارف إنجليزية", F("|,« | »,‹ | ›,✦ | ✦,| ✧,⟬ | ⟭,✧ | ✧,⋘ | ⋙,⊰ | ⊱,— | —,✵ | ✵"), [bold, boldItalic, script, fraktur, sans, sansItalic, mono, wide, circle, small]],
  symbols: ["رموز", F("★|★,♠ | ♠,☬ | ☬,✪ | ✪,⚔ | ⚔,☣ | ☣,♫ | ♫,✖ | ✖,➶ | ➷,▣ | ▣,◈ | ◈,☢ | ☢,⚡|⚡"), [between("★"), between("•"), between("♡"), between("✦"), plain]],
  luxury: ["فخمة", F("♛ | ♛,♚ | ♚,꧁♛|♛꧂,👑 | 👑,⚜️ | ⚜️,♕ | ♕,✧༺ | ༻✧,◥ | ◤,❖ | ❖,『♔』|『♔』,𓆩♛𓆪 | 𓆩♛𓆪,✦•┈ | ┈•✦,༺ | ༻"), [plain, script, fraktur, boldItalic]],
  simple: ["بسيطة", F("|,.|.,- | -,| ツ,| ★,• | •,| ♡,[|],(|),| !,~ | ~,| ✓,⌜|⌟,‹|›,| ♪,| ☆,° | °"), [plain, small, sans, mono]]
};

function inCategory(name, key) {
  const [, frames, styles] = CATS[key];
  const out = new Set();
  /* أولًا: تركيبات الإطارات والخطوط، ثم نضيف رمزًا خارجيًا إن لزم لإكمال 50 */
  for (const extra of ["", "★", "✦", "亗", "彡"]) {
    for (let t = 0; t < styles.length; t++) {
      for (let f = 0; f < frames.length; f++) {
        const [a, b = ""] = frames[f];
        const value = extra + a + styles[(t + f) % styles.length](name) + b + extra;
        if (value !== name) out.add(value);
        if (out.size === 50) return [...out];
      }
    }
  }
  return [...out];
}

function generate(name, key) {
  if (!name) return [];
  if (key !== "all") return inCategory(name, key);
  const lists = Object.keys(CATS).map(k => inCategory(name, k));
  const out = new Set();
  for (let i = 0; i < 50 && out.size < 50; i++)
    for (const list of lists) if (list[i] && out.size < 50) out.add(list[i]);
  return [...out];
}

/* ===== النسخ ===== */
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch (e) { /* بديل للمتصفحات القديمة أو الملفات المحلية */ }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.cssText = "position:fixed;opacity:0";
  document.body.appendChild(area);
  area.select();
  area.setSelectionRange(0, text.length);
  let ok = false;
  try { ok = document.execCommand("copy"); } catch (e) {}
  area.remove();
  return ok;
}
let toastTimer;
function toast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 1800);
}
async function copyWith(button, text, label) {
  if (!await copyText(text)) return toast("تعذر النسخ، حدد الاسم وانسخه يدويًا");
  button.textContent = "✓ تم النسخ";
  button.classList.add("done");
  toast("تم النسخ بنجاح");
  clearTimeout(button.timer);
  button.timer = setTimeout(() => { button.textContent = label; button.classList.remove("done"); }, 1500);
}
function card(text) {
  const box = document.createElement("article");
  const value = document.createElement("div");
  const button = document.createElement("button");
  box.className = "card";
  value.className = "name";
  value.textContent = text;
  button.type = "button";
  button.textContent = "نسخ";
  button.onclick = () => copyWith(button, text, "نسخ");
  box.append(value, button);
  return box;
}

/* ===== أنواع الخطوط: الاسم وحده بدون إطارات ===== */
const EN_FONTS = [["عريض", bold], ["عريض مائل", boldItalic], ["مزخرف متصل", script], ["قوطي", fraktur], ["حديث", sans], ["حديث مائل", sansItalic], ["آلة كاتبة", mono], ["واسع", wide], ["دوائر", circle], ["حروف صغيرة", small]];
const AR_FONTS = [["ممدود", stretch(1)], ["ممدود جدًا", stretch(3)], ["فتحة", haraka("َ")], ["ضمة", haraka("ُ")], ["كسرة", haraka("ِ")], ["سكون", haraka("ْ")], ["ممدود مشكّل", s => stretch(2)(haraka("َ")(s))]];
function renderFonts(name) {
  const list = [];
  if (/[A-Za-z0-9]/.test(name)) list.push(...EN_FONTS);
  if (/[\u0621-\u064A]/.test(name)) list.push(...AR_FONTS);
  const seen = new Set([name]);
  const cards = [];
  for (const [label, change] of list) {
    const value = change(name);
    if (seen.has(value)) continue;
    seen.add(value);
    const box = card(value);
    const title = document.createElement("small");
    title.textContent = label;
    box.prepend(title);
    cards.push(box);
  }
  $("fontList").replaceChildren(...cards);
  $("fontsHint").textContent = cards.length ? "" : name ? "لا يوجد خط مختلف لهذا الاسم، جرّب حروفًا أخرى." : "اكتب اسمك في الأعلى لتظهر أنواع الخطوط.";
}

/* ===== الواجهة ===== */
let category = document.body.dataset.category || "all", current = [];
function render() {
  const raw = $("nameInput").value;
  const name = raw.trim();
  renderFonts(name);
  current = generate(name, category);
  $("results").replaceChildren(...current.map(card));
  $("count").textContent = "عدد النتائج: " + current.length;
  $("empty").hidden = current.length > 0;
  $("copyAll").hidden = current.length === 0;
  $("clear").hidden = raw === "";
  try { localStorage.setItem("styler-name", raw); } catch (e) {}
}
for (const [key, label] of [["all", "الكل"], ...Object.entries(CATS).map(([k, v]) => [k, v[0]])]) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.dataset.key = key;
  button.setAttribute("aria-pressed", key === category);
  button.onclick = () => {
    category = key;
    for (const b of $("filters").children) b.setAttribute("aria-pressed", b === button);
    render();
  };
  $("filters").append(button);
}
$("nameInput").addEventListener("input", render);
$("clear").onclick = () => { $("nameInput").value = ""; render(); $("nameInput").focus(); };
$("copyAll").onclick = () => copyWith($("copyAll"), current.join("\n"), "نسخ الكل");

/* ===== مكتبة الرموز (مفصولة بمسافات) ===== */
const LIB = {
  "رموز فخمة": "⚜ ❖ ✦ ✧ ۞ ༺༻ ꧁꧂ 𓆩𓆪 ◈",
  "تيجان": "♔ ♕ ♚ ♛ 👑 ♛彡 ♚ツ",
  "نجوم": "★ ☆ ✪ ✯ ✰ ✶ ✷ ⋆ 彡★ ★彡",
  "أسهم": "➳ ➶ ➷ ➤ ➜ » « ⇝ ↯",
  "رموز ألعاب": "亗 么 乂 ☠︎ ⚔ ︻デ═一 ×͜× ☬ ⚡",
  "أقواس وزخارف": "『』 【】 「」 《》 〖〗 ﴾﴿ ⫷⫸ ░▒▓",
  "رموز يابانية وكورية": "ツ 々 〆 シ ッ の ゞ 乡 ㅤ 한 ㅋ 유 웃"
};
for (const [title, list] of Object.entries(LIB)) {
  const heading = document.createElement("h3");
  const grid = document.createElement("div");
  heading.textContent = title;
  grid.className = "grid small";
  /* ㅤ حرف فارغ يُستخدم كمسافة مخفية في أسماء الألعاب */
  grid.append(...list.split(" ").map(s => {
    const box = card(s);
    if (s === "\u3164") box.firstChild.textContent = "مسافة مخفية";
    return box;
  }));
  $("lib").append(heading, grid);
}

/* ===== 20 اسمًا جاهزًا ===== */
$("names").append(...[
  "꧁༒Shadow༒꧂", "亗 Ｋｉｌｌｅｒ 亗", "♛ 𝓛𝓮𝓰𝓮𝓷𝓭 ♛", "彡 Ghost 彡", "︻デ═一 Sniper", "『𝕻𝖍𝖆𝖓𝖙𝖔𝖒』", "꧁☬Dragon☬꧂", "♚ 𝐊𝐈𝐍𝐆 ♚", "×͜× 𝘿𝙚𝙫𝙞𝙡", "乂 Venom 乂",
  "么 ᴡᴏʟꜰ 么", "★彡 Ninja 彡★", "꧁الصقر꧂", "亗 الذئـب 亗", "♛ المـلك ♛", "『الأسطورة』", "彡 الشبح 彡", "☬ القناص ☬", "✿ نـور ✿", "⚔ الفـارس ⚔"
].map(card));

try { $("nameInput").value = (localStorage.getItem("styler-name") || "").slice(0, 20); } catch (e) {}
render();
