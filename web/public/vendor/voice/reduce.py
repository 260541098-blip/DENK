"""Run with path to the extracted npm package. Outputs the local language subset."""
from pathlib import Path
import re,sys,shutil
root=Path(sys.argv[1])
js=(root/'espeak-ng.js').read_text()
data=(root/'espeak-ng.data').read_bytes()
out=bytearray()
index=[]
for f,a,b in re.findall(r'{filename:"([^"]+)",start:(\d+),end:(\d+)}',js):
 if f.endswith('_dict') and Path(f).stem.split('_')[0] not in ('de','fr','en','tr','ku','ar'):continue
 i=len(out)
 out.extend(data[int(a):int(b)])
 index.append('{filename:"%s",start:%d,end:%d}'%(f,i,len(out)))
assert len(index)>200 and 1e6<len(out)<2e6
i=js.index('{filename:')
j=js.index('})})();',i)
Path('espeak-ng.js').write_text(js[:i]+','.join(index)+'],remote_package_size:'+str(len(out))+js[j:])
Path('espeak-ng.data').write_bytes(out)
shutil.copyfile(root/'COPYING','COPYING.txt')
