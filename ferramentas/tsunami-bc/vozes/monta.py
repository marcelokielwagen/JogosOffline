# Junta as falas escolhidas em som/vozes.bin.  python monta.py <escolhas.json> <vozes.bin> [amostra.wav]
# escolhas: {"socorroH": ["arquivo.wav", tom, duração máxima], ...}   tom > 1 = mais agudo (muda a altura sem mudar a duração)
import sys, os, json, struct, numpy as np, scipy.signal as sg, scipy.io.wavfile as w, librosa
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from grita import adpcm
R = 22050; E = json.load(open(sys.argv[1], encoding='utf8')); cab, dados, tudo = {}, b'', []
for k, (f, tom, mx) in E.items():
    x, _ = librosa.load(f, sr=R); x = sg.sosfiltfilt(sg.butter(2, 120, 'hp', fs=R, output='sos'), x); x /= np.abs(x).max()
    e = np.sqrt(sg.fftconvolve(x * x, np.ones(440) / 440, 'same').clip(0)); o = np.where(e > .035)[0]; x = x[max(0, o[0] - 300):o[-1] + 900]
    if tom != 1: x = librosa.effects.pitch_shift(x, sr=R, n_steps=12 * np.log2(tom), n_fft=1024)
    if len(x) > mx * R: x = librosa.effects.time_stretch(x, rate=len(x) / (mx * R), n_fft=1024)
    e = np.sqrt(sg.fftconvolve(x * x, np.ones(1500) / 1500, 'same').clip(1e-6)); x = x * np.maximum(e / e.max(), .12) ** -.3; x = x / np.abs(x).max(); x = np.tanh(x * 1.7); x = x * min(.9 / np.abs(x).max(), .30 / np.sqrt((x * x).mean()))
    a, b = int(.008 * R), int(.05 * R); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b); cab[k] = [len(dados), len(x)]; dados += adpcm(x); tudo += [x, np.zeros(R // 3)]; print(k, round(len(x) / R, 2), 's rms', round(float(np.sqrt((x * x).mean())), 2))
j = json.dumps({'taxa': R, 'n': cab}, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(sys.argv[2], 'wb').write(struct.pack('<I', len(j)) + j + dados); print((len(j) + 4 + len(dados)) // 1024, 'KB')
if len(sys.argv) > 3: w.write(sys.argv[3], R, (np.concatenate(tudo) * 30000).astype(np.int16))
