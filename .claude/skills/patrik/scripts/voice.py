# script.json -> vo_<id>.wav + durs.json. TEMPO = zrychlení beze změny výšky (uživatel chce svižný hlas).
import json,os,subprocess,wave,numpy as np
from piper_tts import PiperVoice,SynthesisConfig
TEMPO=float(os.environ.get('TEMPO','1.27'))
v=PiperVoice.load('v.onnx'); D={}
for s in json.load(open('script.json')):
    x=np.concatenate([c.audio_int16_array for c in v.synthesize(s.get('say') or s['text'].replace('*',''),SynthesisConfig(length_scale=.81,noise_scale=.5,noise_w_scale=.33))]).astype(float)
    i=np.where(abs(x)>350)[0]; x=x[max(0,i[0]-400):i[-1]+1200]; x*=26000/abs(x).max()
    f=f"vo_{s['id']}.wav"; w=wave.open('raw.wav','wb'); w.setparams((1,2,v.config.sample_rate,0,'NONE','')); w.writeframes(x.astype('<i2').tobytes()); w.close()
    subprocess.run(['ffmpeg','-v','error','-y','-i','raw.wav','-af',f'atempo={TEMPO}','-c:a','pcm_s16le','-bitexact',f],check=True)
    w=wave.open(f); D[s['id']]=round(w.getnframes()/w.getframerate(),3)
json.dump(D,open('durs.json','w')); print(D)
