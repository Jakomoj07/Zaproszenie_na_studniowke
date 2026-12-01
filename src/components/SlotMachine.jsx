import React, { useState, useRef, useEffect } from 'react';

// 4 symbole gwarantują realną szansę na trafienie rzędu w kilku próbach
const SYMBOLS = ['🍒', '💎', '👑', '🎓'];

// Funkcja pomocnicza losująca jeden symbol
function getRandomSymbol() {
  const randomIndex = Math.floor(Math.random() * SYMBOLS.length);
  return SYMBOLS[randomIndex];
}

// Funkcja pomocnicza tworząca losową siatkę 3x3
function createRandomGrid() {
  const newGrid = [];

  for (let row = 0; row < 3; row++) {
    const currentRow = [];
    for (let col = 0; col < 3; col++) {
      currentRow.push(getRandomSymbol());
    }
    newGrid.push(currentRow);
  }

  return newGrid;
}

// Funkcja sprawdzająca, które poziome rzędy mają 3 takie same symbole
function findWinningRows(grid) {
  const winningIndices = [];

  for (let row = 0; row < 3; row++) {
    const first = grid[row][0];
    const second = grid[row][1];
    const third = grid[row][2];

    if (first === second && second === third) {
      winningIndices.push(row);
    }
  }

  return winningIndices;
}

function SlotMachine(props) {
  const onComplete = props.onComplete;

  // Stan przechowujący aktualną planszę 3x3
  const [grid, setGrid] = useState([
    ['👑', '💎', '🍒'],
    ['🎓', '👑', '💎'],
    ['🍒', '🎓', '👑'],
  ]);

  // Czy bębny właśnie się kręcą?
  const [isSpinning, setIsSpinning] = useState(false);

  // Tablica z numerami wygrywających rzędów (np. [0] lub [1, 2])
  const [winningRows, setWinningRows] = useState([]);

  // Czy gracz trafił już JACKPOT?
  const [hasWon, setHasWon] = useState(false);

  // Licznik prób do wyświetlania zabawnych komentarzy
  const [attempts, setAttempts] = useState(0);

  // Referencja do interwału animacji, aby móc go bezpiecznie wyczyścić
  const spinIntervalRef = useRef(null);

  // Sprzątanie interwału, gdyby użytkownik opuścił komponent w trakcie losowania
  useEffect(function () {
    return function () {
      if (spinIntervalRef.current !== null) {
        clearInterval(spinIntervalRef.current);
      }
    };
  }, []);

  // Funkcja uruchamiana po kliknięciu przycisku „Zakręć”
  function handleSpin() {
    if (isSpinning || hasWon) {
      return;
    }

    setIsSpinning(true);
    setWinningRows([]);

    let ticks = 0;
    const totalTicks = 12; // 12 szybkich zmian symboli daje ~1 sekundę animacji

    spinIntervalRef.current = setInterval(function () {
      ticks = ticks + 1;
      const temporaryGrid = createRandomGrid();
      setGrid(temporaryGrid);

      // Gdy animacja dobiegnie końca, sprawdzamy końcowy wynik
      if (ticks >= totalTicks) {
        clearInterval(spinIntervalRef.current);
        spinIntervalRef.current = null;

        const finalGrid = createRandomGrid();
        setGrid(finalGrid);
        setIsSpinning(false);
        setAttempts(function (prev) {
          return prev + 1;
        });

        const matchedRows = findWinningRows(finalGrid);
        if (matchedRows.length > 0) {
          setWinningRows(matchedRows);
          setHasWon(true);
        }
      }
    }, 85);
  }

  return (
    <section className="stage-card">
      <p className="stage-subtitle">Próba szczęścia nr 2</p>
      <h2 className="stage-title">Maszyna Scamująca</h2>
      <p className="stage-instruction">
        Czas sprawdzić szczęście przy automacie! Aby wygrać, proszę trafić{' '}
        <strong>3 takie same symbole w jednym poziomym rzędzie</strong> (górnym,
        środkowym lub dolnym).
      </p>

      {/* Ramka maszyny losującej 3x3 */}
      <div className="slot-machine-frame">
        <div className="slot-grid">
          {grid.map(function (row, rowIndex) {
            // Sprawdzamy, czy aktualny rząd jest wygrywający
            const isRowWinner = winningRows.includes(rowIndex);

            let rowClass = 'slot-row';
            if (isRowWinner) {
              rowClass = 'slot-row winning-row';
            }

            return (
              <div key={rowIndex} className={rowClass}>
                {row.map(function (symbol, colIndex) {
                  let cellClass = 'slot-cell';
                  if (isSpinning) {
                    cellClass = 'slot-cell spinning';
                  }

                  return (
                    <div key={colIndex} className={cellClass}>
                      <span className="slot-symbol">{symbol}</span>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Komunikat po nieudanej próbie */}
      {!hasWon && !isSpinning && attempts > 0 && (
        <p className="slot-hint">
          Próba nr {attempts} – niestety nie udało się wygrać! Proszę spróbować jeszcze raz.
        </p>
      )}

      {/* Przycisk losowania */}
      {!hasWon && (
        <div className="action-area">
          <button
            className="btn-gold btn-large"
            onClick={handleSpin}
            disabled={isSpinning}
          >
            {isSpinning ? 'Losowanie...' : 'Zakręć'}
          </button>
        </div>
      )}

      {/* Ekran po trafieniu wygranej */}
      {hasWon && (
        <div className="result-box result-win jackpot-box">
          <h3 className="jackpot-title">JACKPOT!</h3>
          <p>
            Niesamowite szczęście, Panie Mateuszu! Sauron oficjalnie pozwala panu na 
            awans do wielkiego finału!
          </p>
          <button className="btn-gold" onClick={onComplete}>
            Przejdź do Poziomu 3
          </button>
        </div>
      )}
    </section>
  );
}

export default SlotMachine;