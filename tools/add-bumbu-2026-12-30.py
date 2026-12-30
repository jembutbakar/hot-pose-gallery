#!/usr/bin/env python3
"""Add 36 bumbu entries researched 30 Dec 2026.
Sources: KATALOG-KOMBO-FULL.md B7-B9 + OC-M/B/S (adapted soft fashion wording,
S8 excluded per catalog gate record), BM1-BM3 direction variants, mastered poses,
camera-interaction geometry. Existing restored OC entries already in katalog as
mimik/body; these are bumbu-slot hand/lip/camera/body-direction combos, distinct names.
"""
import json, pathlib
p = pathlib.Path(__file__).resolve().parent.parent / "katalog.json"
d = json.loads(p.read_text())
assert max(x["id"] for x in d) == "KAT-841", max(x["id"] for x in d)

# nama, isi EN, geometry_zh, posture, gaze, hands
E = [
 # tangan
 ("Finger Bite Tease","One fingertip resting lightly between the lips, teeth catching the fingertip gently, chin slightly down, gaze direct into the lens, the other hand relaxed at the waist.","一根指尖轻轻停在双唇之间，牙齿轻咬指尖，下巴微微低下，目光直视镜头，另一只手放松垂在腰侧。","general","front","one"),
 ("Fingertip Lip Trace","One fingertip tracing slowly along the lower lip from corner to center, head tilted slightly, half-lidded gaze into the lens, shoulders low.","一根指尖沿下唇从唇角缓缓滑向中央，头部微微倾斜，半垂眼帘望向镜头，双肩放松下沉。","general","front","one"),
 ("Shoulder Strap Tug","One hand hooking a finger under the shoulder strap and easing it a fraction outward, the opposite shoulder dropped, chin turned toward the raised shoulder, gaze back to the lens.","一只手用手指勾住肩带，轻轻向外拉开少许，对侧肩膀下沉，下巴转向抬起的肩膀，目光回望镜头。","general","front","one"),
 ("Waistband Hook Pull","One thumb hooked into the waistband pulling it a fraction away from the waist, hip pushed to the opposite side, torso counter-rotated, gaze into the lens.","一只拇指勾住腰头，轻轻向外拉开少许，髋部推向对侧，躯干反向转动，目光望向镜头。","standing","front","one"),
 ("Hair Tousle Sweep","One hand sweeping up through the hair from forehead to crown, elbow wide, head tipping into the hand, loose strands falling over one shoulder, gaze into the lens.","一只手从额前向头顶梳理头发，手肘向外打开，头部轻靠向手掌，散落发丝垂过一侧肩膀，目光望向镜头。","general","front","one"),
 ("Hair Strand Twirl","One index finger twirling a loose strand of hair beside the cheek, elbow tucked, head tilted toward the hand, teasing half-smile, gaze into the lens.","一根食指在脸颊旁缠绕一缕散发，手肘收拢，头部向手的方向倾斜，唇边带戏谑半笑，目光望向镜头。","general","front","one"),
 ("Collarbone Nail Trace","Fingernails tracing one slow line along the collarbone toward the shoulder, neck elongated, chin lifted slightly, gaze drifting back to the lens.","指尖沿锁骨向肩膀缓缓划出一道线，脖颈拉长，下巴微微抬起，目光缓缓回到镜头。","general","front","one"),
 ("Neck Glide Hand","One hand gliding down the side of the neck to rest at the top of the chest, fingers spread softly, head tilted away from the hand, gaze into the lens.","一只手沿颈侧滑下，停在胸口上方，手指柔和展开，头部向远离手的方向倾斜，目光望向镜头。","general","front","one"),
 ("Chin Rest Knuckles","Chin resting on curled knuckles, elbow propped, head weight settled into the hand, half-lidded gaze into the lens, shoulders relaxed.","下巴枕在弯曲的指节上，手肘有支撑，头部重量落在手上，半垂眼帘望向镜头，双肩放松。","general","front","one"),
 ("Both Hands Hair Lift","Both hands lifting the hair up and back from the nape, elbows wide and high, ribcage lifted, chin raised, gaze down into the lens.","双手将头发从颈后向上向后托起，双肘高高向外打开，胸廓上提，下巴抬起，目光向下望向镜头。","general","front","both"),
 # bibir/lidah
 ("Lower Lip Bite Chin Down","Teeth gently catching the lower lip, chin dipped low, eyes peering up through the lashes into the lens, shoulders relaxed and low.","牙齿轻轻咬住下唇，下巴低垂，双眼透过睫毛向上望向镜头，双肩放松下沉。","general","front","any"),
 ("Tongue Lip Trace","Tongue barely tracing the lower lip from one corner, head still, catlike stare locked on the lens, one shoulder raised slightly.","舌尖轻轻沿下唇一角划过，头部静止，猫一般的目光锁定镜头，一侧肩膀微微抬起。","general","front","any"),
 ("Wink Tongue Tease","One eye winked shut, tongue tip peeking at the corner of a parted smile, head tilted, one hand raised beside the cheek.","一只眼睛眨闭，舌尖在微张笑容的唇角探出，头部倾斜，一只手抬在脸颊旁。","general","front","one"),
 ("Parted Lip Exhale Lean","Lips parted mid-exhale, torso leaning a fraction toward the lens, heavy-lidded gaze, hair falling forward over one shoulder.","双唇微张如正呼气，躯干向镜头方向微微前倾，眼帘沉沉，头发向前垂过一侧肩膀。","general","front","any"),
 ("Air Kiss Fingertips","Fingertips pressed to pursed lips then opening toward the lens in an air-kiss, chin up, eyes smiling, shoulders lifted playfully.","指尖贴在嘟起的双唇上，随后向镜头打开送出飞吻，下巴抬起，眼中带笑，双肩俏皮上抬。","general","front","one"),
 ("Brow Raise Lip Corner","One eyebrow raised, one corner of the lips lifted in a knowing smirk, chin level, gaze locked on the lens, head tilted a fraction.","一侧眉毛挑起，一侧唇角上扬成会意的坏笑，下巴保持水平，目光锁定镜头，头部微微倾斜。","general","front","any"),
 # interaksi kamera
 ("Come Closer Lean","Torso leaning in toward the lens from the hips, one hand reaching low out of frame, chin down eyes up, hair swinging forward, intimate close framing.","躯干从髋部向镜头方向探近，一只手向画面下方伸出，下巴低下双眼上抬，头发向前摆动，近距离亲密构图。","general","front","one"),
 ("Reach Toward Lens Palm Soft","One arm reaching straight toward the lens, fingers soft and slightly curled, shoulder rolled forward, head tilted behind the reaching hand, gaze into the lens.","一只手臂直直伸向镜头，手指柔和微卷，肩膀向前滚动，头部在伸出的手后倾斜，目光望向镜头。","general","front","one"),
 ("Beckoning Finger Curl","One index finger curling in a beckoning gesture at chest height, elbow tucked, chin dipped, teasing half-smile, gaze locked on the lens.","一根食指在胸口高度弯曲招手，手肘收拢，下巴低垂，唇边戏谑半笑，目光锁定镜头。","general","front","one"),
 ("Palm Press Glass","One palm pressed flat toward the lens as if against glass, fingers spread, face close beside the hand, gaze through the fingers into the lens.","一只手掌平贴伸向镜头如同按在玻璃上，手指展开，脸贴近手旁，目光透过指间望向镜头。","general","front","one"),
 ("Over Shoulder Beckon","Body turned three-quarters away, looking back over the shoulder, one hand beckoning low behind the hip, chin close to the shoulder.","身体四分之三转离镜头，回头越过肩膀望来，一只手在髋后低处招手，下巴贴近肩膀。","standing","front","one"),
 ("Kneeling Come Closer","Kneeling tall, torso leaning forward from the knees toward the lens, both hands resting on the thighs, chin down eyes up.","高跪姿，躯干从膝盖向镜头方向前倾，双手放在大腿上，下巴低下双眼上抬。","kneeling","front","both"),
 # badan varian arah
 ("Hip Sway Counter Shoulder","Hips swayed to one side with weight on one leg, shoulders counter-rotated against the hips, waist pulled into a soft S curve, gaze back at the lens.","髋部摆向一侧，重心落在一只脚上，双肩与髋部反向转动，腰线拉成柔和的S形曲线，目光回望镜头。","standing","front","any"),
 ("Hip Push Diagonal Front","One hip pushed forward toward the lens, hip line diagonal, torso twisted back, one hand on the pushed hip, gaze into the lens.","一侧髋部向前送向镜头，髋线成斜线，躯干向后扭转，一只手放在送出的髋上，目光望向镜头。","standing","front","one"),
 ("Chest Lift Shoulder Roll","Chest lifted and open, shoulders rolled back and down, spine arched slightly, collarbones defined, chin raised, gaze into the lens.","胸部抬起打开，双肩向后向下滚动，脊柱微微后弯，锁骨线条清晰，下巴抬起，目光望向镜头。","general","front","any"),
 ("Waist Cinch Hands Frame","Both hands framing the waist with fingers spread and thumbs forward, elbows out, waist drawn in, hips and shoulders opened outward, gaze into the lens.","双手以展开的手指框住腰部，拇指向前，双肘向外，腰部收紧，髋部与肩膀向外打开，目光望向镜头。","general","front","both"),
 ("Lower Back Dip Side","Lower back dipped inward in profile, waistline curving into a soft arc, hip line lifted, head turned back toward the lens over the shoulder.","侧面腰部向内微塌，腰线弯成柔和弧线，臀线随之上扬，头部回转越过肩膀望向镜头。","standing","front","any"),
 ("Seated Hip Shift","Seated with weight shifted onto one hip, legs angled to the opposite side, torso twisted back toward the lens, one hand planted behind.","坐姿重心移向一侧髋部，双腿斜向对侧，躯干扭转回望镜头，一只手撑在身后。","sitting","front","one"),
 ("Seated Knee Up Toe Point","Seated tall with one knee bent up, calf flexed and toe pointed, arms resting loose, spine in a soft S line, gaze into the lens.","坐姿挺直，一侧膝盖弯起，小腿绷紧脚尖点地，双臂放松，脊柱成柔和S线，目光望向镜头。","sitting","front","any"),
 ("Ankle Cross Thigh Press","Seated with ankles crossed and thighs pressed together, seated tall, hands resting on the knees, chin level, gaze into the lens.","坐姿双脚踝交叉，大腿并拢贴合，坐姿挺直，双手放在膝盖上，下巴水平，目光望向镜头。","sitting","front","both"),
 ("Cat Stretch Overhead","Stretching tall with both arms overhead, ribcage lifted, waist elongated, head tipped back slightly, gaze returning to the lens.","双臂举过头顶向上伸展，胸廓上提，腰部拉长，头部微微后仰，目光回到镜头。","general","front","both"),
 ("Recline Palm Chest Lift","Leaning back on both palms, chest lifted toward the light, throat exposed, legs extended to one side, gaze into the lens.","双掌撑地向后倚靠，胸部向光线方向抬起，喉部线条展开，双腿伸向一侧，目光望向镜头。","sitting","front","both"),
 ("Shoulder Leading Arch","Back arched just enough to accentuate the silhouette, one shoulder leading toward the lens, waist cinched by the twist, gaze over the leading shoulder.","背部微微后弯凸显轮廓，一侧肩膀向镜头方向领先，扭转收紧腰部，目光越过领先的肩膀望来。","general","front","any"),
 ("Spine S Hip Cocked","Spine curved in a soft S line, one hip cocked high, opposite shoulder dropped, neck elongated, gaze back at the lens.","脊柱弯成柔和的S线，一侧髋部高高顶起，对侧肩膀下沉，脖颈拉长，目光回望镜头。","standing","front","any"),
 ("Torso Twist Waist Cinch","Torso twisted to push one shoulder forward, waist cinched by the rotation, hips square, face turned back square to the lens.","躯干扭转将一侧肩膀向前送出，旋转收紧腰部，髋部保持正对，脸转回正对镜头。","general","front","any"),
 ("Knee Pop Hip Ease","One knee bent slightly to break the straight line, weight settled on the other leg, hip eased to one side, shoulders level, gaze into the lens.","一侧膝盖微微弯曲打破直线，重心落在另一只脚上，髋部向一侧放松，双肩保持水平，目光望向镜头。","standing","front","any"),
]
assert len(E) == 36
existing = {x["nama"].lower() for x in d}
for i, (nama, isi, zh, posture, gaze, hands) in enumerate(E):
    assert nama.lower() not in existing, nama
    d.append({
        "id": f"KAT-{842+i}", "tema": "Bumbu Kombo", "bucket": "bumbu", "nama": nama,
        "isi": isi, "sumber": "Katalog Kombo FULL B7-B9/OC adapted + BM variants (riset 30 Dec 2026)",
        "prompt": isi,
        "geometry": {"posture": posture, "camera": "eye", "gaze": gaze, "hands": hands,
                     "action_en": isi, "scene_en": "clean editorial studio", "scene_zh": "干净时装影棚",
                     "geometry_en": isi + " Camera: eye framing. Setting: clean editorial studio.",
                     "geometry_zh": zh},
        "tags": {"requires": [], "scene_tags": [], "gaze": gaze, "hands": hands,
                 "face_visible": True, "posture": posture, "camera": "eye"},
    })
p.write_text(json.dumps(d, ensure_ascii=False, indent=1))
from collections import Counter
print(len(d), Counter(x["bucket"] for x in d))
