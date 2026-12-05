import { Redirect } from 'expo-router';
import { useEffect } from 'react';
import { useStore } from '../src/state/store';

export default function Entry() {
  const { ready, hydrate, connected, boardIds, current } = useStore();
  useEffect(() => { hydrate(); }, [hydrate]);
  if (!ready) return null;
  if (!connected) return <Redirect href="/welcome" />;
  if (!boardIds.length) return <Redirect href="/boards" />;
  return <Redirect href={current ? '/home' : '/rhythm'} />;
}
