import { Redirect } from 'expo-router';
import { useStore } from '../src/state/store';

export default function Entry() {
  const { connected, boardIds, current } = useStore();
  if (!connected) return <Redirect href="/welcome" />;
  if (!boardIds.length) return <Redirect href="/boards" />;
  return <Redirect href={current ? '/home' : '/rhythm'} />;
}
