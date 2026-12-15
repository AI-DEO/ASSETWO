import json,random,sys
q=json.load(open(sys.argv[1]))
want={'aff':('E',3,1,0),'amb':('C',4,1,0),'ene':('E',4,1,0),'soc':('E',2,1,0),'con':('A',1,1,1),'bie':('A',3,1,1),'coo':('A',4,1,1),'mod':('A',5,1,1),'ima':('O',1,1,2),'cur':('O',5,1,2),'cha':('O',4,1,2),'est':('O',2,1,2),'org':('C',2,1,3),'fia':('C',3,1,3),'per':('C',5,1,3),'pru':('C',6,1,3),'ser':('N',1,-1,4),'mai':('N',2,-1,4),'ass':('N',4,-1,4),'res':('N',6,-1,4)}
fix={"Je suis toujours occupé":"Je suis toujours occupé·e","Je préfère être seul":"Je préfère être seul·e","Je suis indifférent aux sentiments des autres":"Les sentiments des autres me laissent indifférent·e","Je laisse ma chambre en désordre":"Je laisse mon espace de travail en désordre","J'adore les grandes fêtes":"J'adore les grandes soirées","Je parle à beaucoup de personnes dans les fêtes":"Je parle à beaucoup de monde lors des soirées","Je crois être meilleur que les autres":"Je pense être meilleur·e que les autres","Je ne suis pas intéressé par les discussions théoriques":"Les discussions théoriques ne m'intéressent pas","Je suis toujours préparé":"Je suis toujours préparé·e","Je deviens stressé facilement":"Je stresse facilement","Je me sens dépassé par les événements":"Je me sens dépassé·e par les événements","Je ne suis pas facilement agacé":"Je ne m'agace pas facilement","Je ne suis pas dérangé par les situations sociales difficiles":"Les situations sociales difficiles ne me dérangent pas","J'adore une bonne bagarre":"J'aime bien une bonne dispute","J'aime prendre ça mollo":"J'aime prendre les choses tranquillement","Je n'apprécie pas visiter des musées d'art":"Je n'aime pas visiter les musées d'art"}
S={}
for k,(d,f,sg,fam) in want.items():
  S[k]=[[fix.get(x['text'],x['text']),(1 if x['keyed']=='plus' else -1)*sg] for x in q if x['domain']==d and x['facet']==f]
keys=list(want)
best=None
for attempt in range(4000):
  random.seed(attempt)
  cnt={k:7 for k in keys}; use={k:0 for k in keys}; pairs=[];ok=True
  for i in range(70):
    avail=[k for k in keys if cnt[k]>0]
    a=max(avail,key=lambda k:(cnt[k],random.random()))
    cand=[k for k in avail if k!=a and want[k][3]!=want[a][3]]
    if not cand: ok=False;break
    random.shuffle(cand)
    ia=S[a][use[a]%4]
    def sc(k):
      ib=S[k][use[k]%4];same=ia[1]==ib[1]
      return (cnt[k],same,random.random())
    b=max(cand,key=sc)
    ib=S[b][use[b]%4]
    pairs.append([a,use[a]%4,b,use[b]%4]); use[a]+=1;use[b]+=1;cnt[a]-=1;cnt[b]-=1
  if not ok: continue
  same=sum(S[p[0]][p[1]][1]==S[p[2]][p[3]][1] for p in pairs)
  # avoid identical trait pair repeated
  combos=len(set(tuple(sorted((p[0],p[2]))) for p in pairs))
  score=same+combos*2
  if best is None or score>best[0]: best=(score,same,combos,pairs)
print(best[:3],file=sys.stderr)
pairs=best[3];random.seed(7);random.shuffle(pairs)
pairs=[p if random.random()<.5 else [p[2],p[3],p[0],p[1]] for p in pairs]
json.dump({'S':S,'P':pairs},open('/home/claude/p2/items.json','w'),ensure_ascii=False)
