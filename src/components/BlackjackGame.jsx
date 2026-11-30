import React, { useState, useEffect } from 'react';

// Kolory i figury standardowej talii 52 kart
const SUITS = ['♠', '♥', '♦', '♣'];
const VALUES = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

// Tworzy i tasuje pełną talię 52 kart
function createShuffledDeck() {
  const deck = [];

  for (let s = 0; s < SUITS.length; s++) {
    for (let v = 0; v < VALUES.length; v++) {
      deck.push({
        suit: SUITS[s],
        value: VALUES[v],
        id: VALUES[v] + SUITS[s],
      });
    }
  }

  // Klasyczne tasowanie (algorytm Fisher-Yates)
  for (let i = deck.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(Math.random() * (i + 1));
    const temp = deck[i];
    deck[i] = deck[randomIndex];
    deck[randomIndex] = temp;
  }

  return deck;
}

// Oblicza sumę punktów z kart (figury = 10, As = 11 lub 1)
function calculateScore(cards) {
  let score = 0;
  let acesCount = 0;

  for (let i = 0; i < cards.length; i++) {
    const cardValue = cards[i].value;

    if (cardValue === 'J' || cardValue === 'Q' || cardValue === 'K') {
      score = score + 10;
    } else if (cardValue === 'A') {
      score = score + 11;
      acesCount = acesCount + 1;
    } else {
      score = score + Number(cardValue);
    }
  }

  // Jeśli przekroczyliśmy 21 i mamy Asy, zamieniamy wartość Asa z 11 na 1
  while (score > 21 && acesCount > 0) {
    score = score - 10;
    acesCount = acesCount - 1;
  }

  return score;
}

// Pomocniczy komponent wyświetlający pojedynczą kartę do gry
function PlayingCard(props) {
  const card = props.card;
  const hidden = props.hidden;

  if (hidden) {
    return (
      <div className="playing-card card-back" aria-label="Zakryta karta">
        <div className="card-back-pattern">★</div>
      </div>
    );
  }

  const isRed = card.suit === '♥' || card.suit === '♦';
  let colorClass = 'card-black';
  if (isRed) {
    colorClass = 'card-red';
  }

  return (
    <div className={'playing-card ' + colorClass}>
      <span className="card-corner-top">
        {card.value}
        {card.suit}
      </span>
      <span className="card-center-suit">{card.suit}</span>
      <span className="card-corner-bottom">
        {card.value}
        {card.suit}
      </span>
    </div>
  );
}

function BlackjackGame(props) {
  const onComplete = props.onComplete;

  // Stany gry
  const [deck, setDeck] = useState([]);
  const [playerCards, setPlayerCards] = useState([]);
  const [dealerCards, setDealerCards] = useState([]);
  const [isDealerCardHidden, setIsDealerCardHidden] = useState(true);

  // Status gry: 'playing', 'won', 'lost', 'draw'
  const [gameStatus, setGameStatus] = useState('playing');
  const [statusMessage, setStatusMessage] = useState('');

  // Rozpoczyna nową partię i rozdaje po 2 karty
  function startNewGame() {
    const freshDeck = createShuffledDeck();

    const initialPlayerCards = [freshDeck.pop(), freshDeck.pop()];
    const initialDealerCards = [freshDeck.pop(), freshDeck.pop()];

    setDeck(freshDeck);
    setPlayerCards(initialPlayerCards);
    setDealerCards(initialDealerCards);

    const playerScore = calculateScore(initialPlayerCards);
    const dealerScore = calculateScore(initialDealerCards);

    // Sprawdzamy, czy gracz nie trafił od razu 21 punktów (naturalny Blackjack)
    if (playerScore === 21) {
      setIsDealerCardHidden(false);
      if (dealerScore === 21) {
        setGameStatus('draw');
        setStatusMessage(
          'Niesamowite! Oboje macie po 21 punktów (Remis). Do awansu potrzebna jest jednak czysta wygrana!'
        );
      } else {
        setGameStatus('won');
        setStatusMessage(
          'BLACKJACK! 21 punktów w pierwszym rozdaniu! Mistrzowska zagrywka, Panie Mateuszu!'
        );
      }
      return;
    }

    setIsDealerCardHidden(true);
    setGameStatus('playing');
    setStatusMessage('Proszę zdecydować: Dobierz kolejną kartę lub Pas.');
  }

  // Uruchamiamy pierwszą partię automatycznie po wejściu na Poziom 3
  useEffect(function () {
    startNewGame();
  }, []);

  // Rozgrywa turę krupiera (dobiera karty, dopóki ma mniej niż 17 punktów) i ustala wynik
  function finishDealerTurn(currentDeck, currentPlayerCards, currentDealerCards) {
    const updatedDeck = [...currentDeck];
    const updatedDealerCards = [...currentDealerCards];

    setIsDealerCardHidden(false);

    while (calculateScore(updatedDealerCards) < 17 && updatedDeck.length > 0) {
      const drawnCard = updatedDeck.pop();
      updatedDealerCards.push(drawnCard);
    }

    setDeck(updatedDeck);
    setDealerCards(updatedDealerCards);

    const finalPlayerScore = calculateScore(currentPlayerCards);
    const finalDealerScore = calculateScore(updatedDealerCards);

    if (finalDealerScore > 21) {
      setGameStatus('won');
      setStatusMessage(
        'Krupier przekroczył 21 punktów (fura)! Wygrywa Pan tę partię!'
      );
    } else if (finalPlayerScore > finalDealerScore) {
      setGameStatus('won');
      setStatusMessage(
        'Zwycięstwo! Pokonał Pan krupiera wynikiem ' +
          finalPlayerScore +
          ' do ' +
          finalDealerScore +
          '!'
      );
    } else if (finalPlayerScore < finalDealerScore) {
      setGameStatus('lost');
      setStatusMessage(
        'Tym razem krupier był górą (' +
          finalDealerScore +
          ' do ' +
          finalPlayerScore +
          '). Proszę spróbować jeszcze raz!'
      );
    } else {
      setGameStatus('draw');
      setStatusMessage(
        'Remis (' +
          finalPlayerScore +
          ' do ' +
          finalDealerScore +
          ')! Aby odebrać zaproszenie, trzeba pokonać krupiera.'
      );
    }
  }

  // Przycisk „Dobierz” (Hit)
  function handleHit() {
    if (gameStatus !== 'playing') {
      return;
    }

    const updatedDeck = [...deck];
    const newCard = updatedDeck.pop();
    const updatedPlayerCards = [...playerCards, newCard];

    setDeck(updatedDeck);
    setPlayerCards(updatedPlayerCards);

    const newPlayerScore = calculateScore(updatedPlayerCards);

    if (newPlayerScore > 21) {
      setIsDealerCardHidden(false);
      setGameStatus('lost');
      setStatusMessage(
        'Fura! Przekroczył Pan 21 punktów (' +
          newPlayerScore +
          '). Krupier zgarnia tę rundę.'
      );
    } else if (newPlayerScore === 21) {
      // Jeśli gracz ma równe 21, od razu przechodzimy do tury krupiera
      finishDealerTurn(updatedDeck, updatedPlayerCards, dealerCards);
    }
  }

  // Przycisk „Pas” (Stand)
  function handleStand() {
    if (gameStatus !== 'playing') {
      return;
    }
    finishDealerTurn(deck, playerCards, dealerCards);
  }

  // Obliczamy wyświetlane punkty
  const playerScore = calculateScore(playerCards);

  let dealerScoreDisplay = '0';
  if (dealerCards.length > 0) {
    if (isDealerCardHidden) {
      // Gdy druga karta krupiera jest zakryta, pokazujemy tylko wartość widocznej karty
      const visibleCardScore = calculateScore([dealerCards[0]]);
      dealerScoreDisplay = visibleCardScore + ' + ?';
    } else {
      dealerScoreDisplay = String(calculateScore(dealerCards));
    }
  }

  return (
    <section className="stage-card blackjack-card">
      <p className="stage-subtitle">Ostatnia próba szczęścia (Poziom 3)</p>
      <h2 className="stage-title">Klasyczny Blackjack</h2>
      <p className="stage-instruction">
        Został tylko jeden krok! Proszę zbliżyć się do <strong>21 punktów</strong>{' '}
        bardziej niż krupier (bez przekraczania 21). Krupier dobiera karty, dopóki
        ma mniej niż 17 punktów.
      </p>

      {/* Zielony stół kasynowy */}
      <div className="blackjack-table">
        {/* Sekcja Krupiera */}
        <div className="hand-section">
          <div className="hand-header">
            <span className="hand-owner">Krupier</span>
            <span className="score-pill">Punkty: {dealerScoreDisplay}</span>
          </div>

          <div className="cards-row">
            {dealerCards.map(function (card, index) {
              const shouldHide = isDealerCardHidden && index === 1;
              return (
                <PlayingCard key={card.id} card={card} hidden={shouldHide} />
              );
            })}
          </div>
        </div>

        <hr className="table-divider" />

        {/* Sekcja Gracza (Pana Mateusza) */}
        <div className="hand-section">
          <div className="hand-header">
            <span className="hand-owner">Pan Mateusz</span>
            <span className="score-pill player-pill">Punkty: {playerScore}</span>
          </div>

          <div className="cards-row">
            {playerCards.map(function (card) {
              return <PlayingCard key={card.id} card={card} hidden={false} />;
            })}
          </div>
        </div>
      </div>

      {/* Informacja o przebiegu rundy */}
      {gameStatus === 'playing' && (
        <p className="blackjack-status-text">{statusMessage}</p>
      )}

      {/* Przyciski akcji w trakcie gry */}
      {gameStatus === 'playing' && (
        <div className="action-area button-group">
          <button className="btn-gold" onClick={handleHit}>
            Dobierz (Hit)
          </button>
          <button className="btn-outline" onClick={handleStand}>
            Pas (Stand)
          </button>
        </div>
      )}

      {/* Wynik: Wygrana */}
      {gameStatus === 'won' && (
        <div className="result-box result-win">
          <h3>Zwycięstwo nad krupierem!</h3>
          <p>{statusMessage}</p>
          <button className="btn-gold btn-large" onClick={onComplete}>
            Odbierz zaproszenie!
          </button>
        </div>
      )}

      {/* Wynik: Przegrana lub Remis */}
      {(gameStatus === 'lost' || gameStatus === 'draw') && (
        <div className="result-box result-lose">
          <h3>{gameStatus === 'draw' ? 'Remis!' : 'Krupier wygrywa!'}</h3>
          <p>{statusMessage}</p>
          <button className="btn-outline" onClick={startNewGame}>
            Zagraj jeszcze raz
          </button>
        </div>
      )}
    </section>
  );
}

export default BlackjackGame;