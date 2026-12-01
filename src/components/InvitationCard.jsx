import React, { useState, useRef, useEffect } from 'react';

// TUTAJ WKLEJ SWÓJ LINK Z FORMSPREE:
const FORMSPREE_URL = 'https://formspree.io/f/mvkaeolp';

// Lista kolorów dla konfetti wyświetlanego po kliknięciu „TAK”
const CONFETTI_COLORS = [
  '#d4af37',
  '#162447',
  '#f39c12',
  '#e74c3c',
  '#2ecc71',
  '#9b59b6',
];

// Tworzy tablicę 50 elementów konfetti o różnych pozycjach i opóźnieniach
function generateConfettiPieces() {
  const pieces = [];
  for (let i = 0; i < 50; i++) {
    const colorIndex = i % CONFETTI_COLORS.length;
    pieces.push({
      id: i,
      left: Math.floor(Math.random() * 100),
      delay: (Math.random() * 2.5).toFixed(2),
      duration: (Math.random() * 2 + 2.5).toFixed(2),
      color: CONFETTI_COLORS[colorIndex],
      size: Math.floor(Math.random() * 8) + 7,
    });
  }
  return pieces;
}

function InvitationCard() {
  // Czy Pan Mateusz kliknął już „TAK”?
  const [isAccepted, setIsAccepted] = useState(false);

  // Czy trwa właśnie wysyłanie potwierdzenia na e-mail?
  const [isSending, setIsSending] = useState(false);

  // Czy przycisk „NIE” już uciekł ze swojego początkowego miejsca?
  const [hasNoEscaped, setHasNoEscaped] = useState(false);

  // Aktualne współrzędne przycisku „NIE” na ekranie (w pikselach)
  const [noButtonPos, setNoButtonPos] = useState({ top: 0, left: 0 });

  // Licznik prób kliknięcia „NIE” – pozwala dodać zabawny komentarz
  const [escapeCount, setEscapeCount] = useState(0);

  // Referencja do przycisku „NIE”, aby dokładnie zmierzyć jego szerokość i wysokość
  const noButtonRef = useRef(null);

  // Elementy konfetti generowane raz dla komponentu
  const [confettiPieces] = useState(generateConfettiPieces);

  // Jeśli użytkownik zmieni rozmiar okna przeglądarki, upewniamy się,
  // że przycisk „NIE” nie ucieknie poza ekran
  useEffect(
    function () {
      function handleWindowResize() {
        if (hasNoEscaped) {
          setHasNoEscaped(false);
        }
      }

      window.addEventListener('resize', handleWindowResize);
      return function () {
        window.removeEventListener('resize', handleWindowResize);
      };
    },
    [hasNoEscaped]
  );

  // Funkcja przenosząca przycisk „NIE” w losowe, ZAWSZE widoczne miejsce na ekranie
  function moveNoButton(event) {
    // Blokujemy domyślne zachowanie (szczególnie ważne dla dotyku na telefonach)
    if (event && typeof event.preventDefault === 'function') {
      event.preventDefault();
    }

    // Pobieramy aktualny rozmiar okna przeglądarki
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Pobieramy rozmiar samego przycisku (z bezpiecznymi wartościami domyślnymi)
    let buttonWidth = 120;
    let buttonHeight = 50;

    if (noButtonRef.current !== null) {
      buttonWidth = noButtonRef.current.offsetWidth;
      buttonHeight = noButtonRef.current.offsetHeight;
    }

    // Bezpieczny margines od krawędzi ekranu, żeby przycisk był w 100% widoczny
    const safePadding = 20;

    const maxLeft = Math.max(
      safePadding,
      viewportWidth - buttonWidth - safePadding
    );
    const maxTop = Math.max(
      safePadding,
      viewportHeight - buttonHeight - safePadding
    );

    const randomLeft = Math.floor(
      Math.random() * (maxLeft - safePadding) + safePadding
    );
    const randomTop = Math.floor(
      Math.random() * (maxTop - safePadding) + safePadding
    );

    setNoButtonPos({ top: randomTop, left: randomLeft });
    setHasNoEscaped(true);
    setEscapeCount(function (prev) {
      return prev + 1;
    });
  }

  // Obsługa kliknięcia przycisku „TAK” i wysłanie formularza na e-mail
  async function handleAccept() {
    if (isSending) {
      return;
    }

    setIsSending(true);

    try {
      await fetch(FORMSPREE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          gosc: 'SZ.P. Mateusz Wygaś',
          decyzja: 'TAK – Potwierdzam obecność na Balu Studniówkowym!',
          probyKliknieciaNie: escapeCount,
          dataPotwierdzenia: new Date().toLocaleString('pl-PL'),
        }),
      });
    } catch (error) {
      // Jeśli wystąpi błąd połączenia, zapisujemy go w konsoli,
      // ale i tak wyświetlamy ekran z podziękowaniem
      console.error('Błąd podczas wysyłania potwierdzenia:', error);
    }

    setIsSending(false);
    setIsAccepted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Jeśli zaproszenie zostało zaakceptowane – pokazujemy ekran podziękowania + konfetti
  if (isAccepted) {
    return (
      <section className="invitation-paper thank-you-paper">
        {/* Animacja spadającego konfetti */}
        <div className="confetti-layer" aria-hidden="true">
          {confettiPieces.map(function (piece) {
            return (
              <span
                key={piece.id}
                className="confetti-piece"
                style={{
                  left: piece.left + '%',
                  backgroundColor: piece.color,
                  width: piece.size + 'px',
                  height: piece.size * 1.4 + 'px',
                  animationDelay: piece.delay + 's',
                  animationDuration: piece.duration + 's',
                }}
              ></span>
            );
          })}
        </div>

        <div className="invitation-inner-border">
          <div className="celebration-icon">🥂</div>
          <h1 className="invitation-script-title">Dziękujemy!</h1>
          <h2 className="thank-you-subtitle">
            Cudowna wiadomość, Panie Mateuszu!
          </h2>
          <p className="thank-you-text">
            Niezmiernie się cieszymy, że będzie Pan świętować ten wyjątkowy
            wieczór razem z nami. Rezerwujemy miejsce na parkiecie!
          </p>

          <div className="reminder-box">
            <p>
              <strong>Data:</strong> 30 stycznia 2027 roku, godz. 18:00
            </p>
            <p>
              <strong>Miejsce:</strong> Dworek Góralski w Łodygowicach
            </p>
            <p>
              <strong>Klasy:</strong> 5cT, 5eT oraz 5fT
            </p>
          </div>

          <p className="thank-you-footer">
            Do zobaczenia na Balu Studniówkowym!
          </p>
        </div>
      </section>
    );
  }

  // Przygotowanie dynamicznego stylu dla przycisku „NIE” po jego ucieczce
  let noButtonStyle = {};
  if (hasNoEscaped) {
    noButtonStyle = {
      position: 'fixed',
      top: noButtonPos.top + 'px',
      left: noButtonPos.left + 'px',
      zIndex: 9999,
      margin: 0,
    };
  }

  // Zabawny komunikat pojawiający się, gdy ktoś próbuje kliknąć „NIE”
  let teaseMessage = '';
  if (escapeCount === 1) {
    teaseMessage =
      'Zawiedliśmy się na Panu, żeby tak nie przyjść na taką imprezę...';
  } else if (escapeCount === 2) {
    teaseMessage = 'Ups, wygląda na to że nie ma Pan za bardzo wyboru...';
  } else if (escapeCount >= 3) {
    teaseMessage =
      'Panie Mateuszu, ten przycisk oficjalnie poszedł na wagary. Zostaje tylko „TAK”!';
  }

  return (
    <section className="invitation-paper">
      <div className="invitation-inner-border">
        <div className="invitation-ornament">✦ ✦ ✦</div>

        {/* Dokładna treść zaproszenia zgodnie z wymaganiami */}
        <h1 className="invitation-script-title">Zaproszenie</h1>

        <p className="invitation-lead">Mamy zaszczyt zaprosić</p>
        <p className="invitation-honorific">SZ.P.</p>
        <h2 className="invitation-guest-name">Mateusza Wygasia</h2>

        <div className="invitation-divider"></div>

        <p className="invitation-body">
          na Bal Studniówkowy klas <strong>5fT, 5eT oraz 5cT</strong>.
        </p>

        <p className="invitation-date">
          30 stycznia 2027 roku o godzinie 18:00
        </p>

        <p className="invitation-in">w</p>

        <p className="invitation-venue">Dworku Góralskim w Łodygowicach.</p>

        <div className="invitation-divider"></div>

        <p className="invitation-rsvp-deadline">
          Prosimy o potwierdzenie przybycia do 7 grudnia 2026 roku.
        </p>

        <p className="invitation-closing">Serdecznie zapraszamy!</p>

        {/* Sekcja potwierdzenia obecności */}
        <div className="rsvp-section">
          <p className="rsvp-question">
            Czy potwierdza Pan swoją obecność na naszym Balu?
          </p>

          <div className="rsvp-buttons">
            <button
              type="button"
              className="btn-rsvp-yes"
              onClick={handleAccept}
              disabled={isSending}
            >
              {isSending ? 'Wysyłanie...' : 'TAK'}
            </button>

            <button
              ref={noButtonRef}
              type="button"
              className="btn-rsvp-no"
              style={noButtonStyle}
              onMouseEnter={moveNoButton}
              onTouchStart={moveNoButton}
              onClick={moveNoButton}
            >
              NIE
            </button>
          </div>

          {teaseMessage !== '' && (
            <p className="tease-message">{teaseMessage}</p>
          )}
        </div>
      </div>
    </section>
  );
}

export default InvitationCard;