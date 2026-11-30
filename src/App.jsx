import React, { useState } from 'react';
import ProgressBar from './components/ProgressBar';
import IntroScreen from './components/IntroScreen';
import ChickenRace from './components/ChickenRace';
import SlotMachine from './components/SlotMachine';
import BlackjackGame from './components/BlackjackGame';
import InvitationCard from './components/InvitationCard';

function App() {
  // Stan przechowujący aktualny etap aplikacji:
  // 0 = Ekran powitalny (Intro)
  // 1 = Poziom 1: Wyścigi kurczaków
  // 2 = Poziom 2: Maszyna losująca (Jednoręki bandyta)
  // 3 = Poziom 3: Blackjack
  // 4 = Finał: Zaproszenie na studniówkę
  const [currentStage, setCurrentStage] = useState(0);

  // Funkcja przechodząca do kolejnego etapu i przewijająca stronę do góry
  function goToNextStage() {
    setCurrentStage(function (previousStage) {
      return previousStage + 1;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Pomocnicza funkcja wybierająca komponent do wyświetlenia na podstawie etapu
  function renderCurrentStage() {
    if (currentStage === 0) {
      return <IntroScreen onStart={goToNextStage} />;
    }

    if (currentStage === 1) {
      return <ChickenRace onComplete={goToNextStage} />;
    }

    if (currentStage === 2) {
      return <SlotMachine onComplete={goToNextStage} />;
    }

    if (currentStage === 3) {
      return <BlackjackGame onComplete={goToNextStage} />;
    }

    return <InvitationCard />;
  }

  // W finale (etap 4) zmieniamy styl tła z ciemnego kasyna na jasną, elegancką kartę
  let containerClass = 'app-container casino-theme';
  if (currentStage === 4) {
    containerClass = 'app-container invitation-theme';
  }

  return (
    <div className={containerClass}>
      {/* Pasek postępu pokazujemy podczas poziomów 1, 2 i 3 */}
      {currentStage >= 1 && currentStage <= 3 && (
        <ProgressBar currentLevel={currentStage} totalLevels={3} />
      )}

      <main className="main-content">{renderCurrentStage()}</main>
    </div>
  );
}

export default App;