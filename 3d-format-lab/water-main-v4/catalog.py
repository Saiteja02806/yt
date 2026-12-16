import gzip,json,requests,concurrent.futures
url='https://huggingface.co/datasets/allenai/objaverse/resolve/main/'
def read(fn):
 r=requests.get(url+fn,timeout=35);r.raise_for_status()
 return json.loads(gzip.decompress(r.content))
if __name__=='__main__':
 ids=read('lvis-annotations.json.gz')['cab_(taxi)']
 def describe(pair):
  i,u=pair
  try:
   r=requests.get('https://api.sketchfab.com/v3/models/'+u,timeout=8)
   r.raise_for_status();m=r.json()
   return (i,u[:6],m['name'][:48],m['faceCount'],(m.get('license') or {}).get('slug'),m['user']['username'])
  except Exception as e:return (i,str(e)[:27])
 with concurrent.futures.ThreadPoolExecutor(5) as pool:
  for line in pool.map(describe,enumerate(ids)):print(*line,flush=True)
