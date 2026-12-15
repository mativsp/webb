function createGoodnightCall() {
  const call = document.createElement('section');
  call.className = 'goodnight-call';
  call.innerHTML = `
    <div class="call-moon" aria-hidden="true"></div>
    <div class="call-avatar"><img src="fotos/01.jpg" alt="Matías y Catalina"><span aria-hidden="true">♡</span></div>
    <p class="call-label">Llamada entrante</p>
    <h3>Matías está llamando…</h3>
    <p class="call-subtitle" role="status"></p>
    <div class="call-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <div class="call-controls">
      <button type="button" class="call-answer">☏ <span>Contestar</span></button>
      <button type="button" class="call-hangup" aria-label="Colgar llamada" hidden><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path fill="currentColor" d="M12 6C7.5 6 3.5 7.7 1 10.5V15c0 .6.4 1 1 1h4c.6 0 1-.4 1-1v-3.5a16 16 0 0 1 10 0V15c0 .6.4 1 1 1h4c.6 0 1-.4 1-1v-4.5C20.5 7.7 16.5 6 12 6Z"/></svg></button>
      <button type="button" class="call-replay" hidden>Volver a llamar</button>
    </div>
    <audio class="call-ringtone" preload="auto" loop src="fotos/dia-15/tono-llamada.mp3"></audio>
    <audio class="call-voice" preload="none" src="fotos/dia-15/buenas-noches.mp3"></audio>`;

  const ringtone = call.querySelector('.call-ringtone');
  const audio = call.querySelector('.call-voice');
  const answer = call.querySelector('.call-answer');
  const replay = call.querySelector('.call-replay');
  const hangup = call.querySelector('.call-hangup');
  let finished = false;
  let closed = false;
  const label = call.querySelector('.call-label');
  const title = call.querySelector('h3');
  const subtitle = call.querySelector('.call-subtitle');
  let pausedCoverSong = !song.paused;
  song.pause();
  ringtone.volume = 0.55;
  ringtone.play().catch(() => {
    subtitle.textContent = 'Toque la pantalla para escuchar el tono de llamada ♡';
  });

  call.addEventListener('pointerdown', (event) => {
    if (event.target.closest('button')) return;
    if (!call.classList.contains('answered') && ringtone.paused) ringtone.play().catch(() => {});
  });

  function restoreCoverSong() {
    if (pausedCoverSong) playMusic();
    pausedCoverSong = false;
  }

  async function startCall() {
    finished = false;
    replay.hidden = true;
    hangup.hidden = false;
    label.textContent = 'Conectando…';
    title.textContent = 'Matías';
    ringtone.pause();
    ringtone.currentTime = 0;
    call.classList.add('answered');
    answer.hidden = true;
    audio.currentTime = 0;
    try {
      await audio.play();
      if (finished || closed) return;
      subtitle.textContent = '';
    } catch {
      if (finished || closed) return;
      endCall();
      subtitle.textContent = 'No se pudo escuchar el mensaje. Toque «Volver a llamar» ♡';
      replay.hidden = false;
    }
  }

  answer.addEventListener('click', startCall);
  replay.addEventListener('click', startCall);
  function endCall() {
    finished = true;
    ringtone.pause();
    audio.pause();
    call.classList.add('answered');
    call.classList.remove('speaking');
    answer.hidden = true;
    hangup.hidden = true;
    replay.hidden = false;
    label.textContent = 'Matías';
    title.textContent = 'Llamada finalizada';
    subtitle.textContent = '';
  }
  hangup.addEventListener('click', endCall);
  audio.addEventListener('playing', () => {
    if (finished || closed) {
      audio.pause();
      return;
    }
    call.classList.add('speaking');
    label.textContent = 'Llamada en curso';
    title.textContent = 'Matías';
  });
  audio.addEventListener('pause', () => call.classList.remove('speaking'));
  audio.addEventListener('ended', endCall);
  audio.addEventListener('error', () => {
    if (closed) return;
    endCall();
    subtitle.textContent = 'No se pudo cargar el mensaje. Inténtelo de nuevo ♡';
    replay.hidden = false;
  });
  call.stopCall = () => {
    closed = true;
    ringtone.pause();
    audio.pause();
    restoreCoverSong();
  };
  return call;
}
