# script.json -> vo_<id>.wav + durs.json hlasem z hlas/patrik.pt (XTTS-v2, CPU). Každá věta má víc pokusů, vybírá přepis (Whisper).
# MAXT = nejvíc pokusů, TEMPO = zrychlení, JEN=id,id = jen některé věty. Potřebuje složku xtts/ v pracovní složce.
import difflib,json,os,re,subprocess,sys,unicodedata,numpy as np,soundfile as sf,torch
torch.set_num_threads(4)
from TTS.tts.configs.xtts_config import XttsConfig
from TTS.tts.models.xtts import Xtts
from faster_whisper import WhisperModel
TEMPO=float(os.environ.get('TEMPO','1.1')); MAXT=int(os.environ.get('MAXT','8')); JEN=[x for x in os.environ.get('JEN','').split(',') if x]
c=XttsConfig(); c.load_json('xtts/config.json'); m=Xtts.init_from_config(c); m.load_checkpoint(c,checkpoint_dir='xtts',use_deepspeed=False); m.eval()
g,s=torch.load(sys.argv[1],weights_only=True)
W=WhisperModel('small',compute_type='int8',cpu_threads=4)
NUM={'1':'jedna','2':'dva','3':'tři'}
def norm(t):
    t=' '.join(NUM.get(w,w) for w in re.sub(r'[^\w ]','',t.lower()).split())
    t=''.join(ch for ch in unicodedata.normalize('NFD',t) if unicodedata.category(ch)!='Mn')
    return re.sub('ck','k',t).replace('y','i').replace(' ','')
D=json.load(open('durs.json')) if JEN else {}
for q in json.load(open('script.json')):
    if JEN and q['id'] not in JEN: continue
    plain=q['text'].replace('*',''); say=(q.get('say') or plain).rstrip('. ')  # koncovou tečku model čte jako slovo
    best=(-1,)
    for k in range(MAXT):
        torch.manual_seed(1000+k)
        with torch.inference_mode(): x=np.asarray(m.inference(say,'cs',g,s,temperature=.6,repetition_penalty=5.,top_p=.85)['wav'],dtype='float32')
        i=np.where(abs(x)>.015)[0]; x=x[max(0,i[0]-480):i[-1]+1200]; n=int(len(x)/1.5)
        h=' '.join(a.text for a in W.transcribe(np.interp(np.arange(n)*1.5,np.arange(len(x)),x).astype('float32'),language='cs',beam_size=2)[0])
        r=difflib.SequenceMatcher(None,norm(plain),norm(h)).ratio()
        if r>best[0]: best=(r,x,h)
        if r>=.97: break
    r,x,h=best; sf.write('raw.wav',x/abs(x).max()*.8,24000)
    f=f"vo_{q['id']}.wav"; subprocess.run(['ffmpeg','-v','error','-y','-i','raw.wav','-af',f'atempo={TEMPO}','-c:a','pcm_s16le','-bitexact',f],check=True)
    D[q['id']]=round(sf.info(f).duration,3); print(q['id'],k+1,'pokusu',round(r,2),D[q['id']],'s |',h.strip(),flush=True)
json.dump(D,open('durs.json','w')); print('DONE')
