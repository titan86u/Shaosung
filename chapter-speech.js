(() => {
  const style = document.createElement('style');
  style.textContent = `
    nav { justify-content: center; gap: 0; flex-wrap: nowrap; font-size: clamp(14px, 1rem, 20px); }
    nav a, nav span { white-space: nowrap; }
    .reading-controls { padding-top: 52px; }
    .speech-controls { position: fixed; top: 8px; right: 8px; z-index: 999; display: flex; gap: 5px; padding: 6px; border-radius: 8px; background: rgba(20,20,20,.78); border: 1px solid rgba(200,200,200,.55); }
    .speech-controls button { min-height: 40px; padding: 0 10px; color: #eee; background: rgba(70,70,70,.85); border: 1px solid #aaa; border-radius: 5px; font-size: 16px; }
    .speech-controls button:disabled { opacity: .5; }
    .speech-current { background: rgba(190, 190, 120, .15); border-radius: 4px; }
  `;
  document.head.append(style);
  const box = document.createElement('div');
  box.className = 'speech-controls';
  box.setAttribute('aria-label', '朗讀控制');
  box.innerHTML = '<button type="button">朗讀</button><button type="button" disabled>暫停</button>';
  document.body.append(box);
  const [play, pause] = box.querySelectorAll('button');
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
    play.disabled = true;
    play.title = '此瀏覽器不支援朗讀';
    return;
  }
  const synth = window.speechSynthesis;
  const chunks = [];
  const chunkElements = [];
  let highlighted = null;
  for (const el of document.querySelectorAll('h1, body > p')) {
    const text = el.textContent.trim();
    if (!text) continue;
    // Short utterances avoid mobile speech engines stopping during long chapters.
    for (let i = 0; i < text.length; i += 120) { chunks.push(text.slice(i, i + 120)); chunkElements.push(el); }
  }
  let index = 0, offset = 0, currentStart = 0, generation = 0, state = 'idle';
  function setState(value) {
    state = value;
    play.disabled = value === 'playing' || !chunks.length;
    play.textContent = value === 'paused' ? '繼續' : '朗讀';
    pause.disabled = value !== 'playing';
  }
  function speak(token) {
    if (token !== generation || state !== 'playing') return;
    if (index >= chunks.length) { index = 0; offset = 0; if (highlighted) highlighted.classList.remove('speech-current'); highlighted = null; setState('idle'); return; }
    currentStart = offset;
    const utterance = new SpeechSynthesisUtterance(chunks[index].slice(currentStart));
    utterance.lang = 'zh-TW';
    const voices = synth.getVoices();
    const voice = voices.find(v => /^zh[-_]TW$/i.test(v.lang)) || voices.find(v => /^zh[-_]Hant/i.test(v.lang)) || voices.find(v => /^zh/i.test(v.lang));
    if (voice) utterance.voice = voice;
    utterance.onstart = () => {
      if (token !== generation) return;
      const el = chunkElements[index];
      if (highlighted !== el) {
        if (highlighted) highlighted.classList.remove('speech-current');
        highlighted = el;
        el.classList.add('speech-current');
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    };
    utterance.onboundary = e => { if (token === generation && Number.isFinite(e.charIndex)) offset = Math.min(chunks[index].length, currentStart + e.charIndex); };
    utterance.onend = () => { if (token !== generation || state !== 'playing') return; index++; offset = 0; speak(token); };
    utterance.onerror = e => { if (token !== generation) return; setState('paused'); play.title = '朗讀失敗，請檢查手機的中文語音設定後重試'; };
    synth.speak(utterance);
  }
  play.addEventListener('click', () => {
    play.title = '';
    ++generation;
    synth.cancel();
    setState('playing');
    speak(generation);
  });
  pause.addEventListener('click', () => {
    ++generation;
    synth.cancel();
    setState('paused');
  });
  window.addEventListener('pagehide', () => { ++generation; synth.cancel(); });
})();
