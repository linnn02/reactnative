import React, { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { restore, persist, translateSaved } from './src/services/storage';
import Navigation from './src/navigation';
import { Message, Button } from './src/components';
export default function App() {
  const [store, setStore] = useState<Awaited<ReturnType<typeof restore>>>();
  const [failed, setFailed] = useState(false);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const writer = React.useRef<ReturnType<typeof persist> | null>(null);
  useEffect(() => {
    let active = true;
    restore().then(s => { if (active) { writer.current = persist(s, setError); setStore(s); void translateSaved(s).catch(() => undefined); } }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; writer.current?.unsubscribe(); };
  }, [attempt]);
  return <SafeAreaProvider>{store ? <Provider store={store}>
    {error && <SafeAreaView edges={['top']}><Button title="Ошибка записи · Повторить" onPress={() => writer.current?.retry()} /></SafeAreaView>}
    <Navigation />
  </Provider> : <Message busy={!failed} text="Не удалось прочитать данные" retry={() => { setFailed(false); setAttempt(a => a + 1); }} />}</SafeAreaProvider>;
}
