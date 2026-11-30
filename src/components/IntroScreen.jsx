import React, { useState, useEffect } from 'react';

function IntroScreen(props) {
  const onStart = props.onStart;

  // Stan kontrolujący, czy koperta ma się otworzyć
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);

  // Stan kontrolujący pojawienie się treści pod kopertą
  const [showContent, setShowContent] = useState(false);

  // useEffect uruchamia animację wejściową zaraz po załadowaniu ekranu
  useEffect(function () {
    const openTimer = setTimeout(function () {
      setIsEnvelopeOpen(true);
    }, 500);

    const contentTimer = setTimeout(function () {
      setShowContent(true);
    }, 1100);

    // Czyszczenie timerów na wypadek szybkiego opuszczenia komponentu
    return function () {
      clearTimeout(openTimer);
      clearTimeout(contentTimer);
    };
  }, []);

  // Lista dekoracyjnych złotych cząsteczek unoszących się w tle
  const particles = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  let envelopeClass = 'envelope';
  if (isEnvelopeOpen) {
    envelopeClass = 'envelope open';
  }

  let contentClass = 'intro-content';
  if (showContent) {
    contentClass = 'intro-content visible';
  }

  return (
    <section className="stage-card intro-card">
      {/* Unoszące się złote drobinki */}
      <div className="gold-particles" aria-hidden="true">
        {particles.map(function (number) {
          return (
            <span
              key={number}
              className={'particle particle-' + number}
            ></span>
          );
        })}
      </div>

      {/* Animowana koperta */}
      <div className="envelope-container">
        <div className={envelopeClass}>
          <div className="envelope-flap"></div>
          <div className="envelope-letter">
            <span className="letter-seal">VIP</span>
          </div>
          <div className="envelope-body"></div>
        </div>
      </div>

      {/* Płynnie wyłaniająca się wiadomość */}
      <div className={contentClass}>
        <p className="casino-badge">Kasyno Studniówkowe 2027</p>
        <h1 className="intro-heading">
          Specjalna wiadomość dla Pana Mateusza Wygasia
        </h1>

        <p className="intro-description">
          Panie Mateuszu, przygotowaliśmy dla Pana coś wyjątkowego! Jednak jak to
          w życiu (i na sprawdzianach) bywa – na najważniejsze wiadomości trzeba
          sobie zapracować. Aby odblokować treść zaproszenia, musi Pan przejść{' '}
          <strong>3 próby szczęścia</strong>.
        </p>

        <button className="btn-gold btn-large" onClick={onStart}>
          Rozpocznij grę
        </button>
      </div>
    </section>
  );
}

export default IntroScreen;