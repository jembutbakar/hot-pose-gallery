import json, subprocess, time
URL="https://ai-pose-gallery.anhao.app/mcp"
def call(name,args,i):
    body=json.dumps({"jsonrpc":"2.0","id":i,"method":"tools/call","params":{"name":name,"arguments":args}})
    out=subprocess.check_output(["curl","-s","-X","POST",URL,"-H","Content-Type: application/json","-H","Accept: application/json, text/event-stream","-d",body],timeout=60)
    d=json.loads(out); txt="".join(c.get("text","") for c in d["result"]["content"])
    return json.loads(txt)
def paginate(name,args):
    items=[]; offset=0
    while True:
        r=call(name,{**args,"limit":20,"offset":offset},200+offset)
        batch=r.get("items") or []
        items+=batch
        total=r.get("total_matched") or 0
        print(name,args,"offset",offset,"batch",len(batch),"total",total,flush=True)
        offset+=len(batch)
        if not batch or offset>=total: break
        time.sleep(0.3)
    return items
data={}
data["poses"]=paginate("search_poses",{"system":"全身单人・性感系","include_nsfw":True})+paginate("search_poses",{"system":"双人缠绵","include_nsfw":True})
# costumes: query hot categories, keep is_nsfw only
cost=[]
for q in ["lingerie","bikini","swimsuit","maid","bunny","corset","sleepwear","stockings"]:
    cost+=paginate("search_costumes",{"query":q,"include_nsfw":True})
seen={}
for c in cost:
    if c.get("is_nsfw"): seen[c["id"]]=c
data["costumes"]=list(seen.values())
data["characters"]=paginate("search_characters",{"category":"纯欲辣妹"})+paginate("search_characters",{"category":"泳装度假"})
print({k:len(v) for k,v in data.items()})
json.dump(data,open("/home/hatch/workspace/hot-gallery/data.json","w"),ensure_ascii=False)
