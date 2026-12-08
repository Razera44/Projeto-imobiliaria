from concurrent.futures import ThreadPoolExecutor
import requests,io
from PIL import Image
ids=['1613977257363-707ba9348227','1600607687920-4e2a09cf159d','1600585154340-be6161a56a0c','1600607687939-ce8a6c25118c','1613977257592-4871e5fcd7c4','1600210492486-724fe5c67fb0','1600566753190-17f0baa2a6c3','1600047509807-ba8f99d2cdde','1600585154526-990dced4db0d','1600607688969-a5bfcd646154','1600566752355-35792bedcfea','1486406146926-c627a92ad1ab','1600607687644-c7171b42498f']
def save(t):
 i,id=t
 try:
  r=requests.get('https://images.unsplash.com/photo-'+id+'?auto=format&fit=crop&w='+('2100' if i<5 else '1100')+'&q=85',timeout=45);r.raise_for_status();im=Image.open(io.BytesIO(r.content)).convert('RGB')
  for w in [640,1200,1920] if i<5 else [640,1200]:
   a=im.copy();a.thumbnail((w,w));a.save(f'public/fotos/{i}-{w}.webp',quality=85)
  return (i,im.size)
 except Exception as e:return(i,str(e))
print(list(ThreadPoolExecutor(6).map(save,enumerate(ids))))
