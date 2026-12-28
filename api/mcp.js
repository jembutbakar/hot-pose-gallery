const data = require("../data.json");
const katalog = require("../katalog.json");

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
  [/挤胸/g, "肩颈线条"],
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
  {
    name: "get_stats",
    description: "Counts of the curated editorial pose, wardrobe, lookbook character, and modeling direction catalog.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "search_poses",
    description: "Search editorial pose references (solo and duo mannequin systems, multi-angle white model and depth map URLs).",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string" },
        angle: { type: "string" },
        limit: { type: "number" },
        offset: { type: "number" },
        random: { type: "boolean" },
      },
    },
  },
  {
    name: "search_costumes",
    description: "Search studio wardrobe and outfit references (resort wear, silk loungewear, corsetry, evening dresses, hosiery).",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string" },
        limit: { type: "number" },
        offset: { type: "number" },
        random: { type: "boolean" },
      },
    },
  },
  {
    name: "search_characters",
    description: "Search three-view lookbook character sheets (modern editorial chic and resort collections).",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string" },
        limit: { type: "number" },
        offset: { type: "number" },
        random: { type: "boolean" },
      },
    },
  },
  {
    name: "random_combo",
    description: "Generate a random pose + wardrobe + lookbook combo with a clean fashion modeling prompt.",
    inputSchema: {
      type: "object",
      properties: {
        identity: {
          type: "boolean",
          description: "true = preserve subject identity from reference image 1; false = faceless mannequin display",
        },
        lang: {
          type: "string",
          enum: ["en", "zh"],
          description: "Prompt output language (default: en)",
        },
      },
    },
  },
  {
    name: "search_katalog",
    description: "Search the editorial modeling catalog: scene themes, expressions, body lines, atmosphere, hair styling, camera framing, and pose mechanics.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string" },
        tema: { type: "string" },
        bucket: { type: "string" },
        limit: { type: "number" },
        offset: { type: "number" },
        random: { type: "boolean" },
      },
    },
  },
  {
    name: "list_tema",
    description: "List all modeling catalog themes with entry counts.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "random_kombo",
    description: "Compose a complete lookbook prompt combining scene theme, pose mechanics, expression, body line, atmosphere, hairstyle, camera framing, and visual references in clean modeling language.",
    inputSchema: {
      type: "object",
      properties: {
        tema: { type: "string" },
        lang: { type: "string", enum: ["en", "zh"] },
      },
    },
  },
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
  return {
    total_matched: total,
    returned: Math.min(limit, Math.max(0, total - offset)),
    offset,
    items: out.slice(offset, offset + limit),
  };
}

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const byBucket = (bucket) => katalog.filter((e) => (e.bucket || "") === bucket);

function callTool(name, args = {}) {
  if (name === "get_stats") {
    return {
      poses: data.poses.length,
      costumes: data.costumes.length,
      characters: data.characters.length,
      katalog: katalog.length,
      mode: "editorial-modeling",
      source: "Editorial Reference Atlas + Modeling Prompt Catalog",
    };
  }

  if (name === "list_tema") {
    const counts = {};
    katalog.forEach((e) => {
      counts[e.tema] = (counts[e.tema] || 0) + 1;
    });
    return {
      tema: Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .map(([tema, count]) => ({ tema, count })),
    };
  }

  if (name === "search_katalog") {
    let items = katalog;
    if (args.tema) items = items.filter((e) => e.tema.toLowerCase().includes(String(args.tema).toLowerCase()));
    if (args.bucket) items = items.filter((e) => (e.bucket || "").toLowerCase() === String(args.bucket).toLowerCase());
    return search(items, args);
  }

  if (name === "random_kombo") {
    const temaPool = args.tema
      ? katalog.filter((e) => e.tema.toLowerCase().includes(String(args.tema).toLowerCase()))
      : byBucket("tema");
    const tema = pick(temaPool.length ? temaPool : katalog);
    const bumbu = pick(byBucket("bumbu").length ? byBucket("bumbu") : katalog);
    const mimik = pick(byBucket("mimik").length ? byBucket("mimik") : katalog);
    const body = pick(byBucket("body").length ? byBucket("body") : katalog);
    const mood = pick(byBucket("mood").length ? byBucket("mood") : katalog);
    const hair = pick(byBucket("hair").length ? byBucket("hair") : katalog);
    const angle = pick(byBucket("angle").length ? byBucket("angle") : katalog);

    const soloPoses = data.poses.filter((x) => !/^pair/i.test(x.id));
    const libPose = pick(soloPoses.length ? soloPoses : data.poses);
    const useCharacter = Math.random() < 0.4;
    const costume = useCharacter ? null : pick(data.costumes);
    const character = useCharacter ? pick(data.characters) : null;

    const poseTitle = sanitizeModelingText(libPose.name_en || libPose.name || "Editorial Stance");
    const poseAngle = sanitizeModelingText(libPose.angle_en || libPose.angle || "Three-quarter view");
    const wardrobeTitle = character
      ? sanitizeModelingText(character.title_en || character.title || character.name_en || "Editorial Ensemble")
      : sanitizeModelingText(costume.name_en || costume.name || "Studio Ensemble");

    const promptEn = [
      "Photorealistic high-fashion editorial portrait, shot on 85mm prime lens, natural skin texture, balanced studio proportion, zero text or watermarks:",
      `- Subject & Identity: Preserve consistent facial features, hair tone, and natural skin detail from the primary subject reference.`,
      `- Wardrobe & Styling: Dressed in the coordinated ensemble from the wardrobe reference (${wardrobeTitle}), matching silhouette, tailoring, fabric drape, and accessories accurately.`,
      `- Scene & Pose Concept: ${tema.nama} — ${tema.isi} Guided by reference pose ${libPose.id.replace(/.*_(P\d+)_.*/, "$1")} (${poseTitle}, ${poseAngle}).`,
      `- Pose Mechanics: ${bumbu.isi}`,
      `- Body Line & Posture: ${body.isi}`,
      `- Expression & Gaze: ${mimik.isi}`,
      `- Hair Styling: ${hair.isi}`,
      `- Camera & Framing: ${angle.isi}`,
      `- Atmosphere & Lighting: ${mood.isi} Crisp fabric weave, soft directional lighting, refined editorial composition.`,
    ].join("\n");

    const promptZh = [
      "请根据提供的参考图，生成一张写实高级时装造型人像照片：",
      "• 人物：保持参考图人物的脸型、五官、肤色与自然肌肤纹理一致，比例协调。",
      `• 服装：严格还原参考造型（${sanitizeModelingText(character ? (character.title || character.title_en) : (costume.name || costume.name_en))}）的剪裁、面料质感与配饰细节。`,
      `• 主题与姿势：${tema.nama}（${tema.isi}），参考姿势 ${poseTitle}（${poseAngle}）。`,
      `• 姿态力学：${bumbu.isi}`,
      `• 身体线条：${body.isi}`,
      `• 神态表情：${mimik.isi}`,
      `• 发型细节：${hair.isi}`,
      `• 镜头构图：${angle.isi}`,
      `• 光影氛围：${mood.isi} 85mm 人像镜头，商业级时装摄影质感，画面无文字、标志或水印。`,
    ].join("\n");

    return {
      tema,
      pose: tema,
      bumbu,
      mimik,
      body,
      mood,
      hair,
      angle,
      costume,
      character,
      library_pose: libPose,
      prompt: args.lang === "zh" ? promptZh : promptEn,
      prompt_en: promptEn,
      prompt_zh: promptZh,
      direction_notes: "Single focal pose line; unified head/gaze orientation; scene-motivated posture and balanced editorial styling.",
    };
  }

  if (name === "search_poses") return search(data.poses, args);
  if (name === "search_costumes") return search(data.costumes, args);
  if (name === "search_characters") return search(data.characters, args);

  if (name === "random_combo") {
    const soloPoses = data.poses.filter((x) => !/^pair/i.test(x.id));
    const pose = pick(soloPoses.length ? soloPoses : data.poses);
    const costume = pick(data.costumes);
    const character = pick(data.characters);

    const costumeDesc = sanitizeModelingText(costume.name_en || costume.name);
    const poseDesc = sanitizeModelingText(pose.name_en || pose.name);
    const angleDesc = sanitizeModelingText(pose.angle_en || "");

    const promptEn = args.identity
      ? [
          "Generate a cohesive photorealistic editorial portrait using the 3 provided reference images:",
          "• Subject: Preserve the face structure, facial features, hairstyle, and natural skin tone of the subject in Image 1.",
          `• Wardrobe: Dress the subject in the full outfit and accessories shown in Image 2 (${costumeDesc}), preserving exact garment cut, fabric texture, color palette, and styling details.`,
          `• Pose: Adopt the mannequin posture and camera perspective from Image 3 (${poseDesc}, ${angleDesc}); render as a real person with natural proportions and authentic lighting.`,
          "• Photography Style: Commercial fashion editorial photography, 85mm portrait lens, soft directional light, detailed fabric weave, natural hands and anatomy, zero watermarks or text.",
        ].join("\n")
      : [
          "Generate a full-body studio lookbook display image using the 2 provided reference images:",
          `• Wardrobe: Style the display figure in the complete ensemble from Image 1 (${costumeDesc}), matching every garment piece, color, drape, and accessory.`,
          `• Pose: Follow the posture geometry and framing from Image 2 (${poseDesc}, ${angleDesc}), translated into natural human proportions.`,
          "• Display Presentation: Featureless minimalist studio mannequin aesthetic with uniform natural skin-tone finish, keeping focus cleanly on silhouette, tailoring, and posture.",
          "• Photography Style: High-fashion lookbook photography, 85mm lens, soft studio lighting, crisp fabric texture, clean background, zero watermarks or text.",
        ].join("\n");

    const promptZh = args.identity
      ? `请根据提供的 3 张参考图，生成一张完整的写实高级时装人像照片：\n• 人物：保持图1人物的脸型、五官、发型与自然肤色质感。\n• 服装：严格还原图2展示的整套服装与配饰（${sanitizeModelingText(costume.name || costume.name_en)}），保持款式、面料纹理与配色一致。\n• 姿势：按照图3人台动作与镜头角度摆姿（${sanitizeModelingText(pose.name || pose.name_en)}，${angleDesc}），以真实自然的人物比例与光影呈现。\n• 风格：商业时装摄影级质感，85mm 人像镜头，柔和定向光影，手部与五官自然，画面无任何文字或水印。`
      : `请根据提供的 2 张参考图，生成一张完整的时装穿搭展示图：\n• 服装：还原图1展示的整套造型与配饰（${sanitizeModelingText(costume.name || costume.name_en)}），保留单品剪裁与面料细节。\n• 姿势：按照图2人台动作与镜头角度摆姿（${sanitizeModelingText(pose.name || pose.name_en)}，${angleDesc}），呈现实人比例与自然体态。\n• 无脸展示：面部保持无五官的极简展示形态，肤色自然统一，聚焦服装轮廓与体态线条。\n• 风格：商业画册摄影质感，85mm 镜头，自然柔和光影，画面无文字或水印。`;

    return {
      pose,
      costume,
      character,
      prompt: args.lang === "zh" ? promptZh : promptEn,
      prompt_en: promptEn,
      prompt_zh: promptZh,
    };
  }

  throw new Error("unknown tool " + name);
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "content-type, mcp-session-id, mcp-protocol-version");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method === "GET") {
    return res.status(200).json({
      name: "editorial-pose-atlas-mcp",
      version: "2.0.0",
      transport: "streamable-http",
      tools: TOOLS.map((t) => t.name),
    });
  }
  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const { id, method, params } = body;
  const reply = (result) => res.status(200).json({ jsonrpc: "2.0", id: id ?? null, result });
  try {
    if (method === "initialize") {
      return reply({
        protocolVersion: params?.protocolVersion || "2025-03-26",
        capabilities: { tools: { listChanged: false } },
        serverInfo: {
          name: "editorial-pose-atlas-mcp",
          title: "Editorial Pose & Lookbook Studio MCP",
          version: "2.0.0",
        },
        instructions:
          "Editorial pose, wardrobe, lookbook character, and modeling direction library. Use search_poses, search_costumes, search_characters, search_katalog, random_combo, or random_kombo for clean fashion modeling prompts.",
      });
    }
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
