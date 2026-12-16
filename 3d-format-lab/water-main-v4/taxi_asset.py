"""Read Andrew Duong's CC BY 4.0 taxicab. Keep model bytes in RAM."""
import hashlib,mmap,time
URL='https://huggingface.co/datasets/allenai/objaverse/resolve/main/glbs/000-145/d4c035d5857f4b49baf2ee27f7051a16.glb'
DIGEST='5599c94fa193ae7a614f27ac9c20ca2a0be3c6bdb14d83558745f957e626e97b'
def memory():
 return mmap.mmap(-1,13543788,tagname='Local\\WaterMainTaxi_'+DIGEST)
def read_asset():
 with memory() as buf:
  data=buf[:]
  if hashlib.sha256(data).hexdigest()==DIGEST:return data
  import requests
  r=requests.get(URL,timeout=65)
  r.raise_for_status()
  assert hashlib.sha256(r.content).hexdigest()==DIGEST
  return r.content
if __name__=='__main__':
 with memory() as buf:
  buf[:]=read_asset()
  print('Verified asset in RAM for ten minutes',flush=True)
  time.sleep(600)
