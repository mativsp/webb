// El regalo del 6: cinco preguntas para descubrir un vale especial.
(() => {
  const questions = [
    { text: '¿Cuál es mi comida favorita?', options: ['Pizza', 'Sushi', 'Hamburguesasss', 'Papas fritas'], correct: 1 },
    { text: '¿Qué instrumento me gustaría tocar mucho mejor?', options: ['Guitarra', 'Ukelele', 'Violín', 'Bajo'], correct: 2 },
    { text: '¿Qué cosa que usted hace me pone más feliz?', options: ['Sus besitos', 'Cuando me dice cosas lindas', 'Cuando me invita a jugar', 'Todo'], correct: 3 },
    { text: '¿Qué carrera quiero estudiar?', options: ['Administración de Empresas', 'Payaso', 'Ingeniería en Informática', 'Ingeniería Civil en Computación'], correct: 3 },
    { text: '¿Cuál es mi momento favorito de los dos?', options: ['Los momentos en la gira', 'Los momentos en el paradero', 'El primer beso', 'Cuando nos abrazamos'], correct: 0 }
  ];

  window.createLoveQuiz = function () {
    const game = document.createElement('section');
    game.className = 'gift-quiz';
    game.setAttribute('aria-label', 'Preguntas sobre su pololo');
    game.innerHTML = `
      <p class="quiz-intro">Cinco preguntitas sobre su pololo. Si acierta las cinco, hay un regalito para usted. ♡</p>
      <form class="quiz-form">
        <div class="quiz-progress"><span>Con mucho amor</span><span class="quiz-count" aria-live="polite">0 de 5 respondidas</span></div>
        <progress class="quiz-meter" max="5" value="0" aria-label="Preguntas respondidas"></progress>
        <div class="quiz-questions"></div>
        <button class="quiz-submit" type="submit">Ver mi resultado ♡</button>
      </form>
      <div class="quiz-result" tabindex="-1" hidden>
        <p class="quiz-score"></p>
        <h3 class="quiz-result-title"></h3>
        <p class="quiz-message"></p>
        <figure class="quiz-prize" hidden></figure>
        <a class="quiz-download" href="fotos/vale-06.png" download="Vale-para-mi-vida.png" hidden>Guardar mi vale ♡</a>
        <a class="quiz-open-prize" href="fotos/vale-06.png" target="_blank" rel="noopener" hidden>Ver el vale en grande</a>
        <p class="quiz-save-tip" hidden>En el celular, también puede abrir el vale en grande y mantener presionada la imagen para guardarla.</p>
        <button class="quiz-retry" type="button" hidden>Volver a intentarlo</button>
      </div>`;

    const form = game.querySelector('.quiz-form');
    const list = game.querySelector('.quiz-questions');
    const result = game.querySelector('.quiz-result');
    const prize = game.querySelector('.quiz-prize');
    const download = game.querySelector('.quiz-download');
    const retry = game.querySelector('.quiz-retry');

    questions.forEach((question, index) => {
      const card = document.createElement('fieldset');
      card.className = 'quiz-question';
      const legend = document.createElement('legend');
      const number = document.createElement('span');
      number.className = 'quiz-number';
      number.textContent = String(index + 1).padStart(2, '0');
      legend.append(number, document.createTextNode(question.text));
      card.append(legend);
      question.options.forEach((option, optionIndex) => {
        const label = document.createElement('label');
        label.className = 'quiz-option';
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'love-answer-' + index;
        radio.id = 'love-answer-' + index + '-' + optionIndex;
        label.htmlFor = radio.id;
        radio.value = String(optionIndex);
        radio.required = true;
        const text = document.createElement('span');
        text.textContent = option;
        label.append(radio, text);
        card.append(label);
      });
      list.append(card);
    });

    form.addEventListener('change', () => {
      const answered = form.querySelectorAll('input:checked').length;
      game.querySelector('.quiz-count').textContent = answered + ' de 5 respondidas';
      game.querySelector('.quiz-meter').value = answered;
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const answers = new FormData(form);
      const score = questions.reduce((sum, question, index) =>
        sum + (answers.get('love-answer-' + index) === String(question.correct) ? 1 : 0), 0);
      const perfect = score === questions.length;
      game.querySelector('.quiz-score').textContent = score + '/5';
      game.querySelector('.quiz-result-title').textContent = perfect ? '¡Lo logró, mi vida!' : 'Un poquito más, mi amor';
      game.querySelector('.quiz-message').textContent = perfect
        ? 'Se ganó este vale, mi amor. Puede pedirme lo que sea. La amo mucho. ♡'
        : 'Yo sé que puede, mi vida. Esfuércese un poquito más. La amo mucho.';
      prize.replaceChildren();
      if (perfect) {
        const image = document.createElement('img');
        image.src = 'fotos/vale-06.png';
        image.alt = 'Vale para pedirme lo que sea mi vida, con nuestra foto y un lazo';
        image.width = 1536;
        image.height = 1024;
        prize.append(image);
      }
      prize.hidden = !perfect;
      download.hidden = !perfect;
      game.querySelector('.quiz-open-prize').hidden = !perfect;
      game.querySelector('.quiz-save-tip').hidden = !perfect;
      retry.hidden = perfect;
      form.hidden = true;
      game.querySelector('.quiz-intro').hidden = true;
      result.hidden = false;
      result.focus({ preventScroll: true });
      document.querySelector('dialog').scrollTop = 0;
    });

    retry.addEventListener('click', () => {
      form.reset();
      game.querySelector('.quiz-count').textContent = '0 de 5 respondidas';
      game.querySelector('.quiz-meter').value = 0;
      result.hidden = true;
      form.hidden = false;
      game.querySelector('.quiz-intro').hidden = false;
      form.querySelector('input').focus({ preventScroll: true });
      document.querySelector('dialog').scrollTop = 0;
    });
    return game;
  };
})();
