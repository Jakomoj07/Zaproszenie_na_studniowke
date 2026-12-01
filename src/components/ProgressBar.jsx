import React from 'react';

function ProgressBar(props) {
  const currentLevel = props.currentLevel;
  const totalLevels = props.totalLevels;

  // Obliczamy szerokość paska w procentach (np. 33.3%, 66.6%, 100%)
  const progressPercentage = (currentLevel / totalLevels) * 100;

  // Wybieramy nazwę aktualnego etapu do wyświetlenia obok numeru poziomu
  let levelTitle = '';
  if (currentLevel === 1) {
    levelTitle = 'Wyścigi Kurczaków';
  } else if (currentLevel === 2) {
    levelTitle = 'Maszyna Scamująca';
  } else if (currentLevel === 3) {
    levelTitle = 'Klasyczny Blackjack';
  }

  return (
    <header className="progress-wrapper">
      <div className="progress-header">
        <span className="progress-label">
          Poziom {currentLevel}/{totalLevels}
        </span>
        <span className="progress-title">{levelTitle}</span>
      </div>

      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: progressPercentage + '%' }}
        ></div>
      </div>
    </header>
  );
}

export default ProgressBar;