// Ледь чутні звуки конверта: тріск сургучу та шелест паперу.
// Звук синтезується в браузері (Web Audio API), без жодних аудіофайлів — сайт не стає важчим.
// Викликати лише з обробника дотику/кліку: браузери дозволяють звук тільки після дії гостя.
// Якщо на телефоні увімкнено беззвучний режим, iPhone звук не відтворить — це нормально.

const MASTER_VOLUME = 0.22; // загальна гучність (0…1); «ледь чутно» — близько 0.2

let ctx = null;
let noise = null;

function getNoise(audio) {
    if (noise) return noise;
    // 2 секунди білого шуму — з нього «вирізаємо» і тріск, і шелест різними фільтрами
    const len = Math.floor(audio.sampleRate * 2);
    noise = audio.createBuffer(1, len, audio.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return noise;
}

// Один «шматочок» відфільтрованого шуму з плавним наростанням і згасанням
function burst(audio, out, { at, dur, type, freq, q = 0.7, gain, attack }) {
    const src = audio.createBufferSource();
    src.buffer = getNoise(audio);
    src.playbackRate.value = 0.8 + Math.random() * 0.4; // щоразу трохи інакше, як справжній папір

    const filter = audio.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;

    const env = audio.createGain();
    env.gain.setValueAtTime(0.0001, at);
    env.gain.linearRampToValueAtTime(gain, at + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, at + dur);

    src.connect(filter).connect(env).connect(out);
    src.start(at, Math.random()); // випадкове місце в буфері шуму
    src.stop(at + dur + 0.05);
}

/**
 * Відтворює звукову доріжку відкриття конверта.
 * Час (у секундах) збігається з анімацією в Mail.jsx: тріск 0 → клапан 0.38 → картка 1.15 → обкладинка 3.5.
 * @param {boolean} short — лише тріск (для тих, хто вимкнув анімації в системі)
 */
export function playEnvelopeSound(short = false) {
    try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!ctx || ctx.state === 'closed') ctx = new AC();
        if (ctx.state === 'suspended') ctx.resume();

        const t = ctx.currentTime + 0.03;
        const master = ctx.createGain();
        master.gain.value = MASTER_VOLUME;
        master.connect(ctx.destination);

        // 1) Тріск сургучу: глухий «тук» + два сухі клацання
        burst(ctx, master, { at: t, dur: 0.12, type: 'lowpass', freq: 500, gain: 0.5, attack: 0.004 });
        burst(ctx, master, { at: t, dur: 0.07, type: 'highpass', freq: 1800, gain: 0.55, attack: 0.002 });
        burst(ctx, master, { at: t + 0.05, dur: 0.06, type: 'highpass', freq: 2600, gain: 0.35, attack: 0.002 });
        if (short) return;

        // 2) Клапан відкривається — короткий шелест
        burst(ctx, master, { at: t + 0.38, dur: 0.6, type: 'bandpass', freq: 3000, gain: 0.16, attack: 0.18 });
        // 3) Картка виїжджає з конверта — довгий мʼякий шурхіт
        burst(ctx, master, { at: t + 1.15, dur: 1.25, type: 'bandpass', freq: 4200, q: 0.5, gain: 0.1, attack: 0.45 });
        // 4) Обкладинка листівки відкривається
        burst(ctx, master, { at: t + 3.5, dur: 0.75, type: 'bandpass', freq: 3200, gain: 0.13, attack: 0.22 });
    } catch {
        // Звук — лише прикраса: якщо браузер не дозволив, просто тиша
    }
}

// Звільняємо аудіо, коли заставка закрилась
export function stopEnvelopeSound() {
    if (ctx && ctx.state !== 'closed') ctx.close().catch(() => {});
    ctx = null;
    noise = null;
}
