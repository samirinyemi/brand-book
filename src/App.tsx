import { useEffect, useState } from 'react';
import { loadClient, storeClient, type Client } from './lib/client';
import { BrandBookScreen } from './screens/BrandBook';
import { NewClientScreen } from './screens/NewClient';

type Screen = 'new-client' | 'brand-book';

export function App() {
  const [client, setClient] = useState<Client | null>(() => loadClient());
  const [screen, setScreen] = useState<Screen>(client ? 'brand-book' : 'new-client');

  useEffect(() => storeClient(client), [client]);

  if (screen === 'new-client' || !client) {
    return (
      <NewClientScreen
        current={client}
        onBack={client ? () => setScreen('brand-book') : undefined}
        onCreate={(c) => {
          setClient(c);
          setScreen('brand-book');
        }}
      />
    );
  }
  return <BrandBookScreen client={client} onChange={setClient} onNewClient={() => setScreen('new-client')} />;
}
