import React, { useState, useEffect } from 'react';

// Dane startujących kurczaków
const CHICKENS = [
  { id: 1, name: 'Turbo Dziób', emoji: '🐓', laneColor: '#e74c3c' },
  { id: 2, name: 'Kogut Maturzysta', emoji: '🐔', laneColor: '#3498db' },
  { id: 3, name: 'Złote Pióro', emoji: '🐥', laneColor: '#f1c40f' },
];

// Początkowe pozycje kurczaków na starcie (0%)
const INITIAL_POSITIONS = {
  1: 0,
  2: 0,
  3: 0,
};

function ChickenRace(props) {
  const onComplete = props.onComplete;

  // ID kurczaka obstawionego przez Pana Mateusza (null = jeszcze nie wybrano)
  const [selectedChickenId, setSelectedChickenId] = useState(null);

  // Aktualna pozycja każdego kurczaka (od 0 do 100)
  const [positions, setPositions] = useState(INITIAL_POSITIONS);

  // Czy wyścig aktualnie trwa?
  const [isRacing, setIsRacing] = useState(false);

  // ID kurczaka, który wygrał wyścig (null = brak zwycięzcy)
  const [winnerId, setWinnerId] = useState(null);

  // useEffect nr 1: Przesuwa kurczaki w losowym tempie, gdy wyścig trwa
  useEffect(
    function () {
      if (!isRacing) {
        return;
      }

      const raceInterval = setInterval(function () {
        setPositions(function (currentPositions) {
          // Każdy kurczak dostaje losowy krok od 1.5 do 6.5
          const step1 = Math.random() * 5 + 1.5;
          const step2 = Math.random() * 5 + 1.5;
          const step3 = Math.random() * 5 + 1.5;

          return {
            1: currentPositions[1] + step1,
            2: currentPositions[2] + step2,
            3: currentPositions[3] + step3,
          };
        });
      }, 90);

      // Zatrzymujemy interwał, gdy wyścig się skończy lub komponent zniknie
      return function () {
        clearInterval(raceInterval);
      };
    },
    [isRacing]
  );

  // useEffect nr 2: Sprawdza po każdym ruchu, czy któryś kurczak dotarł do mety (100)
  useEffect(
    function () {
      if (!isRacing) {
        return;
      }

      let winningChickenId = null;
      let highestPosition = 0;

      // Przechodzimy po wszystkich kurczakach i szukamy tego, który przekroczył 100
      for (let i = 0; i < CHICKENS.length; i++) {
        const chickenId = CHICKENS[i].id;
        const currentPos = positions[chickenId];

        if (currentPos >= 100 && currentPos > highestPosition) {
          highestPosition = currentPos;
          winningChickenId = chickenId;
        }
      }

      // Jeśli ktoś przekroczył metę, kończymy wyścig i zapisujemy zwycięzcę
      if (winningChickenId !== null) {
        setIsRacing(false);
        setWinnerId(winningChickenId);
      }
    },
    [positions, isRacing]
  );

  // Obsługa wyboru (obstawienia) kurczaka przed startem
  function handleSelectChicken(chickenId) {
    if (isRacing || winnerId !== null) {
      return;
    }
    setSelectedChickenId(chickenId);
  }

  // Rozpoczęcie wyścigu
  function handleStartRace() {
    if (selectedChickenId === null || isRacing) {
      return;
    }
    setPositions(INITIAL_POSITIONS);
    setWinnerId(null);
    setIsRacing(true);
  }

  // Reset wyścigu po przegranej
  function handleResetRace() {
    setPositions(INITIAL_POSITIONS);
    setWinnerId(null);
    setIsRacing(false);
    setSelectedChickenId(null);
  }

  // Pomocnicza funkcja szukająca nazwy kurczaka po jego ID
  function getChickenNameById(id) {
    for (let i = 0; i < CHICKENS.length; i++) {
      if (CHICKENS[i].id === id) {
        return CHICKENS[i].name;
      }
    }
    return '';
  }

  // Sprawdzamy, czy gracz poprawnie wytypował zwycięzcę
  const playerWon = winnerId !== null && winnerId === selectedChickenId;
  const playerLost = winnerId !== null && winnerId !== selectedChickenId;

  return (
    <section className="stage-card">
      <p className="stage-subtitle">Próba szczęścia nr 1</p>
      <h2 className="stage-title">Wielkie Wyścigi Kurczaków</h2>
      <p className="stage-instruction">
        Proszę zaufać swojej nauczycielskiej intuicji, Panie Mateuszu! Proszę
        wytypować zwycięzcę, a następnie rozpocząć wyścig.
      </p>

      {/* Panel wyboru kurczaka */}
      <div className="bet-grid">
        {CHICKENS.map(function (chicken) {
          const isSelected = selectedChickenId === chicken.id;
          let buttonClass = 'bet-card';
          if (isSelected) {
            buttonClass = 'bet-card selected';
          }

          return (
            <button
              key={chicken.id}
              type="button"
              className={buttonClass}
              onClick={function () {
                handleSelectChicken(chicken.id);
              }}
              disabled={isRacing || winnerId !== null}
            >
              <span className="bet-emoji">{chicken.emoji}</span>
              <span className="bet-name">{chicken.name}</span>
              {isSelected && <span className="bet-tag">Twój typ</span>}
            </button>
          );
        })}
      </div>

      {/* Tor wyścigowy */}
      <div className="race-track">
        <div className="finish-line">
          <span>META</span>
        </div>

        {CHICKENS.map(function (chicken) {
          // Ograniczamy widoczną pozycję do maks. 100%, a następnie skalujemy do 84%,
          // aby ikona kurczaka nie wychodziła poza prawą krawędź toru na telefonie
          const rawPosition = positions[chicken.id];
          const clampedPosition = Math.min(rawPosition, 100);
          const visualLeftPercent = clampedPosition * 0.84;

          let laneClass = 'race-lane';
          if (selectedChickenId === chicken.id) {
            laneClass = 'race-lane highlighted-lane';
          }

          let runnerClass = 'chicken-runner';
          if (isRacing) {
            runnerClass = 'chicken-runner running';
          }

          return (
            <div key={chicken.id} className={laneClass}>
              <span className="lane-label">{chicken.name}</span>
              <div
                className={runnerClass}
                style={{ left: visualLeftPercent + '%' }}
              >
                <span className="chicken-icon">{chicken.emoji}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Przycisk startu przed wyścigiem */}
      {winnerId === null && (
        <div className="action-area">
          <button
            className="btn-gold"
            onClick={handleStartRace}
            disabled={selectedChickenId === null || isRacing}
          >
            {isRacing ? 'Wyścig trwa...' : 'Start wyścigu!'}
          </button>
        </div>
      )}

      {/* Komunikat po wygranej */}
      {playerWon && (
        <div className="result-box result-win">
          <h3>Brawo! Bezbłędny typ!</h3>
          <p>
            <strong>{getChickenNameById(winnerId)}</strong> pędził jak uczeń na
            przerwę i zdobył pierwsze miejsce!
          </p>
          <button className="btn-gold" onClick={onComplete}>
            Przejdź do Poziomu 2
          </button>
        </div>
      )}

      {/* Komunikat po przegranej */}
      {playerLost && (
        <div className="result-box result-lose">
          <h3>Tym razem się nie udało!</h3>
          <p>
            Wygrał <strong>{getChickenNameById(winnerId)}</strong>, a Pan
            postawił na <strong>{getChickenNameById(selectedChickenId)}</strong>.
            Kasyno wymaga celnego strzału!
          </p>
          <button className="btn-outline" onClick={handleResetRace}>
            Spróbuj ponownie
          </button>
        </div>
      )}
    </section>
  );
}

export default ChickenRace;