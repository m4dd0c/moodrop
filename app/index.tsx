import { Redirect } from 'expo-router';
import { useEffect } from 'react';
import { useStore } from '../src/state/store';

export default function Entry() {
  const { ready, hydrate, connected, boardIds, started } = useStore();
  useEffect(() => { hydrate(); }, [hydrate]);
  if (!ready) return null;
  if (!connected) return <Redirect href="/welcome" />;
  if (!boardIds.length) return <Redirect href="/boards" />;
  // Already set up (even if the preview image hasn't loaded yet) -> straight to Home.
  return <Redirect href={started ? '/home' : '/rhythm'} />;
}
