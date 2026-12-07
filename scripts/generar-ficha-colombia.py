import json,csv,unicodedata,collections,sys
D=__import__('os').path.join(__import__('os').path.dirname(__file__),'..','data')+'/'
def k(s):
    s=unicodedata.normalize('NFD',s or '').encode('ascii','ignore').decode().upper()
    return ' '.join(s.replace('.',' ').split())
s=json.load(open(D+'semaforo.json')); b=json.load(open(D+'bodegas-co.json')); o=json.load(open(D+'oficinas.json'))
bod={}
for x in b:
    for p in x['poblados']: bod.setdefault(k(p['nombre']),(x['bodega'],x['corte'],p['nota']))
ofi=collections.defaultdict(collections.Counter)
for x in o: ofi[k(x['ciudad'])][x['transportadora']]+=1
PAGO={'COD NORMAL':'Contraentrega normal','ULTIMA MILLA - COD OK':'Contraentrega normal (ultima milla)','COBRAR FLETE ANTICIPADO':'Cobrar el flete por anticipado; el producto contraentrega','PREPAGO OBLIGATORIO':'Prepago obligatorio: pago total antes de despachar'}
rows=[]
for x in s:
    dev={t:v for t,v in (x.get('dev') or {}).items() if v is not None}
    mejor=sorted(dev.items(),key=lambda t:t[1])[:2]
    c=k(x['ciudad']); bo=bod.get(c)
    rows.append({'ciudad':x['ciudad'],'semaforo':x['color'],'devolucion_pct':x['tasa'] if x['tasa'] is not None else '',
     'forma_de_pago':PAGO.get(x['accion'],x['accion']),'ruteo_recomendado':x['ruteo'],
     'menor_devolucion':', '.join(f'{t} {v:.1f}%' for t,v in mejor),
     'bodega_unmerco':bo[0] if bo else '','corte_bodega':bo[1] if bo else '',
     'entrega_producto_unmerco':('1 a 2 dias habiles (24-48 h, sale de bodega Unmerco)' if bo else '3 a 5 dias habiles (fuera de bodega Unmerco)'),
     'entrega_otro_proveedor':'3 a 5 dias habiles',
     'oficinas_retiro':', '.join(f'{t} {n}' for t,n in ofi[c].most_common()) if ofi.get(c) else ''})
w=csv.DictWriter(open(__import__('os').path.join(__import__('os').path.dirname(__file__),'..','fichas/colombia/ciudades_colombia.csv'),'w',newline='',encoding='utf-8'),fieldnames=list(rows[0]))
w.writeheader(); w.writerows(rows)
print(len(rows), sum(1 for r in rows if r['bodega_unmerco']), sum(1 for r in rows if r['oficinas_retiro']))
print(rows[0]); print(collections.Counter(r['forma_de_pago'] for r in rows))
