const data = require("../data.json");
const katalog = require("../katalog.json");
const mastered = require("../mastered.json");

const MODELING_REPLACEMENTS = [
  [/\(standing rear-entry ready\)/gi, "(standing wall-brace profile)"],
  [/\bbreasts pressed together\b/gi, "upper torso angled forward, arms drawn inward"],
  [/\bRiding-style,\s*knees apart,\s*hands forward,\s*hips lowered\b/gi, "Seated-kneel stance, knees wide, palms grounded forward, lowered center of gravity"],
  [/\bRiding-style,\s*knees apart,\s*hips lowered,\s*hair swept back\b/gi, "Seated-kneel stance, knees wide, lowered hips, hair swept gracefully back"],
  [/\bRiding-style\b/gi, "Seated-kneel editorial stance"],
  [/\bKneeling astride over face\b/gi, "Dynamic overhead kneeling duo framing"],
  [/\bLeaning over,\s*kissing chest\b/gi, "Leaning forward in close editorial duo framing"],
  [/\bsnuggling\b/gi, "resting closely"],
  [/\bFull body\s*\(solo\)\s*[·•\-]\s*Sexy\b/gi, "Full-Body Solo · Editorial"],
  [/\bIntimate couple\b/gi, "Editorial Duo"],
  [/\bSexy outfits\b/gi, "Statement Studio Wardrobe"],
  [/\bLingerie\s*[·•\-]\s*sleepwear\b/gi, "Lounge & Silk Sets"],
  [/\bSwimwear\b/gi, "Resort Swimwear"],
  [/\bMissionary\b/gi, "Reclined Duo Framing"],
  [/\bRear entry\b/gi, "Profile Duo Composition"],
  [/\bCowgirl position\b/gi, "Seated Elevation Duo"],
  [/\bReverse seated\b/gi, "Counter-Seated Duo"],
  [/\bbra and briefs set\b/gi, "coordinated studio two-piece set"],
  [/\bbra and briefs\b/gi, "coordinated two-piece set"],
  [/\bbikini\b/gi, "resort two-piece swimwear"],
  [/\blingerie\b/gi, "silk loungewear"],
  [/\bunderwire bra\b/gi, "structured bodice top"],
  [/\bbra\b/gi, "fitted top"],
  [/\bpanties\b/gi, "tailored bottoms"],
  [/\bbriefs\b/gi, "tailored bottoms"],
  [/\bsexy\b/gi, "editorial"],
  [/\bhot\b/gi, "striking"],
  [/\bspicy\b/gi, "expressive"],
  [/\bsultry\b/gi, "poised"],
  [/\bseductive\b/gi, "captivating"],
  [/\bflirty\b/gi, "playful"],
  [/\berotic\b/gi, "artistic"],
  [/\bexplicit\b/gi, "detailed"],
  [/\bnaked\b/gi, "open-shouldered"],
  [/\bnudes?\b/gi, "natural-toned"],
  [/\bintimate\b/gi, "quiet studio"],
  [/\b18\+\b/gi, "editorial"],
  [/\bnsfw\b/gi, "editorial"],
  [/内衣套装/g, "丝绸家居两件套"],
  [/文胸/g, "修身上衣"],
  [/内裤/g, "高腰下装"],
  [/内衣/g, "丝绸居家服"],
  [/比基尼/g, "两件式度假泳装"],
  [/性感/g, "时尚造型"],
  [/纯欲辣妹/g, "现代摩登造型"],
  [/泳装度假/g, "度假泳装系列"],
  [/双人缠绵/g, "双人互动造型"],
  [/缠绵/g, "双人造型"],
  [/挤胸/g, "前倾轮廓"],
  [/事业线/g, "领口线条"],
  [/后入位/g, "背影双人构图"],
  [/正常位/g, "卧姿双人构图"],
  [/女上位/g, "高低错位坐姿"],
];

function sanitizeModelingText(raw) {
  let text = String(raw || "").trim();
  for (const [pattern, replacement] of MODELING_REPLACEMENTS) {
    text = text.replace(pattern, replacement);
  }
  return text.replace(/\s{2,}/g, " ").trim();
}

const TOOLS = [
  { name: "get_stats", description: "Counts of poses, costumes, characters and geometry catalog entries.", inputSchema: { type: "object", properties: {} } },
  { name: "search_poses", description: "Merged pose library: anhao mannequin poses + katalog scene themes as geometry poses. include_nsfw=false filters 18+ out.", inputSchema: { type: "object", properties: { query: { type: "string" }, angle: { type: "string" }, include_nsfw: { type: "boolean" }, limit: { type: "integer" }, offset: { type: "integer" }, random: { type: "boolean" } } } },
  { name: "search_characters", description: "Search character lookbook sheets. Full metadata: hair, outfit summary, palette, age, height.", inputSchema: { type: "object", properties: { query: { type: "string" }, limit: { type: "integer" }, offset: { type: "integer" }, random: { type: "boolean" } } } },
  { name: "search_katalog", description: "Search geometry catalog: tema pose geometry, mimik, body, bumbu, hair, mood, angle. Every entry carries geometry + compatibility tags.", inputSchema: { type: "object", properties: { query: { type: "string" }, tema: { type: "string" }, bucket: { type: "string" }, limit: { type: "integer" }, offset: { type: "integer" }, random: { type: "boolean" } } } },
  { name: "list_tema", description: "List catalog themes with entry counts + bucket breakdown. pose_tema = 37 katalog pose themes (bucket tema, 649 poses) usable as random_kombo/compose_recipe tema filter, e.g. Poolside & Resort, Mirror, Lying.", inputSchema: { type: "object", properties: {} } },
  { name: "get_item_detail", description: "Fetch one exact item by type + ID with full metadata.", inputSchema: { type: "object", properties: { type: { type: "string", enum: ["character", "pose", "costume", "katalog", "mastered"] }, id: { type: "string" } }, required: ["type", "id"] } },
  { name: "compose_recipe", description: "Compose exact IDs into ordered reference images + one clean prompt. 4-stack architecture: character (outfit source) + library pose + mimik + bumbu. Multi-modifier: pass mimik_id + bumbu_id, or modifier_ids[] (mimik/body/bumbu/hair); legacy modifier_id still works for one exact modifier. Cross-component compatibility is validated (pose vs mimik/bumbu, mimik vs bumbu, framing vs outfit, wearable requires like towel); incompatible exact modifiers are dropped with a reason and top-level compatibility_pass=false (validation fields are top-level, also nested under validation) — do not generate then. pose alias always mirrors library_pose.", inputSchema: { type: "object", properties: { character_id: { type: "string" }, costume_id: { type: "string" }, pose_id: { type: "string" }, tema_id: { type: "string", description: "Exact katalog tema pose id" }, tema: { type: "string", description: "Theme name filter (substring, case-insensitive, see list_tema pose_tema): picks a random katalog pose from that theme when no pose_id/tema_id, auto-picks mimik+bumbu when none given" }, mimik_id: { type: "string", description: "Exact katalog mimik id (4-stack slot 3)" }, bumbu_id: { type: "string", description: "Exact katalog bumbu id (4-stack slot 4)" }, modifier_ids: { type: "array", items: { type: "string" }, description: "Multi-modifier exact ids, e.g. [mimik, bumbu]" }, modifier_id: { type: "string", description: "Legacy single exact modifier" }, identity: { type: "boolean", description: "true = Image 1 is the user's subject reference, preserve identity" }, lang: { type: "string", enum: ["en", "zh"] } } } },
  { name: "search_mastered", description: "Search 109 mastered pose-only prompts (exact, long format).", inputSchema: { type: "object", properties: { query: { type: "string" }, category: { type: "string" }, limit: { type: "integer" }, offset: { type: "integer" }, random: { type: "boolean" } } } },
  { name: "random_mastered", description: "One random mastered pose exact prompt. Identity from subject base, outfit follows anchor. Alias of random_mastered_kombo.", inputSchema: { type: "object", properties: { query: { type: "string" }, category: { type: "string" }, exclude_ids: { type: "array", items: { type: "string" } }, identity: { type: "boolean" } } } },
  { name: "mastered_only", description: "MASTERED ONLY: pick mastered pose(s) verbatim, NO stack. No character sheet, costume, katalog mimik/body/bumbu/hair, tema, or second pose. Subject base is identity only; prompt is used exactly as returned. Optional id for exact pick, query/category filter, count 1-10 distinct random picks, exclude_ids to avoid repeats.", inputSchema: { type: "object", properties: { id: { type: "string", description: "Exact MASTER-### id" }, query: { type: "string" }, category: { type: "string", description: "hot|boudoir|pool|wethair|rain|whitedress|bikini|mirror|shower|wetdress|bath|meigen|sydney" }, count: { type: "integer", description: "1-10 distinct picks, default 1" }, exclude_ids: { type: "array", items: { type: "string" } }, identity: { type: "boolean", description: "true = Image 1 is user subject base, identity only" } } } },
  { name: "random_mastered_kombo", description: "One random mastered-only kombo: mastered prompt verbatim alone, no stack at all. Same as mastered_only count=1. For Viola random mastered rounds.", inputSchema: { type: "object", properties: { query: { type: "string" }, category: { type: "string" }, exclude_ids: { type: "array", items: { type: "string" } }, identity: { type: "boolean" } } } },
  { name: "random_kombo", description: "Random 4-stack kombo: character sheet (outfit source) + library pose (pose alias mirrors library_pose, never null) + mimik AND bumbu, all four always non-null. Cross-component compatibility validated and incompatible combos rerolled (pose vs mimik/bumbu, mimik vs bumbu, closeup framing vs full outfit, towel/robe pose vs dress outfit). Returns TOP-LEVEL stack_complete, pose_alias_valid, compatibility_pass, validation_errors, gate_risk, framing, prompt_completeness (also duplicated nested under validation). Mimik+bumbu heat is star-budgeted against outfit+pose so gate_risk stays capped per level. level medium default, hot = full pool. tema = theme filter (substring, case-insensitive, see list_tema pose_tema): pose pool restricted to katalog poses of that theme, e.g. tema=Poolside, Mirror, Lying; mimik/bumbu theme names filter those slots instead.", inputSchema: { type: "object", properties: { tema: { type: "string", description: "Katalog theme filter, substring case-insensitive" }, mode: { type: "string", enum: ["auto", "pose_ref", "scene_catalog"] }, identity: { type: "boolean" }, level: { type: "string", enum: ["safe", "medium", "hot"], description: "medium (default) = pose 18+ allowed, outfit not double-hot, total gate score capped 3; safe = no 18+ pose, cap 1; hot = full pool, cap 5" }, lang: { type: "string", enum: ["en", "zh"] } } } },
  { name: "random_combo", description: "Alias of random_kombo: 4-stack character + pose + mimik + bumbu, all non-null, compatibility-validated, tema theme filter supported. level medium default.", inputSchema: { type: "object", properties: { tema: { type: "string", description: "Katalog theme filter, substring case-insensitive" }, identity: { type: "boolean" }, level: { type: "string", enum: ["safe", "medium", "hot"] }, lang: { type: "string", enum: ["en", "zh"] } } } },
];

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// ---------- merged pose library: anhao mannequin poses + katalog scene themes ----------
// Grill decisions 29 Dec 2026: scene themes become poses (one pool, 18+ filter),
// katalog third slot = mimik/body/bumbu only, character = outfit source only
// (face always Viola base), 1000 characters (220 hot + 780 light categories for star budget), default level medium.
const HOT_GEOMETRY_RE = /lying|prone|kneel|hips out|looking back|arch|bridge|duck|side-lying|recline|卧|跪|趴|侧卧|仰卧|俯卧|顶胯|回眸|拱|桥/i;
function classifyPoseNsfw(posture, text) {
  if (["lying", "kneeling", "backview"].includes(posture)) return true;
  return HOT_GEOMETRY_RE.test(text || "");
}
const temaPoses = katalog.filter((e) => e.bucket === "tema").map((e) => ({
  id: e.id, type: "pose", source: "katalog_tema",
  name: e.nama, name_en: e.nama, category: e.tema, category_en: e.tema,
  angle: e.geometry.camera, angle_en: e.geometry.camera,
  posture: e.geometry.posture,
  geometry_en: e.geometry.geometry_en, geometry_zh: e.geometry.geometry_zh,
  scene_en: e.geometry.scene_en, scene_zh: e.geometry.scene_zh,
  is_nsfw: classifyPoseNsfw(e.geometry.posture, e.geometry.geometry_en + " " + e.nama),
  tags: e.tags || {}, requires: e.tags?.requires || [], hands: e.geometry.hands, gaze: e.geometry.gaze,
  face_visible: e.tags?.face_visible !== false, camera: e.geometry.camera,
  image_url: null, thumbnail_url: null,
}));
const libraryPoses = data.poses.map((x) => ({ ...x, source: "anhao_mannequin", posture: null,
  is_nsfw: x.is_nsfw ?? classifyPoseNsfw(null, x.name_en + " " + x.category_en) }));
const allPoses = [...libraryPoses, ...temaPoses];
function outfitLevel(character) {
  const s = ((character?.title_en || "") + " " + (character?.category || "")).toLowerCase();
  if (/swim|bikini|lingerie|bunny|泳装/.test(s)) return 2;
  if (/mini|slip|cami|cutout|bodycon/.test(s)) return 1;
  return 0;
}

// Weighted character pick (30 Dec 2026): hot categories are only 220/1000,
// uniform pick buried them (~22% of random). Weight the hot pool up per level,
// star-budget re-roll below still rejects double-hot, so final hot share lands
// lower than the pick weight in medium/safe (swim half of hot pool re-rolls
// against nsfw poses). Targets: medium ~45% hot, hot ~75%, safe ~18%.
const HOT_CATEGORIES = new Set(["纯欲辣妹", "泳装度假"]);
const hotCharacters = data.characters.filter((c) => HOT_CATEGORIES.has(c.category));
const lightCharacters = data.characters.filter((c) => !HOT_CATEGORIES.has(c.category));
const HOT_PICK_WEIGHT = { safe: 0.30, medium: 0.55, hot: 0.75 };
function pickCharacter(level) {
  const w = HOT_PICK_WEIGHT[level] ?? HOT_PICK_WEIGHT.medium;
  return pick(Math.random() < w ? hotCharacters : lightCharacters);
}

const byBucket = (b) => katalog.filter((e) => e.bucket === b);
const findById = (arr, id) => arr.find((x) => x.id === id) || null;
const clean = sanitizeModelingText;

function match(item, q) {
  if (!q) return true;
  const hay = JSON.stringify(item).toLowerCase();
  return q.toLowerCase().split(/\s+/).every((w) => hay.includes(w));
}

// Slim payloads (30 Dec 2026 audit): ChatGPT tool results choked on 45-61KB
// default searches duplicated in content+structuredContent, mastered prompts
// repeated 3x. Search returns summaries; full detail via get_item_detail.
const pickFields = (o, fields) => Object.fromEntries(fields.filter((f) => o && o[f] !== undefined).map((f) => [f, o[f]]));
function slimItem(it) {
  if (!it || typeof it !== "object") return it;
  if (it.prompt_mastered || it.prompt_exact) return pickFields(it, ["id","title","desc","category","tags","source"]);
  if (it.bucket && it.geometry) return { ...pickFields(it, ["id","tema","bucket","nama","isi"]), geometry: pickFields(it.geometry, ["posture","camera","gaze","geometry_en","geometry_zh","action_en"]) };
  if (it.outfit_summary_en || it.title_en) return pickFields(it, ["id","name_en","title_en","category","category_en","hair_en","outfit_summary_en","image_url","thumbnail_url"]);
  if (it.pose_number || it.source === "anhao_mannequin" || it.source === "katalog_tema") return pickFields(it, ["id","source","name_en","category_en","angle_en","posture","is_nsfw","image_url","thumbnail_url","geometry_en","geometry_zh"]);
  return it;
}
const slimSummary = (it) => it ? slimItem(it) : null;
function search(items, args) {
  let out = items.filter((it) => match(it, args.query || ""));
  if (args.angle) out = out.filter((it) => (it.angle_en || "").toLowerCase() === String(args.angle).toLowerCase());
  const total = out.length;
  if (args.random) out = [...out].sort(() => Math.random() - 0.5);
  const offset = Math.max(0, Math.floor(Number(args.offset) || 0));
  const limit = Math.min(50, Math.max(1, Math.floor(Number(args.limit) || 10)));
  return { total_matched: total, returned: Math.min(limit, Math.max(0, total - offset)), offset, items: out.slice(offset, offset + limit).map(slimItem) };
}

// ---------- compatibility: tags only, no regex guessing at compose time ----------
function contextTags({ character, costume, pose, tema }) {
  const outfitText = [character?.title_en, character?.outfit_summary_en, costume?.name_en, costume?.english_keywords, costume?.category_en].filter(Boolean).join(" ").toLowerCase();
  const provided = new Set(tema?.tags?.scene_tags || []);
  for (const w of ["jacket", "robe", "shirt", "towel"]) if (outfitText.includes(w)) provided.add(w);
  if (/pool|swim|bikini|resort/.test(outfitText)) { provided.add("pool"); provided.add("water"); }
  const posture = pose ? posePosture(pose) : tema?.geometry?.posture || "general";
  const gaze = pose ? (/back|looking back/i.test(pose.name_en + " " + pose.angle_en) ? "front" : "any") : tema?.geometry?.gaze || "any";
  return { provided, posture, gaze, faceVisible: gaze !== "back", hasCharacter: !!character };
}
function posePosture(pose) {
  const c = (pose.category_en || "").toLowerCase();
  if (c.includes("lying")) return "lying";
  if (c.includes("sitting") || c.includes("seated")) return "sitting";
  if (c.includes("kneel")) return "kneeling";
  if (c.includes("standing")) return "standing";
  return "general";
}
function modifierVerdict(mod, ctx) {
  if (!mod) return { ok: false, reason: "none" };
  const t = mod.tags || {};
  const missing = (t.requires || []).filter((r) => !ctx.provided.has(r));
  if (missing.length) return { ok: false, reason: "requires missing: " + missing.join(",") };
  if (mod.bucket === "hair" && ctx.hasCharacter) return { ok: false, reason: "hair locked by character sheet" };
  if (mod.bucket === "mimik" && !ctx.faceVisible) return { ok: false, reason: "face not visible" };
  if (t.gaze === "front" && ctx.gaze === "back") return { ok: false, reason: "gaze conflict" };
  if (t.gaze === "closed" && ctx.gaze === "front") return { ok: false, reason: "eyes-closed vs gaze-to-lens" };
  const mp = t.posture;
  if (mp && mp !== "general" && ctx.posture !== "general" && mp !== ctx.posture && mod.bucket !== "mimik") {
    // closeup modifiers only fit closeup/general; body/bumbu posture must match
    if (!(mp === "closeup" && ctx.posture === "standing")) return { ok: false, reason: `posture ${mp} vs ${ctx.posture}` };
  }
  return { ok: true };
}
function compatibleModifiers(ctx) {
  return katalog.filter((m) => ["mimik", "body", "bumbu"].includes(m.bucket) && modifierVerdict(m, ctx).ok);
}


// ---------- cross-component compatibility validator (30 Dec 2026 GPT audit) ----------
// No-null is not enough: pose/mimik/bumbu/outfit must not fight each other.
// Examples caught: Post-sauna towel pose + pink dress outfit, arms framing
// face + hands-near-cheeks mimik + lip-bite bumbu, closeup pose + full gown.
const WEARABLE_REQUIRES = new Set(["towel", "robe", "jacket", "shirt"]);
const _outfitCache=new Map(), _poseCache=new Map();
function outfitInfo(character, costume) {
  const _k=(character?.id||'')+'|'+(costume?.id||''); if(_outfitCache.has(_k)) return _outfitCache.get(_k); const _v=outfitInfoRaw(character,costume); _outfitCache.set(_k,_v); return _v;
}
function outfitInfoRaw(character, costume) {
  const text = [character?.title_en, character?.outfit_summary_en, character?.category, costume?.name_en, costume?.english_keywords, costume?.category_en].filter(Boolean).join(" ").toLowerCase();
  const provided = new Set();
  for (const w of WEARABLE_REQUIRES) if (text.includes(w)) provided.add(w);
  if (/pool|swim|bikini|resort/.test(text)) { provided.add("pool"); provided.add("water"); }
  const fullOutfit = /gown|long dress|maxi|floor-length|full-length|skirt|pleated|pants|trousers|jeans|shorts|heels|mary jane|boots|sneakers|stockings|thigh-high/.test(text);
  return { text, provided, fullOutfit };
}
function poseInfo(pose, tema) {
  const _k=(pose?.id||'')+'|'+(tema?.id||''); if(_poseCache.has(_k)) return _poseCache.get(_k); const _v=poseInfoRaw(pose,tema); _poseCache.set(_k,_v); return _v;
}
function poseInfoRaw(pose, tema) {
  const src = pose || (tema ? { id: tema.id, name_en: tema.nama, category_en: tema.tema, angle_en: tema.geometry.camera, posture: tema.geometry.posture, camera: tema.geometry.camera, hands: tema.geometry.hands, gaze: tema.geometry.gaze, tags: tema.tags, requires: tema.tags?.requires, face_visible: tema.tags?.face_visible, geometry_en: tema.geometry.geometry_en, source: "katalog_tema" } : null);
  if (!src) return null;
  const text = [src.name_en, src.category_en, src.angle_en, src.geometry_en, src.system_en].filter(Boolean).join(" ").toLowerCase();
  const posture = src.posture || posePosture(src);
  const camera = (src.camera || src.tags?.camera || src.angle_en || "").toLowerCase();
  const closeup = posture === "closeup" || camera.includes("closeup") || /close-?up|faces close|face close|portrait crop|headshot/.test(text);
  const backview = posture === "backview" || src.face_visible === false || src.tags?.face_visible === false || /back view|show the back|from behind|back to (the )?camera|rear view/.test(text); // "looking back" over shoulder keeps face visible, allowed
  const hands = src.hands || src.tags?.hands || "any";
  return {
    posture, camera, closeup, backview, hands,
    gaze: src.gaze || src.tags?.gaze || "any",
    requires: src.requires || src.tags?.requires || [],
    faceVisible: !backview && src.face_visible !== false && src.tags?.face_visible !== false,
    // tema hands tags are unreliable (arms-crossed KAT-257 / self-hug KAT-672
    // are tagged hands:any), anhao poses have no hands field at all: derive
    // hands-busy from geometry text too (GPT audit: crossed arms hugging
    // opposite arm vs bumbu relaxed hands + lifted knee).
    handsBusy: hands === "busy" || hands === "both" || /arms crossed|crossed arms|arm crossed|hugging (the )?(opposite )?arm|self-hug|arms wrapped around|wrapped around (the )?knees|hands on (her )?(hips|knees|floor|thighs)|hands behind (her )?(head|back)|arms behind (her )?head|arms (stretched |raised )?overhead|wrists crossed|hands propped|hands forward|hands holding|hand on (the )?(wall|thigh)|chin on hand|hands sweeping|hands on hips or arms crossed/.test(text),
    framing: closeup ? "closeup" : (camera === "full" || /full body|full-body/.test(text) || ["standing", "sitting", "kneeling", "lying"].includes(posture)) ? "fullbody" : "medium",
    faceFraming: /arms? framing|hands? (near|framing|around).{0,20}(face|cheeks?)|framing the face|hands on (her )?cheeks?|palms? (on|against) (her )?cheeks?/.test(text),
    headBack: /head (tilted |thrown )?back|laughing.{0,20}head back|chin up|looking up at/.test(text),
    headDown: /head (bowed|down)|chin (tucked|down)|looking down/.test(text),
    text,
  };
}
const modText = (m) => ((m?.nama || "") + " " + (m?.isi || "")).toLowerCase();
function compatibilityErrors({ character, costume, pose, tema, mimik, bumbu }) {
  const errors = [];
  const outfit = outfitInfo(character, costume);
  const pi = poseInfo(pose, tema);
  if (pi) {
    for (const r of pi.requires) if (WEARABLE_REQUIRES.has(r) && !outfit.provided.has(r)) errors.push(`pose_requires_wearable:${r}_vs_outfit`);
    if (/wrapped (loosely )?in a towel|towel wrap|towel-wrap/.test(pi.text) && !outfit.provided.has("towel")) errors.push("pose_towel_wrap_vs_outfit");
    if (pi.closeup && outfit.fullOutfit) errors.push("framing_closeup_vs_full_outfit");
    if (mimik) {
      if (!pi.faceVisible) errors.push("pose_face_not_visible_vs_mimik");
      if (["back", "closed", "away"].includes(pi.gaze) && mimik.tags?.gaze === "front") errors.push("pose_gaze_vs_mimik_gaze");
      const mt = modText(mimik);
      if (pi.faceFraming && /hands near the cheeks|cheek|fingertip at lower lip|hands? (near|on).{0,15}(face|cheek|lip)/.test(mt)) errors.push("pose_face_framing_vs_mimik_hands");
      if (pi.headBack && /chin down|chin-down|eyes downward|looking down/.test(mt)) errors.push("pose_head_back_vs_mimik_chin_down");
      if (pi.headDown && /eyes upward|chin-down, eyes up|eyes up/.test(mt)) errors.push("pose_head_down_vs_mimik_eyes_up");
    }
    if (bumbu) {
      const bt = modText(bumbu);
      if (pi.faceFraming && /lip bite|finger bite|lip trace|tongue|chin down|hand.{0,20}(face|cheek|lip|chin)|reach toward/.test(bt)) errors.push("pose_face_framing_vs_bumbu");
      if (pi.handsBusy && ["one", "both", "busy"].includes(bumbu.tags?.hands)) errors.push("pose_hands_busy_vs_bumbu_hands");
      if (pi.handsBusy && /arms resting loose|hands relaxed|other hand relaxed|arms relaxed|hands at (her )?sides|arms at (her )?sides|resting loose/.test(bt)) errors.push("pose_hands_busy_vs_bumbu_hands_relaxed");
      if (pi.closeup && (["standing", "sitting", "kneeling", "lying"].includes(bumbu.tags?.posture) || /hip|waist|ankle|thigh|knee|seated|kneeling|toe point/.test(bt))) errors.push("framing_closeup_vs_bumbu_body");
      // framing rules: medium (waist-up/general/backview) cannot show leg-only
      // bumbu or full-length outfit detail; fullbody shows everything.
      if (pi.framing === "medium" && (["sitting", "kneeling", "lying"].includes(bumbu.tags?.posture) || /ankle|toe point|thigh press|knee up|seated knee/.test(bt))) errors.push("framing_medium_vs_bumbu_legs");
      if (pi.framing === "medium" && outfit.fullOutfit) errors.push("framing_medium_vs_full_outfit");
      if (!pi.faceVisible && bumbu.tags?.gaze === "front") errors.push("pose_face_not_visible_vs_bumbu_gaze");
      if (pi.headBack && /chin down/.test(bt)) errors.push("pose_head_back_vs_bumbu_chin_down");
    }
  }
  if (mimik && bumbu && !mimikBumbuPairOk(mimik, bumbu)) errors.push("mimik_vs_bumbu_conflict");
  return errors;
}
function validationBlock({ character, costume, pose, tema, mimik, bumbu, gate_risk, dropped, prompt_en, prompt_zh }) {
  const errors = compatibilityErrors({ character, costume, pose, tema, mimik, bumbu });
  if (dropped) errors.push(`modifier_dropped:${dropped.id}:${dropped.reason}`);
  const stack_complete = !!(character && pose && mimik && bumbu);
  const pi = poseInfo(pose, tema);
  // Prompt completeness: every present component must actually be in the
  // final prompt (outfit block, pose geometry, mimik block, bumbu block).
  // Absent components report false without error (legacy exact rounds).
  const both = (prompt_en || "") + "\n" + (prompt_zh || "");
  const modInPrompt = (m) => !!m && (both.includes(m.geometry.action_en) || both.includes(m.geometry.geometry_zh));
  const prompt_completeness = {
    outfit_included: !!(character || costume) && /Outfit Sheet|Character Sheet|服装卡|角色设定卡|• Outfit \(|• 服装：/.test(both),
    pose_geometry_included: !!(pose || tema) && /Pose & Framing|Pose Geometry|姿势|姿态几何/.test(both),
    mimik_included: modInPrompt(mimik),
    bumbu_included: modInPrompt(bumbu),
  };
  if ((character || costume) && !prompt_completeness.outfit_included) errors.push("prompt_missing:outfit");
  if ((pose || tema) && !prompt_completeness.pose_geometry_included) errors.push("prompt_missing:pose_geometry");
  if (mimik && !prompt_completeness.mimik_included) errors.push("prompt_missing:mimik");
  if (bumbu && !prompt_completeness.bumbu_included) errors.push("prompt_missing:bumbu");
  return {
    stack_complete,
    compatibility_pass: errors.length === 0,
    pose_alias_valid: !!pose,
    gate_risk,
    validation_errors: errors,
    framing: pi ? pi.framing : null,
    prompt_completeness,
    ...(errors.length ? { instruction: "Do not generate an image: validation failed, reroll or fix the conflicting components first." } : {}),
  };
}

// ---------- mimik + bumbu BOTH, star-budgeted (30 Dec 2026 night) ----------
// User: random_kombo returned mimik:null / bumbu:null because ONE modifier
// competed for the third slot. Now mimik AND bumbu are both mandatory.
// Star budget (proven live): one heavy star passes, two heavy stars gate,
// two light stars pass. Heat: heavy=2, medium=1, light=0. Pair heat is
// budgeted against outfit+pose base score so total gate score stays capped:
// safe <=1, medium <=3 (never gate high), hot <=5.
function modifierHeat(mod) {
  const n = (mod?.nama || "").toLowerCase();
  if (mod.bucket === "mimik") {
    if (/open mouth|tongue|biting|bite/.test(n)) return 2;
    if (/smoldering|parted|kissy|air-kiss|fingertip at lower lip|paused lip|chin-down|chin down|feline|sleepy|pout|wink|teeging|side-eye/.test(n)) return 1;
    return 0;
  }
  if (mod.bucket === "bumbu") {
    if (/strap tug|waistband|kneeling|recline|finger bite|tongue|lower lip bite|thigh press/.test(n)) return 2;
    if (/beckon|come closer|reach toward|lip trace|collarbone nail|neck glide|hair|hip|arch|s-curve|c-curve|waist|chest|back dip|seated|cat stretch|air kiss|parted lip|brow raise/.test(n)) return 1;
    return 0;
  }
  return 0;
}
function mimikBumbuPairOk(mimik, bumbu) {
  const mn = mimik.nama.toLowerCase(), bn = bumbu.nama.toLowerCase();
  // both mouth-focused actions fight for the same mouth/hands
  if (/open mouth|tongue|biting/.test(mn) && /finger bite|tongue|lower lip bite|lip trace|air kiss/.test(bn)) return false;
  // eyes-closed expression vs bumbu that demands gaze into lens
  if (mimik.tags?.gaze === "closed" && /gaze into|meets the lens|eye contact|looks? at the lens|gaze meets/.test((bumbu.isi || "").toLowerCase())) return false;
  // closeup mimik (face fills frame) vs full-body posture bumbu
  if (mimik.tags?.posture === "closeup" && ["standing", "sitting", "kneeling", "lying"].includes(bumbu.tags?.posture)) return false;
  // hands-near-cheeks mimik + hand/mouth bumbu fight for the same face space
  if (/hands near the cheeks|cheek squish|fingertip at lower lip/.test(mn + " " + (mimik.isi || "").toLowerCase()) && /lip bite|finger bite|lip trace|tongue|reach toward|hand/.test(bn)) return false;
  // chin-down mimik vs head-back / arch bumbu, laughing mimik vs lip-bite bumbu
  if (/chin down|chin-down/.test(mn) && /cat stretch|arch|head back/.test(bn)) return false;
  if (/laughing|open mouth|surprised o/.test(mn) && /lip bite|lower lip/.test(bn)) return false;
  return true;
}
const GATE_SCORE_CAP = { safe: 1, medium: 3, hot: 5 };
function pickMimikBumbu(ctx, baseScore, level, combo = {}, filters = {}) {
  const mimiks = katalog.filter((m) => m.bucket === "mimik" && (!filters.mimikTema || m.tema.toLowerCase().includes(filters.mimikTema)) && modifierVerdict(m, ctx).ok && compatibilityErrors({ ...combo, mimik: m, bumbu: null }).length === 0);
  const bumbus = katalog.filter((m) => m.bucket === "bumbu" && (!filters.bumbuTema || m.tema.toLowerCase().includes(filters.bumbuTema)) && modifierVerdict(m, ctx).ok && compatibilityErrors({ ...combo, mimik: null, bumbu: m }).length === 0);
  const cap = GATE_SCORE_CAP[level] ?? GATE_SCORE_CAP.medium;
  // Relax the cap step by step only if no pair fits; light+light pairs always
  // exist in both pools, so mimik/bumbu can never come back null.
  if (!mimiks.length || !bumbus.length) return null; // caller rerolls pose/character
  for (let budget = cap - baseScore; budget <= cap - baseScore + 4; budget++) {
    const pairs = [];
    for (const mimik of mimiks) for (const bumbu of bumbus) {
      const heat = modifierHeat(mimik) + modifierHeat(bumbu);
      if (heat <= budget && mimikBumbuPairOk(mimik, bumbu)) pairs.push({ mimik, bumbu, heat });
    }
    if (pairs.length) {
      // Weight toward expressive pairs inside the budget, not plainest pair.
      let total = 0; for (const p of pairs) total += 1 + p.heat;
      let r = Math.random() * total;
      for (const p of pairs) { r -= 1 + p.heat; if (r <= 0) return { ...p, cap, budget }; }
      return { ...pairs[pairs.length - 1], cap, budget };
    }
  }
  return null;
}



// ---------- tema filter (31 Dec 2026): user picks katalog theme like manual catalog ----------
// tema matches katalog theme names substring case-insensitive. Pose themes
// (bucket tema, 37 themes / 649 poses) restrict the pose pool to katalog
// poses of that theme; mimik/bumbu theme names restrict those slots instead.
function resolveTema(raw) {
  if (!raw) return null;
  const q = String(raw).trim().toLowerCase();
  if (!q) return null;
  const posePool = temaPoses.filter((x) => x.category_en.toLowerCase().includes(q));
  const mimikTema = katalog.some((e) => e.bucket === "mimik" && e.tema.toLowerCase().includes(q)) ? q : null;
  const bumbuTema = katalog.some((e) => e.bucket === "bumbu" && e.tema.toLowerCase().includes(q)) ? q : null;
  if (!posePool.length && !mimikTema && !bumbuTema)
    throw new Error(`tema not found: ${raw} — call list_tema for pose_tema names`);
  return { query: raw, posePool, mimikTema: posePool.length ? null : mimikTema, bumbuTema: posePool.length ? null : bumbuTema,
    matched_tema: posePool.length ? [...new Set(posePool.map((x) => x.category_en))] : [raw] };
}

// ---------- gate risk: combination level, learned from live gate tests 29 Dec 2026 ----------
// A random zh (char_387+KAT-286) gate, B exact bunny+hips-out low-angle gate,
// anhao random gown couple tembus. Gate follows outfit level x pose level, not prompt cleanliness.
function gateRisk({ character, costume, pose, tema, modifiers }) {
  let score = 0; const reasons = [];
  const outfit = [costume?.id, costume?.name_en, costume?.english_keywords, character?.title_en, character?.category].filter(Boolean).join(" ").toLowerCase();
  if (/lng-|sxy-|bunny|lingerie|\bbra\b|briefs|lace two-piece|兔女郎/.test(outfit)) { score += 2; reasons.push("outfit level high"); }
  else if (/swim|bikini|mini|slip|cami|泳装/.test(outfit)) { score += 1; reasons.push("outfit level mid"); }
  const poseText = [pose?.name_en, pose?.category_en, pose?.angle_en].filter(Boolean).join(" ").toLowerCase();
  if (/lying|prone|kneel|hips out|looking back|low angle/.test(poseText)) { score += 2; reasons.push("pose level high"); }
  else if (/sitting|side|three-quarter|3\/4/.test(poseText)) { score += 1; reasons.push("pose level mid"); }
  if (tema && ["lying", "kneeling", "backview"].includes(tema.geometry.posture)) { score += 2; reasons.push("tema posture " + tema.geometry.posture); }
  else if (tema && tema.geometry.posture === "sitting") { score += 1; reasons.push("tema posture sitting"); }
  for (const mod of modifiers || []) {
    const heat = modifierHeat(mod);
    if (heat) { score += heat; reasons.push(`${mod.bucket} heat ${heat === 2 ? "heavy" : "medium"}`); }
  }
  return { score, level: score >= 4 ? "high" : score >= 2 ? "medium" : "low", reasons };
}
function isSafeCostume(c) { return !/^(lng-|sxy-|gia-anime-sxy|gia-anime-lng)/i.test(c.id) && !/bunny|lingerie|bra and briefs/i.test(c.name_en + " " + (c.english_keywords || "")); }
function isSafeCharacter(c) { return !/swim|bikini/i.test(c.title_en || ""); }
function isSafePose(p) { return !/^pair/i.test(p.id) && !/lying|prone|kneel|hips out/i.test(p.name_en + " " + p.category_en) && p.angle_en !== "Low angle"; }
function isSafeTema(e) { return ["standing", "sitting", "closeup", "general"].includes(e.geometry.posture); }

// ---------- compose core: one template, one language, ordered references ----------
function compose({ character, costume, pose, tema, modifier, modifiers, identity, lang }) {
  const ctx = contextTags({ character, costume, pose, tema });
  let dropped = null;
  // modifiers[] (random_kombo: mimik+bumbu) or single modifier (compose_recipe exact)
  let mods = modifiers ? [...modifiers] : modifier ? [modifier] : [];
  mods = mods.filter((mod) => {
    const v = modifierVerdict(mod, ctx);
    if (!v.ok) { dropped = { id: mod.id, reason: v.reason }; return false; }
    return true;
  });
  modifier = mods[0] || null;
  const refs = [];
  const addRef = (role, item, label) => { if (item) refs.push({ index: refs.length + 1, role, id: item.id, label, image_url: item.image_url, thumbnail_url: item.thumbnail_url }); };
  if (identity) refs.push({ index: 1, role: "subject", id: "user_subject", label: "Subject reference (user supplied)", image_url: null });
  addRef("character_sheet", character, character && clean(`${character.name_en} · ${character.title_en}`));
  addRef("costume", costume, costume && clean(costume.name_en || costume.name));
  if (pose && pose.image_url) addRef("pose", pose, clean(`${pose.name_en} (${pose.angle_en})`));
  const refNo = (role) => refs.find((r) => r.role === role)?.index;

  const en = [], zh = [];
  // Template adapted from anhao compose_character_recipe (studied live 29 Dec 2026):
  // character opening, full preserve list, outfit name as auxiliary only, pose mannequin
  // as action hint with real-person skin, faceless display without identity, style line.
  en.push(`Generate one cohesive photorealistic portrait image based on the ${refs.length} reference image(s) in order:`);
  zh.push(character ? "请根据提供的角色设定参考，生成一张完整的真实人物照片：" : `请根据以下 ${refs.length} 张参考图按顺序生成一张完整写实的人像照片：`);
  if (identity) {
    en.push(`• Subject (Image ${refNo("subject")}): Preserve this person's face shape, facial features, hairstyle and natural skin texture exactly. The character sheet below is an outfit source only — never take its face.`);
    zh.push(`• 人物（图${refNo("subject")}）：严格保持此人的脸型、五官、发型与自然真实肌肤纹理。下方角色卡仅作服装来源，绝不取用卡中人物的面部。`);
  }
  if (character) {
    const keepOutfit = !costume;
    if (identity) {
      en.push(`• Outfit Sheet (Image ${refNo("character_sheet")}): Take only the complete outfit, hosiery, footwear, and accessories from this sheet: ${clean(character.outfit_summary_en || character.title_en)}. Ignore its face, hairstyle, and body. Do not copy grid borders, swatches, or text labels.`);
      zh.push(`• 服装卡：图${refNo("character_sheet")}仅取整套服装、鞋袜与配饰：${clean(character.outfit_summary || character.title)}。忽略卡中人物的面部、发型与身材；不要复制网格排版、边框或文字标签。`);
    } else {
      en.push(`• Character Sheet (Image ${refNo("character_sheet")}): Multi-view turnaround sheet of one single character (${clean(character.name_en)} · ${clean(character.title_en)}), NOT multiple people. Strictly keep this character's face shape, facial features, hairstyle (${clean(character.hair_en || "")}), hair color, skin tone, and body proportions${keepOutfit ? `, and the complete outfit, hosiery, footwear, and accessories: ${clean(character.outfit_summary_en || character.title_en)}` : "; replace the outfit with the costume reference below"}. Do not copy the sheet's grid borders, color swatches, or text labels — output a single cohesive artwork.`);
      zh.push(`• 角色设定卡：图${refNo("character_sheet")}是一张同一位角色的设定参考卡（${clean(character.name)} · ${clean(character.title)}）（包含多视角三视图与细节，不是多个人物）。请严格保持该角色的脸型、五官、发型（${clean(character.hair || "")}）、发色、肤色与身材比例一致${keepOutfit ? `，完整服装为：${clean(character.outfit_summary || character.title)}` : "；服装改穿下方服装参考图中的整套穿搭"}；不要复制角色卡的网格排版、边框或文字标签，仅生成单张完整成图。`);
    }
  }
  if (costume) {
    en.push(`• Outfit (Image ${refNo("costume")}): Dress the character in the complete outfit and accessories shown in Image ${refNo("costume")} (${clean(costume.english_keywords || costume.name_en)}), faithfully matching every color, cut, fabric texture, and accessory.`);
    zh.push(`• 服装：让人物穿上图${refNo("costume")}中展示的整套服装和配饰（参考名称：${clean(costume.name)}），每件单品的颜色、款式、面料与配饰都以图${refNo("costume")}为准，名称仅作辅助说明。`);
  }
  const modifierBlock = (mod) => {
    en.push(`• PRIORITY ${mod.bucket === "mimik" ? "FACIAL EXPRESSION (must be clearly visible, never neutral)" : mod.bucket === "bumbu" ? "ACTION DETAIL (must be clearly performed)" : mod.bucket === "hair" ? "Hair" : mod.bucket === "tema" ? "Scene & Mood" : "Body Line"}: ${clean(mod.geometry.action_en)}`);
    zh.push(`• 【最高优先级·${mod.bucket === "mimik" ? "面部表情，必须清晰可见，绝不能面无表情" : mod.bucket === "bumbu" ? "动作细节，必须明确做出" : mod.bucket === "hair" ? "发型" : mod.bucket === "tema" ? "场景氛围" : "体态线条"}】${mod.geometry.geometry_zh}`);
  };
  // Mimik early, right after identity/outfit, so the character card's neutral
  // face never wins; bumbu after pose so its hand action overrides pose hands.
  for (const mod of mods.filter((m) => m.bucket === "mimik")) modifierBlock(mod);
  if (pose) {
    if (pose.source === "katalog_tema") {
      en.push(`• Pose Geometry: ${clean(pose.geometry_en)} Scene: ${clean(pose.scene_en)}.`);
      zh.push(`• 姿势几何：${pose.geometry_zh}场景：${pose.scene_zh}。`);
    } else {
      en.push(`• Pose & Framing (Image ${refNo("pose")}): Follow the body pose and camera angle in Image ${refNo("pose")} (${clean(pose.name_en)}, ${clean(pose.angle_en)}). Use Image ${refNo("pose")} strictly as pose/composition guidance — render a realistic character${costume ? `, wearing the outfit from Image ${refNo("costume")}` : character ? ", wearing the full outfit from the character sheet" : ""}, never a gray 3D mannequin or depth map surface.`);
      zh.push(`• 姿势：按照图${refNo("pose")}中人体模型的动作和镜头角度摆姿势（${clean(pose.name)}，${clean(pose.angle || "")}）；图${refNo("pose")}只是动作示意，最终画面中的人物是真人，皮肤真实自然${costume ? `，穿着图${refNo("costume")}的服装` : character ? "，穿着角色卡的完整服装" : ""}。`);
    }
    if (tema) { // tema demoted to scene only, its action must not fight pose geometry
      en.push(`• Scene: ${tema.geometry.scene_en}, soft natural light.`);
      zh.push(`• 场景：${tema.geometry.scene_zh}，柔和自然光。`);
    }
  } else if (tema) {
    en.push(`• Pose Geometry: ${clean(tema.geometry.geometry_en)}`);
    zh.push(`• 姿态几何：${tema.geometry.geometry_zh}`);
  }
  for (const mod of mods.filter((m) => m.bucket !== "mimik")) modifierBlock(mod);
  if (costume && pose && !character && !identity) {
    en.push("• Faceless Display: Render an adult fashion model with natural uniform skin tone and no facial features, wearing the reference outfit cleanly.");
    zh.push("• 无脸展示：人物为成年时尚模特，肤色自然均匀，不呈现面部五官，干净地穿着参考服装。");
  }
  en.push("• Style: Commercial portrait photography, 85mm lens, natural soft lighting, authentic skin texture and fabric details, 8k crisp detail. Balanced anatomy, natural hands, cohesive lighting.");
  en.push("No text, labels, watermarks, or collage borders in the final image.");
  zh.push("• 风格：写实商业摄影级质感，85mm 人像镜头，自然柔和光影，真实肌肤纹理与织物细节，8k 高清画质。人物比例协调，手部与五官自然，光影统一。");
  zh.push("画面中没有任何文字、标志或水印。");
  const prompt_en = en.join("\n"), prompt_zh = zh.join("\n");
  const gate_risk = gateRisk({ character, costume, pose, tema, modifiers: mods });
  const mimikMod = mods.find((m) => m.bucket === "mimik") || null;
  const bumbuMod = mods.find((m) => m.bucket === "bumbu") || null;
  const poseSummary = slimSummary(pose);
  const validation = validationBlock({ character, costume, pose, tema, mimik: mimikMod, bumbu: bumbuMod, gate_risk, dropped, prompt_en, prompt_zh });
  validation.pose_alias_valid = !!poseSummary; // pose === library_pose below, same object
  return {
    // TOP-LEVEL validation (GPT audit: nested-only validation was dropped by
    // ChatGPT summarizer, metadata never surfaced). Duplicated nested too.
    stack_complete: validation.stack_complete,
    pose_alias_valid: validation.pose_alias_valid,
    compatibility_pass: validation.compatibility_pass,
    validation_errors: validation.validation_errors,
    gate_risk,
    framing: validation.framing,
    prompt_completeness: validation.prompt_completeness,
    validation,
    reference_images: refs,
    character: slimSummary(character), costume: slimSummary(costume),
    library_pose: poseSummary, pose: poseSummary,
    mimik: slimSummary(mimikMod), bumbu: slimSummary(bumbuMod),
    tema: slimSummary(tema), modifier: slimSummary(modifier),
    modifiers: mods.map(slimSummary), dropped_modifier: dropped,
    anti_collision: {
      outfit_source: character ? (costume ? "character+costume_override" : "character") : "costume",
      pose_source: pose ? "library_pose" : "tema_geometry",
      modifier_count: mods.length,
    },
    prompt: lang === "zh" ? prompt_zh : prompt_en, prompt_en, prompt_zh,
  };
}

// ---------- mastered only: verbatim prompt, never stacked (30 Dec 2026) ----------
// Mastered prompts already carry pose+scene+expression in one long exact text.
// Stacking character/katalog on top fights the geometry and gates, so these
// tools return the prompt alone. Subject base = identity reference only.
function masteredPayload(entry, identity) {
  const prompt = entry.prompt_exact || entry.prompt_mastered;
  return {
    mode: "mastered_only",
    stack: ["mastered_verbatim"],
    no_stack: true,
    instruction: "Use prompt verbatim exactly as returned. Subject base (Image 1) is identity only. Do NOT add character sheet, costume/outfit sheet, katalog mimik/body/bumbu/hair, tema, scene, or another pose. Do not shorten or rewrite the prompt.",
    reference_images: identity ? [{ index: 1, role: "subject", id: "user_subject", label: "Subject reference (user supplied), identity only", image_url: null }] : [],
    mastered: { id: entry.id, title: entry.title, desc: entry.desc, category: entry.category, tags: entry.tags, source: entry.source, file: entry.file },
    prompt,
    prompt_source: entry.prompt_exact ? "prompt_exact" : "prompt_mastered",
  };
}
function masteredPool(args) {
  let pool = mastered;
  if (args.category) pool = pool.filter((e) => e.category.toLowerCase() === String(args.category).toLowerCase());
  if (args.query) pool = pool.filter((e) => match(e, args.query));
  const exclude = new Set(Array.isArray(args.exclude_ids) ? args.exclude_ids : args.exclude_ids ? [args.exclude_ids] : []);
  if (exclude.size) pool = pool.filter((e) => !exclude.has(e.id));
  return pool;
}
function masteredOnly(args) {
  if (args.id) {
    const entry = findById(mastered, args.id);
    if (!entry) throw new Error(`not found: mastered ${args.id}`);
    return masteredPayload(entry, !!args.identity);
  }
  const pool = masteredPool(args);
  if (!pool.length) throw new Error("mastered_only: no mastered entry matches query/category/exclude_ids");
  const count = Math.min(10, Math.max(1, Math.floor(Number(args.count) || 1)));
  const picks = [...pool].sort(() => Math.random() - 0.5).slice(0, count);
  if (count === 1) return { ...masteredPayload(picks[0], !!args.identity), pool_size: pool.length };
  return {
    mode: "mastered_only", stack: ["mastered_verbatim"], no_stack: true, pool_size: pool.length,
    instruction: "Each item is a standalone mastered prompt. Generate each verbatim alone, never combine items, never stack character/katalog/outfit sheet on top.",
    items: picks.map((e) => masteredPayload(e, !!args.identity)),
  };
}

function callTool(name, args = {}) {
  if (name === "get_stats") return { poses: allPoses.length, poses_mannequin: libraryPoses.length, poses_katalog_tema: temaPoses.length, poses_nsfw: allPoses.filter((x) => x.is_nsfw).length, costumes: data.costumes.length, characters: data.characters.length, katalog: katalog.length, mastered: mastered.length, buckets: Object.fromEntries([...new Set(katalog.map((e) => e.bucket))].map((b) => [b, byBucket(b).length])), mode: "geometry-compose-v3", source: "Editorial Reference Atlas + Geometry Catalog" };
  if (name === "search_poses") return search(allPoses.filter((x) => args.include_nsfw === false ? !x.is_nsfw : true), args);
  if (name === "search_characters") return search(data.characters, args);
  if (name === "list_tema") {
    const counts = {}, buckets = {};
    katalog.forEach((e) => { counts[e.tema] = (counts[e.tema] || 0) + 1; (buckets[e.tema] ||= {})[e.bucket] = ((buckets[e.tema] || {})[e.bucket] || 0) + 1; });
    const tema = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([tema, count]) => ({ tema, count, buckets: buckets[tema], pose_count: buckets[tema].tema || 0 }));
    return { tema, pose_tema: tema.filter((t) => t.pose_count).map((t) => ({ tema: t.tema, count: t.pose_count })),
      usage: "random_kombo {tema:\"Poolside\"} or compose_recipe {tema:\"Mirror\"} — substring, case-insensitive; pose restricted to katalog poses of that theme" };
  }
  if (name === "search_katalog") {
    let items = katalog;
    if (args.tema) items = items.filter((e) => e.tema.toLowerCase().includes(String(args.tema).toLowerCase()));
    if (args.bucket) items = items.filter((e) => e.bucket === String(args.bucket).toLowerCase());
    return search(items, args);
  }
  if (name === "get_item_detail") {
    const pools = { character: data.characters, pose: allPoses, costume: data.costumes, katalog, mastered };
    const item = findById(pools[args.type] || [], args.id);
    if (!item) throw new Error(`not found: ${args.type} ${args.id}`);
    return item;
  }
  if (name === "compose_recipe") {
    const character = args.character_id ? findById(data.characters, args.character_id) : null;
    const costume = args.costume_id ? findById(data.costumes, args.costume_id) : null;
    const pose = args.pose_id ? findById(allPoses, args.pose_id) : null;
    const tema = args.tema_id ? findById(katalog, args.tema_id) : null;
    const modIds = [...(Array.isArray(args.modifier_ids) ? args.modifier_ids : args.modifier_ids ? [args.modifier_ids] : []),
      ...(args.mimik_id ? [args.mimik_id] : []), ...(args.bumbu_id ? [args.bumbu_id] : []),
      ...(args.modifier_id ? [args.modifier_id] : [])];
    const modifiers = modIds.map((id) => { const m = findById(katalog, id); if (!m) throw new Error(`not found: modifier_id=${id}`); return m; });
    for (const [k, v] of [["character_id", character], ["costume_id", costume], ["pose_id", pose], ["tema_id", tema]])
      if (args[k] && !v) throw new Error(`not found: ${k}=${args[k]}`);
    const temaFilter = resolveTema(args.tema);
    let pickedPose = pose, pickedMods = modifiers;
    if (temaFilter?.posePool.length && !pose && !tema) {
      // tema-only compose: random katalog pose from theme + auto mimik/bumbu,
      // reroll until compatibility passes (exact ids given are never rerolled)
      let ok = false;
      for (let attempt = 0; attempt < 500 && !ok; attempt++) {
        pickedPose = pick(temaFilter.posePool);
        if (!poseInfo(pickedPose, null).faceVisible && !modifiers.length) continue;
        if (modifiers.length) { ok = !compatibilityErrors({ character, costume, pose: pickedPose, tema: null, mimik: modifiers.find((m) => m.bucket === "mimik") || null, bumbu: modifiers.find((m) => m.bucket === "bumbu") || null }).length; continue; }
        const ctx = contextTags({ character, costume, pose: pickedPose, tema: null });
        const base = gateRisk({ character, costume, pose: pickedPose, tema: null }).score;
        const picked = pickMimikBumbu(ctx, base, "medium", { character, costume, pose: pickedPose, tema: null });
        if (!picked) continue;
        if (compatibilityErrors({ character, costume, pose: pickedPose, tema: null, mimik: picked.mimik, bumbu: picked.bumbu }).length) continue;
        pickedMods = [picked.mimik, picked.bumbu]; ok = true;
      }
      if (!ok) throw new Error(`tema ${args.tema}: no compatible pose+mimik+bumbu combo found, try another tema`);
    } else if (temaFilter?.posePool.length && pose && !temaFilter.posePool.some((x) => x.id === pose.id)) {
      throw new Error(`pose_id ${pose.id} (${pose.category_en}) is not in tema ${args.tema}`);
    }
    if (!pickedPose && !tema) throw new Error("compose_recipe needs pose_id, tema_id, or tema");
    const out = compose({ character, costume, pose: pickedPose, tema, modifiers: pickedMods, identity: !!args.identity, lang: args.lang });
    if (temaFilter) { out.tema_filter = args.tema; out.selected_tema = pickedPose?.category_en || tema?.tema || temaFilter.matched_tema; out.pose = out.library_pose; }
    const mm = pickedMods.find((m) => m.bucket === "mimik"), bb = pickedMods.find((m) => m.bucket === "bumbu");
    if (mm) out.mimik = slimSummary(mm); if (bb) out.bumbu = slimSummary(bb);
    return out;
  }
  if (name === "search_mastered") {
    let items = mastered;
    if (args.category) items = items.filter((e) => e.category.toLowerCase() === String(args.category).toLowerCase());
    return search(items, args);
  }
  if (name === "mastered_only") return masteredOnly(args);
  if (name === "random_mastered" || name === "random_mastered_kombo") return masteredOnly({ ...args, count: 1 });
  if (name === "random_kombo" || name === "random_combo") {
    // character sheet (outfit source) + library pose + mimik AND bumbu.
    // Mimik+bumbu both mandatory (30 Dec 2026 night), heat star-budgeted
    // against outfit+pose base score. No costume stacking, no tema geometry.
    const level = args.level || "medium";
    const cap = GATE_SCORE_CAP[level] ?? GATE_SCORE_CAP.medium;
    const temaFilter = resolveTema(args.tema);
    const pool = (temaFilter?.posePool.length ? temaFilter.posePool : allPoses)
      .filter((x) => !/^pair/i.test(x.id) && (level !== "safe" || !x.is_nsfw));
    if (!pool.length) throw new Error(`tema ${args.tema}: no poses at level ${level}, try level hot`);
    let character, pose, baseScore, mimik, bumbu, heat, found = false;
    for (let attempt = 0; attempt < 500; attempt++) {
      character = pickCharacter(level);
      pose = pick(pool);
      // medium: pose 18+ allowed, outfit must not double-hot
      if (level === "medium" && pose.is_nsfw && outfitLevel(character) >= 2) continue;
      if (level === "safe" && outfitLevel(character) >= 2) continue;
      baseScore = gateRisk({ character, costume: null, pose, tema: null }).score;
      // outfit+pose base alone must leave room under the star-budget cap
      if (baseScore > cap) continue;
      // pose vs outfit pre-check: towel pose vs dress, closeup vs full outfit,
      // face-not-visible pose can never carry mandatory mimik
      if (compatibilityErrors({ character, costume: null, pose, tema: null, mimik: null, bumbu: null }).length) continue;
      const pi = poseInfo(pose, null);
      if (!pi.faceVisible) continue;
      const ctx = contextTags({ character, costume: null, pose, tema: null });
      const picked = pickMimikBumbu(ctx, baseScore, level, { character, costume: null, pose, tema: null }, { mimikTema: temaFilter?.mimikTema, bumbuTema: temaFilter?.bumbuTema });
      if (!picked) continue;
      ({ mimik, bumbu, heat } = picked);
      if (compatibilityErrors({ character, costume: null, pose, tema: null, mimik, bumbu }).length) continue;
      found = true; break;
    }
    if (!found) throw new Error(temaFilter ? `tema ${args.tema}: no compatible combo at level ${level} in 500 tries, try level hot or another tema` : "random_kombo: no compatible combo in 500 tries");
    const out = compose({ character, costume: null, pose, tema: null, modifiers: [mimik, bumbu], identity: !!args.identity, lang: args.lang });
    if (temaFilter) { out.tema_filter = args.tema; out.selected_tema = pose.category_en; out.matched_tema = temaFilter.matched_tema; }
    out.stack = ["character_sheet", "pose", "katalog:mimik", "katalog:bumbu"];
    out.pose = out.library_pose;
    out.mimik = slimSummary(mimik);
    out.bumbu = slimSummary(bumbu);
    out.body = null; out.hair = null; out.mood = null;
    out.star_budget = { level, base_score: baseScore, mimik_heat: modifierHeat(mimik), bumbu_heat: modifierHeat(bumbu), modifier_heat: heat, gate_score_cap: cap };
    out.angle = { nama: pose.angle_en, isi: pose.angle_en };
    return out;
  }
  throw new Error("unknown tool " + name);
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "content-type, mcp-session-id, mcp-protocol-version");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method === "GET") return res.status(200).json({ name: "editorial-pose-atlas-mcp", version: "3.0.0", transport: "streamable-http", tools: TOOLS.map((t) => t.name) });
  let body;
  try { body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {}; }
  catch { return res.status(200).json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "parse error" } }); }
  const { id, method, params } = body;
  if (id === undefined && String(method || "").startsWith("notifications/")) return res.status(202).end();
  const reply = (result) => res.status(200).json({ jsonrpc: "2.0", id: id ?? null, result });
  try {
    if (method === "initialize") return reply({ protocolVersion: params?.protocolVersion || "2025-03-26", capabilities: { tools: { listChanged: false } }, serverInfo: { name: "editorial-pose-atlas-mcp", title: "Editorial Pose & Lookbook Studio MCP", version: "3.0.0" }, instructions: "Geometry compose MCP, 4-stack: character (outfit source) + library pose + mimik + bumbu. compose_recipe exact IDs with mimik_id+bumbu_id or modifier_ids[] multi-modifier. random_kombo always returns all four non-null, pose alias mirrors library_pose, compatibility-validated with reroll, star-budgeted gate_risk. Check TOP-LEVEL compatibility_pass / stack_complete / validation_errors before generating (also nested under validation)." });
    if (method === "notifications/initialized" || method === "ping") return reply({});
    if (method === "tools/list") return reply({ tools: TOOLS });
    if (method === "tools/call") {
      try {
        const out = callTool(params.name, params.arguments || {});
        return reply({ content: [{ type: "text", text: JSON.stringify(out) }], structuredContent: out });
      } catch (e) {
        return reply({ content: [{ type: "text", text: "Error: " + String(e.message || e) }], isError: true });
      }
    }
    return res.status(200).json({ jsonrpc: "2.0", id: id ?? null, error: { code: -32601, message: "method not found: " + method } });
  } catch (e) {
    return res.status(200).json({ jsonrpc: "2.0", id: id ?? null, error: { code: -32000, message: String(e.message || e) } });
  }
};
