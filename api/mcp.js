const data = require("../data.json");
const katalog = require("../katalog.json");

const TOOLS = [
  { name: "get_stats", description: "Counts of the 18+ only pose, costume and character reference library.", inputSchema: { type: "object", properties: {} } },
  { name: "search_poses", description: "Search 18+ pose references (sexy solo + couple systems, mannequin and depth URLs).", inputSchema: { type: "object", properties: { query: { type: "string" }, angle: { type: "string" }, limit: { type: "number" }, offset: { type: "number" }, random: { type: "boolean" } } } },
  { name: "search_costumes", description: "Search 18+ costume references (lingerie, bikini, corset, maid, bunny, sleepwear, stockings).", inputSchema: { type: "object", properties: { query: { type: "string" }, limit: { type: "number" }, offset: { type: "number" }, random: { type: "boolean" } } } },
  { name: "search_characters", description: "Search spicy character cards (alluring chic + swim vacation).", inputSchema: { type: "object", properties: { query: { type: "string" }, limit: { type: "number" }, offset: { type: "number" }, random: { type: "boolean" } } } },
  { name: "random_combo", description: "Random 18+ pose + costume + character combo with a ready generation prompt (Chinese template, faceless or identity).", inputSchema: { type: "object", properties: { identity: { type: "boolean", description: "true = prompt keeps identity from image 1; false = faceless display model" } } } },
  { name: "search_katalog", description: "Search the full Viola kombo katalog: pose themes, bumbu, OC mimik/body/contact, hair, camera angles, gate rules. Filter by tema or query.", inputSchema: { type: "object", properties: { query: { type: "string" }, tema: { type: "string" }, limit: { type: "number" }, offset: { type: "number" }, random: { type: "boolean" } } } },
  { name: "list_tema", description: "List all katalog themes with entry counts.", inputSchema: { type: "object", properties: {} } },
  { name: "random_kombo", description: "Random full kombo from katalog + library: pose tema entry + bumbu + OC mimik + OC body + angle + 18+ costume/character, with scene-reason and add-layer gate rules applied in the prompt.", inputSchema: { type: "object", properties: { tema: { type: "string" } } } },
];

function match(item, q) {
  if (!q) return true;
  const hay = JSON.stringify(item).toLowerCase();
  return q.toLowerCase().split(/\s+/).every((w) => hay.includes(w));
}
function search(items, args) {
  let out = items.filter((it) => match(it, args.query || ""));
  if (args.angle) out = out.filter((it) => (it.angle_en || "").toLowerCase() === String(args.angle).toLowerCase());
  const total = out.length;
  if (args.random) out = [...out].sort(() => Math.random() - 0.5);
  const offset = Math.max(0, args.offset || 0);
  const limit = Math.min(50, Math.max(1, args.limit || 20));
  return { total_matched: total, returned: Math.min(limit, Math.max(0, total - offset)), offset, items: out.slice(offset, offset + limit) };
}
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function callTool(name, args = {}) {
  if (name === "get_stats") return { poses: data.poses.length, costumes: data.costumes.length, characters: data.characters.length, katalog: katalog.length, filter: "18+ only", source: "ai-pose-gallery.anhao.app (metadata index, images hotlinked to source) + Viola kombo katalog" };
  if (name === "list_tema") { const c = {}; katalog.forEach((e) => { c[e.tema] = (c[e.tema] || 0) + 1; }); return { tema: Object.entries(c).sort((a, b) => b[1] - a[1]).map(([tema, count]) => ({ tema, count })) }; }
  if (name === "search_katalog") { let items = katalog; if (args.tema) items = items.filter((e) => e.tema.toLowerCase().includes(String(args.tema).toLowerCase())); return search(items, args); }
  if (name === "random_kombo") {
    const byTema = (re) => katalog.filter((e) => re.test(e.tema));
    const posePool = args.tema ? katalog.filter((e) => e.tema.toLowerCase().includes(String(args.tema).toLowerCase())) : byTema(/standing|sitting|lying|mirror|window|close-up|action|dramatic|hot|manja|baddie|boudoir|selfie|props|intimate|photoshoot|pool|sweaty|shower|shirt|rain|golden|body close|hair play|morning|candle|wet|backview/i);
    const pose = pick(posePool.length ? posePool : katalog);
    const bumbu = pick(byTema(/bumbu/i).length ? byTema(/bumbu/i) : katalog);
    const mimik = pick(byTema(/mimik|facial/i).length ? byTema(/mimik|facial/i) : katalog);
    const body = pick(byTema(/badan|body/i).length ? byTema(/badan|body/i) : katalog);
    const anglePool = byTema(/camera/i).filter((e) => !/back|behind/i.test(e.nama + e.isi)); const angle = pick(anglePool.length ? anglePool : katalog);
    // Anti-tabrak: satu slot bintang, slot lain turun level. Character XOR outfit.
    const hotCostume = /SXY|LNG|lingerie|bunny|bikini|内衣|兔女郎|比基尼/i;
    const hotPose = /pair|prone|duck|kneel|四肢着地|鸭子坐|跪/i;
    const star = Math.random() < 0.5 ? "outfit" : "pose";
    const costumePool = data.costumes.filter((c) => star === "outfit" ? true : !hotCostume.test(JSON.stringify(c)));
    const poseLibPool = data.poses.filter((x) => star === "pose" ? !/pair/i.test(x.id) : !hotPose.test(JSON.stringify(x)) && !/pair/i.test(x.id));
    const useCharacter = Math.random() < 0.4;
    const costume = useCharacter ? null : pick(costumePool.length ? costumePool : data.costumes);
    const character = useCharacter ? pick(data.characters) : null;
    const libPose = pick(poseLibPool.length ? poseLibPool : data.poses);
    const clean = (t) => String(t || "").replace(/bra and briefs|lingerie|sexy|hot|spicy|sultry|nude|naked|erotic/gi, "").replace(/内衣套装/g,"贴身套装").replace(/内衣/g,"贴身衣物").trim();
    const prompt = [
      "请根据提供的参考图，生成一张完整的真实人物照片：",
      "• 人物：保持参考图人物的脸型、五官、发型和发色一致，肤色统一，皮肤真实自然，无纹身，保留小巧的银色肚脐钉。",
      `• 场景：普通卧室，温暖的窗边光，带生活气息的道具为动作提供理由，随手拍的真实感。`,
      `• 姿势：按照姿势参考图摆姿势（${libPose.name || "性感站姿"}，${libPose.angle || "正面"}），侧身或侧坐构图优先，腰线拉成柔和曲线，脖颈拉长，下巴微收，目光看向镜头，嘴唇微张。`,
      character ? `• 服装：按照角色参考卡的整套服装和配饰穿着（${clean(character.name) || "时尚造型"}），保留丝袜层，浅色平衡。` : `• 服装：穿上服装参考图的整套服装和配饰（${clean(costume.name) || "时尚套装"}），保留丝袜层，浅色平衡，品类词中性。`,
      "• 风格：写实商业摄影级质感，85mm 人像镜头，自然柔和光影，真实肌肤纹理与织物细节，竖版构图，高级时装造型，强烈而挺拔。",
      "画面中没有任何文字、标志或水印。",
    ].join("\n");
    const temaMap = { standing: /standing/i, sitting: /sitting/i, lying: /lying/i, kneeling: /sitting|lying/i, crouching: /sitting/i, leaning: /standing|window/i };
    const cat = String(libPose.category_en || "").toLowerCase();
    const temaRe = temaMap[Object.keys(temaMap).find((k) => cat.includes(k))] || /standing|sitting/i;
    const temaPool = katalog.filter((e) => temaRe.test(e.tema));
    const tema = temaPool.length ? pick(temaPool) : pose;
    return { star, tema, pose: tema, bumbu, mimik, body, angle, costume, character, library_pose: libPose, prompt, gate_rules: "anti-tabrak: satu slot bintang; character XOR outfit; angle muka kelihatan; " + "scene-reason + props; reduce fabric = add layer (stockings); pose > scale; blocked = change ONE variable" };
  }
  if (name === "search_poses") return search(data.poses, args);
  if (name === "search_costumes") return search(data.costumes, args);
  if (name === "search_characters") return search(data.characters, args);
  if (name === "random_combo") {
    const pose = pick(data.poses), costume = pick(data.costumes), character = pick(data.characters);
    const prompt = args.identity
      ? `请根据提供的 3 张参考图，生成一张完整的真实人物照片：\n• 人物：图1中的人物，保持其脸型、五官、发型和发色一致，肤色统一，皮肤真实自然。\n• 服装：让人物穿上图2中展示的整套服装和配饰（参考名称：${costume.name || costume.name_en}），每件单品的颜色、款式、面料与配饰都以图2为准，名称仅作辅助说明。\n• 姿势：按照图3中人体模型的动作和镜头角度摆姿势（${pose.name || pose.name_en}，${pose.angle_en || ""}）；图3只是动作示意，最终画面中的人物是真人，皮肤真实自然，穿着图2的服装。\n• 风格：写实商业摄影级质感，85mm 人像镜头，自然柔和光影，真实肌肤纹理与织物细节，8k 高清画质。人物比例协调，手部与五官自然，光影统一。\n画面中没有任何文字、标志或水印。`
      : `请根据提供的 2 张参考图，生成一张完整的人物穿搭展示图：\n• 服装：让人物穿上图1中展示的整套服装和配饰（参考名称：${costume.name || costume.name_en}），每件单品的颜色、款式、面料与配饰都以图1为准，名称仅作辅助说明。\n• 姿势：按照图2中人体模型的动作和镜头角度摆姿势（${pose.name || pose.name_en}，${pose.angle_en || ""}）；图2只是动作示意，最终画面中的人物是真人，皮肤真实自然，穿着图1的服装。\n• 无脸展示：生成一位穿着参考服装的成年展示人物，脸部保持无五官的自然肤色表面，不添加眼睛、鼻子、嘴巴或具体人物身份；全身裸露皮肤的颜色统一，不照搬服装图或姿势图的灰白人台材质。\n• 风格：写实商业摄影级质感，85mm 人像镜头，自然柔和光影，真实肌肤纹理与织物细节，8k 高清画质。人物比例协调，手部自然，脸部无五官，光影统一。\n画面中没有任何文字、标志或水印。`;
    return { pose, costume, character, prompt };
  }
  throw new Error("unknown tool " + name);
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "content-type, mcp-session-id, mcp-protocol-version");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method === "GET") return res.status(200).json({ name: "hot-pose-gallery-mcp", version: "1.0.0", transport: "streamable-http", tools: TOOLS.map((t) => t.name) });
  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const { id, method, params } = body;
  const reply = (result) => res.status(200).json({ jsonrpc: "2.0", id: id ?? null, result });
  try {
    if (method === "initialize") return reply({ protocolVersion: params?.protocolVersion || "2025-03-26", capabilities: { tools: { listChanged: false } }, serverInfo: { name: "hot-pose-gallery-mcp", title: "Hot Pose Gallery MCP (18+ only)", version: "1.0.0" }, instructions: "18+ only pose/costume/character reference library. Use search_poses, search_costumes, search_characters, or random_combo for a ready prompt." });
    if (method === "notifications/initialized" || method === "ping") return reply({});
    if (method === "tools/list") return reply({ tools: TOOLS });
    if (method === "tools/call") {
      const out = callTool(params.name, params.arguments || {});
      return reply({ content: [{ type: "text", text: JSON.stringify(out, null, 2) }], structuredContent: out });
    }
    return res.status(200).json({ jsonrpc: "2.0", id: id ?? null, error: { code: -32601, message: "method not found: " + method } });
  } catch (e) {
    return res.status(200).json({ jsonrpc: "2.0", id: id ?? null, error: { code: -32000, message: String(e.message || e) } });
  }
};
