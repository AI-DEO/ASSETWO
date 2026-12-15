import random, itertools, json, re
ids=re.findall(r'\{id:"(\w+)",f:(\d)', open('data.js').read())
fam={i:int(f) for i,f in ids}; L=[i for i,_ in ids]
best=None
for seed in range(2000):
    random.seed(seed)
    cnt={l:0 for l in L}; used=set(); pairs=[]
    cand=[p for p in itertools.combinations(L,2)]
    random.shuffle(cand)
    # prefer cross-family
    cand.sort(key=lambda p: fam[p[0]]==fam[p[1]])
    for a,b in cand:
        if cnt[a]<9 and cnt[b]<9:
            pairs.append((a,b)); cnt[a]+=1; cnt[b]+=1
        if len(pairs)==90: break
    if len(pairs)==90: best=pairs; break
print(seed,len(best), sum(fam[a]==fam[b] for a,b in best))
# order to avoid same lever in consecutive pairs
for sd in range(10000):
    random.seed(sd); pool=best[:]; random.shuffle(pool); seq=[]
    while pool:
        c=[p for p in pool if not seq or not set(p)&set(seq[-1])]
        if not c: break
        p=c[0]; seq.append(p); pool.remove(p)
    if len(seq)==90: best=seq; break
use={l:0 for l in L}; out=[]
for a,b in best:
    if random.random()<.5: a,b=b,a
    out.append([a,use[a]%5,b,use[b]%5]); use[a]+=1; use[b]+=1
print(all(not set(best[i])&set(best[i+1]) for i in range(89)))
open('pairs.js','w').write('const PAIRS='+json.dumps(out)+';\n')
