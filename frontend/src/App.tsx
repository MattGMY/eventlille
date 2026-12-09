import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { DetailsPage } from './pages/DetailsPage';
import { EVENTS, type EventItem } from './data/events';

function App() {
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  const handleSelectEvent = (event: EventItem) => {
    setSelectedEvent(event);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateHome = () => {
    setSelectedEvent(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <Navbar
        currentPage={selectedEvent ? 'details' : 'home'}
        onNavigateHome={handleNavigateHome}
      />
      {selectedEvent ? (
        <DetailsPage
          event={selectedEvent ?? EVENTS[0]}
          onBackHome={handleNavigateHome}
        />
      ) : (
        <HomePage onSelectEvent={handleSelectEvent} />
      )}
      <Footer />
    </>
  );
}

export default App;
