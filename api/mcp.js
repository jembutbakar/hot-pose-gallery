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
    description: "Generate a random pose + wardrobe OR lookbook combo (anti-collision enforced) with a clean fashion modeling prompt.",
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
    description: "Search the editorial modeling catalog: scene themes, expressions, body lines, atmosphere, hair styling, camera framing, and pose mechanics (includes ready prompts).",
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
    description: "Compose a conflict-free lookbook prompt enforcing Lookbook XOR Wardrobe, Pose Library XOR Scene Theme, matching camera angle, and posture-compatible modifiers.",
    inputSchema: {
      type: "object",
      properties: {
        tema: { type: "string" },
        mode: { type: "string", enum: ["auto", "pose_ref", "scene_catalog"] },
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

function inferPostureFromText(text) {
  const s = String(text || "").toLowerCase();
  if (/\b(lying|lie|recline|prone|on the back|on the stomach|tummy-down|floor-sheet|bed legs|milk bath|bathtub lie)\b/.test(s)) return "lying";
  if (/\b(kneel|all fours|crouch|squat)\b/.test(s)) return "kneeling";
  if (/\b(sit|sitting|seated|stool|chair|bench|vanity|edge of the bed|tub edge)\b/.test(s)) return "sitting";
  if (/\b(close-up|portrait|chest-up|collarbone|lips-to-collarbone|neck line|throat line|selfie)\b/.test(s)) return "closeup";
  if (/\b(back-view|back view|back to the camera|over-shoulder|over-the-shoulder|nape|spine line)\b/.test(s)) return "backview";
  if (/\b(stand|standing|walk|stride|twirl|wall lean|doorway|window silhouette)\b/.test(s)) return "standing";
  return "general";
}

function isWaterText(text) {
  return /\b(pool|poolside|water|tub|bathtub|shower|bath|droplet|wet|rain|sea|beach|lake|stream|bubbles)\b/i.test(String(text || ""));
}

function filterCompatibleModifiers(posture, isBack, isWater, isEyesClosed) {
  const isStandingLike = posture === "standing" || posture === "general";

  const bumbuPool = byBucket("bumbu").filter((b) => {
    const txt = (b.nama + " " + b.isi).toLowerCase();
    if (!isStandingLike && /\b(standing|wall|knee pop|feet positioned|weight settled onto one leg)\b/.test(txt)) return false;
    if (isBack && !/\b(over-the-shoulder|twist|profile|arch|back)\b/.test(txt)) return false;
    if (!isBack && /\b(three-quarters away|over-the-shoulder)\b/.test(txt)) return false;
    return true;
  });

  const bodyPool = byBucket("body").filter((b) => {
    const txt = (b.nama + " " + b.isi).toLowerCase();
    if (posture === "lying" && /\b(standing|seated|sitting|kneel|ankle-crossed|pool edge|chair)\b/.test(txt)) return false;
    if (posture === "sitting" && /\b(standing|one standing leg|reclined palm)\b/.test(txt)) return false;
    if (posture === "kneeling" && /\b(standing|one standing leg|seated|lying)\b/.test(txt)) return false;
    if (posture === "standing" && /\b(seated|sitting|lying|reclined|pool edge)\b/.test(txt)) return false;
    if (posture === "closeup" && /\b(standing|seated|sitting|kneel|lying|lower-back|hip|ankles)\b/.test(txt)) return false;
    if (!isWater && /\b(pool|water|tub)\b/.test(txt)) return false;
    if (!isBack && /\b(back to camera|from behind|lower-back crop)\b/.test(txt)) return false;
    return true;
  });

  const mimikPool = byBucket("mimik").filter((m) => {
    const txt = (m.nama + " " + m.isi).toLowerCase();
    if (isEyesClosed && /\b(eyes locked|eye contact|eyes wide|looking at|direct|gaze at the lens|wink)\b/.test(txt)) return false;
    if (isBack && /\b(chin dipped|cheek squish|puffy cheeks|fish face)\b/.test(txt)) return false;
    return true;
  });

  const moodPool = byBucket("mood").filter((m) => {
    if (m.tema === "Editorial Direction") return false;
    const txt = (m.nama + " " + m.isi).toLowerCase();
    if (!isWater && /\b(pool|water|tub|droplet)\b/.test(txt)) return false;
    return true;
  });

  const anglePool = byBucket("angle").filter((a) => {
    const txt = (a.nama + " " + a.isi).toLowerCase();
    if (isBack) return /back view/i.test(txt);
    if (posture === "closeup") return /close-up|profile/i.test(txt);
    if (posture === "lying") return /high-angle|three-quarter|side/i.test(txt);
    return !/back view/i.test(txt);
  });

  return {
    bumbu: pick(bumbuPool.length ? bumbuPool : byBucket("bumbu")),
    body: pick(bodyPool.length ? bodyPool : byBucket("body")),
    mimik: pick(mimikPool.length ? mimikPool : byBucket("mimik")),
    mood: pick(moodPool.length ? moodPool : byBucket("mood")),
    hair: pick(byBucket("hair")),
    angle: pick(anglePool.length ? anglePool : byBucket("angle")),
  };
}

function matchCameraForPose(pose) {
  const ang = String(pose.angle_en || "").toLowerCase();
  const angles = byBucket("angle");
  if (ang.includes("3/4")) return angles.find((a) => /three-quarter editorial/i.test(a.nama)) || pick(angles);
  if (ang.includes("side")) return angles.find((a) => /side profile/i.test(a.nama)) || pick(angles);
  if (ang.includes("high")) return angles.find((a) => /high-angle/i.test(a.nama)) || pick(angles);
  if (ang.includes("low")) return angles.find((a) => /low-angle/i.test(a.nama)) || pick(angles);
  if (ang.includes("back")) return angles.find((a) => /back view/i.test(a.nama)) || pick(angles);
  return angles.find((a) => /eye-level/i.test(a.nama)) || pick(angles);
}

function callTool(name, args = {}) {
  if (name === "get_stats") {
    return {
      poses: data.poses.length,
      costumes: data.costumes.length,
      characters: data.characters.length,
      katalog: katalog.length,
      mode: "editorial-modeling-anti-collision",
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
    // Anti-collision Track A: Lookbook XOR Wardrobe
    const useCharacter = Math.random() < 0.4;
    const costume = useCharacter ? null : pick(data.costumes);
    const character = useCharacter ? pick(data.characters) : null;

    // Anti-collision Track B: Pose Library XOR Scene Theme
    const requestedTema = args.tema ? katalog.filter((e) => e.bucket === "tema" && e.tema.toLowerCase().includes(String(args.tema).toLowerCase())) : [];
    const usePoseLibrary = args.mode === "pose_ref" ? true : (args.mode === "scene_catalog" || requestedTema.length ? false : Math.random() < 0.5);

    let libPose = null;
    let tema = null;
    let bumbu = null;
    let body = null;
    let mimik = null;
    let mood = null;
    let hair = null;
    let angle = null;

    if (usePoseLibrary) {
      const soloPoses = data.poses.filter((x) => !/^pair/i.test(x.id));
      libPose = pick(soloPoses.length ? soloPoses : data.poses);
      const posture = inferPostureFromText(libPose.category_en + " " + libPose.name_en);
      const isBack = /back|looking back|facing away/i.test(libPose.name_en + " " + libPose.angle_en);
      const isWater = isWaterText(character ? character.category + " " + character.title_en : costume.category_en);
      const mods = filterCompatibleModifiers(posture, isBack, isWater, false);
      // Visual Pose controls limbs/angle -> mute Pose Mechanics & sync Camera Framing to Pose angle
      angle = matchCameraForPose(libPose);
      mimik = mods.mimik;
      mood = mods.mood;
      hair = mods.hair;
      // Only non-limb, non-crop, posture-compatible Body Line Adjustments
      const subtleBody = byBucket("body").filter((b) => {
        if (b.tema !== "Body Line Adjustments") return false;
        const txt = (b.nama + " " + b.isi).toLowerCase();
        if (/\b(wall|crop|pool|water|tub|chair|couch)\b/.test(txt)) return false;
        if (posture === "lying" && /\b(standing|seated|sitting|kneel|ankle-crossed)\b/.test(txt)) return false;
        if (posture === "sitting" && /\b(standing|one leg|contrapposto|reclined)\b/.test(txt)) return false;
        if (posture === "kneeling" && /\b(standing|one leg|seated|lying|reclined)\b/.test(txt)) return false;
        if (posture === "standing" && /\b(seated|sitting|lying|reclined)\b/.test(txt)) return false;
        return true;
      });
      body = subtleBody.length ? pick(subtleBody) : null;
    } else {
      const temaPool = requestedTema.length ? requestedTema : byBucket("tema");
      tema = pick(temaPool.length ? temaPool : katalog);
      const posture = inferPostureFromText(tema.tema + " " + tema.nama + " " + tema.isi);
      const isBack = /back-view|back to camera|over-shoulder|over-the-shoulder/i.test(tema.tema + " " + tema.nama + " " + tema.isi);
      const isWater = isWaterText(tema.tema + " " + tema.isi) || isWaterText(character ? character.category : costume.category_en);
      const isEyesClosed = /eyes closed|eyes shut/i.test(tema.isi);
      const mods = filterCompatibleModifiers(posture, isBack, isWater, isEyesClosed);
      bumbu = mods.bumbu;
      body = mods.body;
      mimik = mods.mimik;
      mood = mods.mood;
      hair = mods.hair;
      angle = mods.angle;
    }

    const wardrobeTitle = character
      ? sanitizeModelingText(character.title_en || character.title || character.name_en || "Editorial Ensemble")
      : sanitizeModelingText(costume.name_en || costume.name || "Studio Ensemble");
    const poseTitle = libPose ? sanitizeModelingText(libPose.name_en || libPose.name || "Editorial Stance") : "";
    const poseAngle = libPose ? sanitizeModelingText(libPose.angle_en || libPose.angle || "") : "";

    const promptEnLines = [
      "Photorealistic high-fashion editorial portrait, shot on 85mm prime lens, natural skin texture, balanced studio proportion, zero text or watermarks:",
      character
        ? `- Lookbook Sheet & Wardrobe: Follow three-view lookbook reference (${wardrobeTitle}), preserving cohesive facial features, ensemble cut, fabric drape, and accessories.`
        : `- Subject & Wardrobe: Preserve subject facial identity from the primary portrait and style in the ensemble from the wardrobe reference (${wardrobeTitle}).`,
      libPose
        ? `- Reference Pose (Visual Mannequin): Adopt exact limb placement, posture geometry, and framing of ${libPose.id.replace(/.*_(P\d+)_.*/, "$1")} (${poseTitle}, ${poseAngle}).`
        : `- Scene & Pose Concept: ${tema.nama} — ${tema.isi}`,
      bumbu ? `- Pose Mechanics: ${bumbu.isi}` : null,
      body ? `- Body Line & Posture: ${body.isi}` : null,
      mimik ? `- Expression & Gaze: ${mimik.isi}` : null,
      hair ? `- Hair Styling: ${hair.isi}` : null,
      angle ? `- Camera & Framing: ${angle.isi}` : null,
      mood ? `- Atmosphere & Lighting: ${mood.isi}` : null,
      "- Finish: Crisp fabric weave, soft directional lighting, refined editorial composition.",
    ].filter(Boolean);

    const promptZhLines = [
      "请根据提供的参考图生成一张写实高级时装造型人像照片（85mm 人像镜头，自然肌肤与织物纹理，无文字水印）：",
      character
        ? `• 角色造型卡：严格还原三视图角色卡（${sanitizeModelingText(character.title || character.title_en)}）的整体气质、服装版型与配饰细节。`
        : `• 人物与服装：保持参考人物面部特征，穿戴服装参考图（${sanitizeModelingText(costume.name || costume.name_en)}）的剪裁与配饰。`,
      libPose
        ? `• 动作参考（人台）：严格遵循姿势参考图 ${poseTitle}（${poseAngle}）的肢体位置与构图比例。`
        : `• 主题与动作：${tema.nama} — ${tema.isi}`,
      bumbu ? `• 姿态力学：${bumbu.isi}` : null,
      body ? `• 体态线条：${body.isi}` : null,
      mimik ? `• 面部神态：${mimik.isi}` : null,
      hair ? `• 发型细节：${hair.isi}` : null,
      angle ? `• 镜头构图：${angle.isi}` : null,
      mood ? `• 光影氛围：${mood.isi}` : null,
    ].filter(Boolean);

    const promptEn = promptEnLines.join("\n");
    const promptZh = promptZhLines.join("\n");

    return {
      anti_collision: {
        outfit_source: character ? "character" : "costume",
        pose_source: libPose ? "library_pose" : "scene_theme",
      },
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
      direction_notes: "Conflict-free mode enforced: Lookbook XOR Wardrobe; Pose Library XOR Scene Theme; synced camera angle & compatible posture cues.",
    };
  }

  if (name === "search_poses") return search(data.poses, args);
  if (name === "search_costumes") return search(data.costumes, args);
  if (name === "search_characters") return search(data.characters, args);

  if (name === "random_combo") {
    const soloPoses = data.poses.filter((x) => !/^pair/i.test(x.id));
    const pose = pick(soloPoses.length ? soloPoses : data.poses);
    const useCharacter = Math.random() < 0.35;
    const costume = useCharacter ? null : pick(data.costumes);
    const character = useCharacter ? pick(data.characters) : null;

    const outfitDesc = character
      ? sanitizeModelingText(character.title_en || character.title || character.name_en)
      : sanitizeModelingText(costume.name_en || costume.name);
    const outfitDescZh = character
      ? sanitizeModelingText(character.title || character.title_en)
      : sanitizeModelingText(costume.name || costume.name_en);
    const poseDesc = sanitizeModelingText(pose.name_en || pose.name);
    const angleDesc = sanitizeModelingText(pose.angle_en || "");

    const promptEn = args.identity
      ? [
          "Generate a cohesive photorealistic editorial portrait using the provided reference images:",
          "• Subject: Preserve the face structure, facial features, hairstyle, and natural skin tone of the subject in Image 1.",
          `• Wardrobe: Dress the subject in the full ensemble from the outfit reference (${outfitDesc}), preserving exact garment cut, fabric texture, color palette, and styling details.`,
          `• Pose: Adopt the mannequin posture and camera perspective from the pose reference (${poseDesc}, ${angleDesc}); render as a real person with natural proportions and authentic lighting.`,
          "• Photography Style: Commercial fashion editorial photography, 85mm portrait lens, soft directional light, detailed fabric weave, natural hands and anatomy, zero watermarks or text.",
        ].join("\n")
      : [
          "Generate a full-body studio lookbook display image using the provided reference images:",
          `• Wardrobe: Style the display figure in the complete ensemble (${outfitDesc}), matching every garment piece, color, drape, and accessory.`,
          `• Pose: Follow the posture geometry and framing from the pose reference (${poseDesc}, ${angleDesc}), translated into natural human proportions.`,
          "• Display Presentation: Featureless minimalist studio mannequin aesthetic with uniform natural skin-tone finish, keeping focus cleanly on silhouette, tailoring, and posture.",
          "• Photography Style: High-fashion lookbook photography, 85mm lens, soft studio lighting, crisp fabric texture, clean background, zero watermarks or text.",
        ].join("\n");

    const promptZh = args.identity
      ? `请根据提供的参考图生成一张完整的写实高级时装人像照片：\n• 人物：保持图1人物的脸型、五官、发型与自然肤色质感。\n• 服装：严格还原参考造型与配饰（${outfitDescZh}），保持款式、面料纹理与配色一致。\n• 姿势：按照人台动作与镜头角度摆姿（${sanitizeModelingText(pose.name || pose.name_en)}，${angleDesc}），以真实自然的人物比例与光影呈现。\n• 风格：商业时装摄影级质感，85mm 人像镜头，柔和定向光影，手部与五官自然，画面无任何文字或水印。`
      : `请根据提供的参考图生成一张完整的时装穿搭展示图：\n• 服装：还原参考造型与配饰（${outfitDescZh}），保留单品剪裁与面料细节。\n• 姿势：按照人台动作与镜头角度摆姿（${sanitizeModelingText(pose.name || pose.name_en)}，${angleDesc}），呈现实人比例与自然体态。\n• 无脸展示：面部保持无五官的极简展示形态，肤色自然统一，聚焦服装轮廓与体态线条。\n• 风格：商业画册摄影质感，85mm 镜头，自然柔和光影，画面无文字或水印。`;

    return {
      anti_collision: {
        outfit_source: character ? "character" : "costume",
        pose_source: "library_pose",
      },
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
      version: "2.1.0",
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
          version: "2.1.0",
        },
        instructions:
          "Conflict-free editorial pose, wardrobe, lookbook, and modeling direction library. Lookbook XOR Wardrobe and Pose Library XOR Scene Theme are enforced automatically.",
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
