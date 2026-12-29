import json, re, pathlib
root=pathlib.Path.home()/'workspace/hot-gallery'
# 1) restore anhao metadata by id into data.json (keep our subset)
meta=json.loads(pathlib.Path('/tmp/anhao-meta.json').read_text()) if pathlib.Path('/tmp/anhao-meta.json').exists() else None
data=json.loads((root/'data.json').read_text())
for key in (['poses','costumes','characters'] if meta else []):
    by={x['id']:x for x in meta[key]}
    merged=[]
    for item in data[key]:
        m=by.get(item['id'],{})
        merged.append({**m,**item,**{k:v for k,v in m.items() if k not in item}})
    data[key]=merged
    print(key,len(merged),'fields',sorted(merged[0].keys()))
(root/'data.json').write_text(json.dumps(data,ensure_ascii=False))

# 2) geometry backfill katalog
katalog=json.loads((root/'katalog.json').read_text())
SCENE={
 'Poolside & Resort':('sunlit resort poolside terrace','阳光度假泳池露台',['pool','water']),
 'Lying':('soft bedroom linen setting','柔软卧室床品场景',['bed']),
 'Sitting':('quiet studio seating setting','安静影棚座椅场景',['chair']),
 'Standing':('clean editorial studio','干净时装影棚',[]),
 'Back-View & Over-Shoulder':('clean editorial studio','干净时装影棚',[]),
 'Studio Lounge':('studio lounge with sofa','带沙发的影棚休息区',['couch']),
 'Mirror':('dressing room mirror setting','化妆间镜前场景',['mirror']),
 'Spa & Morning Routine':('bright spa bathroom setting','明亮水疗浴室场景',['water','towel']),
 'Rainy Street Editorial':('rainy city street','雨后城市街道',['water']),
 'Candlelight & Evening':('candlelit evening room','烛光晚间房间',[]),
 'Golden Hour Light':('golden hour window light','黄昏窗边光线',['window']),
 'Morning Light & Drapery':('morning light through drapery','晨光透过纱帘',['window']),
 'Window & Natural Light':('window natural light setting','窗边自然光场景',['window']),
 'Flowing Water Dress':('flowing water studio setting','流水影棚场景',['water']),
 'Tailored & Oversized Shirt':('clean editorial studio','干净时装影棚',['shirt']),
 'Sleek & Wet Hair':('fresh shower-light studio','清新淋浴光影棚',['water']),
}
REQ=[('jacket',r'\bjacket\b'),('robe',r'\brobe\b'),('shirt',r'\bshirt\b'),('pool',r'\bpool\b'),('chair',r'\b(chair|stool|bench)\b'),('couch',r'\b(couch|sofa)\b'),('wall',r'\bwall\b'),('mirror',r'\bmirror\b'),('bed',r'\bbed\b'),('window',r'\bwindow\b'),('towel',r'\btowel\b'),('water',r'\b(water|tub|bathtub|shower|rain|sea|beach)\b'),('stairs',r'\bstairs?\b'),('table',r'\btable\b'),('door',r'\bdoor(way)?\b')]
POSTURE_ZH={'standing':'站姿','sitting':'坐姿','lying':'卧姿','kneeling':'跪姿','closeup':'近景特写','backview':'背影回眸','general':'自然造型姿态'}
CAMERA_ZH={'front':'正面镜头','three-quarter':'四分之三侧面镜头','side':'侧面镜头','high':'俯视镜头','low':'仰视镜头','back':'背面镜头','closeup':'胸部以上近景','full':'全身构图','eye':'平视镜头'}
def infer(e):
    t=(e['tema']+' '+e['nama']+' '+e['isi']).lower()
    if re.search(r'\b(lying|recline|prone|on (her|the) back|on (her|the) stomach|side-lying)\b',t): posture='lying'
    elif re.search(r'\b(kneel|all fours|crouch|squat)\b',t): posture='kneeling'
    elif re.search(r'\b(sit|sitting|seated)\b',t): posture='sitting'
    elif re.search(r'back-view|back view|back to (the )?camera|over-shoulder|over-the-shoulder|from behind',t): posture='backview'
    elif re.search(r'close-up|chest-up|portrait|selfie|collarbone',t) and e['bucket'] in ('tema','body','mimik'): posture='closeup'
    elif re.search(r'\b(stand|standing|walk|stride|twirl|lean)\b',t): posture='standing'
    else:
        posture={'Studio Lounge':'sitting','Poolside & Resort':'standing','Mirror':'standing','Action & Candid':'standing','Photoshoot':'standing','Editorial Glamour':'standing','Bold Editorial':'standing','Playful & Coquette':'standing','Post-Workout Glow':'standing','Natural Active Glow':'standing','High-Contrast Dramatic':'standing','Quiet Studio Moments':'sitting','Props':'standing','Rainy Street Editorial':'standing','Window & Natural Light':'standing','Spa & Morning Routine':'sitting'}.get(e['tema'],'general')
    if 'low angle' in t or 'low-angle' in t: camera='low'
    elif 'high angle' in t or 'high-angle' in t or 'from above' in t: camera='high'
    elif posture=='backview': camera='back'
    elif 'side profile' in t or 'side view' in t or 'in profile' in t: camera='side'
    elif 'three-quarter' in t or '45' in t: camera='three-quarter'
    elif posture=='closeup': camera='closeup'
    elif 'full body' in t or 'full-body' in t: camera='full'
    else: camera='eye'
    if re.search(r'eyes closed|eyes shut',t): gaze='closed'
    elif posture=='backview' and not re.search(r'looking back|glance|over.shoulder',t): gaze='back'
    elif re.search(r'gaze (away|down|lowered)|looking away|eyes down|gaze lowered',t): gaze='away'
    elif re.search(r'at the camera|into the lens|eye contact|looking back|glance',t): gaze='front'
    else: gaze='any'
    requires=[name for name,pat in REQ if re.search(pat,t)]
    scene_en,scene_zh,scene_tags=SCENE.get(e['tema'],('clean editorial studio','干净时装影棚',[]))
    # scene provides its own props, so they are not missing requirements for tema entries
    provided=set(scene_tags)
    if e['bucket']=='tema': requires=[r for r in requires if r not in provided]
    hands='busy' if re.search(r'\b(holding|gripping|pulling|tugging|tracing|touching|resting|hands on|hand on|fingertips)\b',t) else 'any'
    return posture,camera,gaze,requires,scene_en,scene_zh,scene_tags,hands

for e in katalog:
    posture,camera,gaze,requires,scene_en,scene_zh,scene_tags,hands=infer(e)
    action=re.sub(r'\s+',' ',e['isi']).strip()
    e['geometry']={
        'posture':posture,'camera':camera,'gaze':gaze,'hands':hands,
        'action_en':action,
        'scene_en':scene_en,'scene_zh':scene_zh,
        'geometry_en':f"{action} Camera: {camera} framing. Setting: {scene_en}.",
        'geometry_zh':f"{POSTURE_ZH[posture]}，{CAMERA_ZH[camera]}，场景为{scene_zh}，身体线条与重心按姿态自然展开，肩胯错位形成流畅曲线，手部动作与视线方向保持一致。",
    }
    e['tags']={
        'requires':requires,'scene_tags':scene_tags,'gaze':gaze,'hands':hands,
        'face_visible':gaze!='back','posture':posture,'camera':camera,
    }
(root/'katalog.json').write_text(json.dumps(katalog,ensure_ascii=False))
import collections
print('katalog',len(katalog))
print('posture',collections.Counter(e['geometry']['posture'] for e in katalog))
print('requires',collections.Counter(r for e in katalog for r in e['tags']['requires']).most_common())
