import { router } from 'expo-router';
import { useEffect } from 'react';
import { useStore } from '../src/state/store';
import { Body, H1, Screen } from '../src/ui/components';

/**
 * Landing route for the moodrop://oauth redirect. expo-router sees the deep link and needs a
 * screen for it; the actual code exchange is finished by the pending signIn() in the store.
 */
export default function OAuthLanding() {
  const { connected, error } = useStore();

  useEffect(() => {
    if (connected) router.replace('/boards');
  }, [connected]);

  // Safety net: if the exchange never completes, don't leave the user stuck here.
  useEffect(() => {
    const id = setTimeout(() => router.replace('/welcome'), 20_000);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (error) router.replace('/welcome');
  }, [error]);

  return (
    <Screen scroll={false}>
      <H1>Connecting…</H1>
      <Body>Finishing sign-in with Pinterest.</Body>
    </Screen>
  );
}
