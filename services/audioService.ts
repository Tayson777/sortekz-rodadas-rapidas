
let audioCtx: AudioContext | null = null;

const getAudioContext = (): AudioContext | null => {
    if (audioCtx) return audioCtx;
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContext) {
        audioCtx = new AudioContext();
        return audioCtx;
    }
    return null;
}

interface BeepOptions {
    freq?: number;
    dur?: number;
    vol?: number;
    soundOn: boolean;
}

export const playBeep = ({ freq = 880, dur = 0.06, vol = 0.08, soundOn }: BeepOptions) => {
    const ctx = getAudioContext();
    if (!ctx || !soundOn) return;

    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, ctx.currentTime);
    g.gain.linearRampToValueAtTime(vol, ctx.currentTime + 0.005);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + dur);
    o.stop(ctx.currentTime + dur);
};

export const playDing = ({ soundOn }: { soundOn: boolean }) => {
    if (!getAudioContext() || !soundOn) return;
    playBeep({ freq: 1400, dur: 0.12, vol: 0.12, soundOn });
    setTimeout(() => playBeep({ freq: 900, dur: 0.08, vol: 0.09, soundOn }), 50);
};
