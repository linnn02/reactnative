import React, { useState, useEffect } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, ScrollView, View, Text, TextInput } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Stack, Meal } from '../types';
import { lookup } from '../services/api';
import { choose, keep, photoUri } from '../services/photo';
import { add, review, favorite, useAppSelector, useAppDispatch } from '../store';
import { s, Message, Button } from '../components';

function Note({ id }: { id: string; }) {
  const saved = useAppSelector(x => x.library.reviews[id]);
  const dispatch = useAppDispatch();
  const [text, setText] = useState(saved?.text ?? '');
  const [draft, setDraft] = useState<string>();
  const [busy, setBusy] = useState(false);
  const uri = draft ?? (saved?.photo ? photoUri(saved.photo) : '');
  async function pick(camera: boolean) {
    setBusy(true);
    try { const image = await choose(camera); if (image) setDraft(image); }
    catch (e) { Alert.alert('Фото недоступно', 'Проверьте доступ к камере и фотографиям в настройках телефона.'); }
    finally { setBusy(false); }
  }
  function save() {
    try {
      const photo = draft === undefined ? saved?.photo ?? '' : draft ? keep(draft) : '';
      dispatch(review({ id, value: { text: text.trim(), photo } }));
      setDraft(undefined);
      Alert.alert('Отзыв добавлен', 'Он виден только на этом устройстве.');
    } catch { Alert.alert('Не удалось скопировать фото'); }
  }
  return <View style={s.box}><Text style={s.sub}>Мой отзыв</Text>
    <TextInput multiline style={[s.input, { minHeight: 90 }]} placeholder="Как получилось блюдо?" placeholderTextColor="#68786D" value={text} onChangeText={setText} />
    {!!uri && <><Image source={{ uri }} style={s.image} /><Button light title="Убрать фото" onPress={() => setDraft('')} /></>}
    {busy ? <Message busy text="" /> : <><View style={s.row}><Button light title="Камера" onPress={() => pick(true)} /><Button light title="Галерея" onPress={() => pick(false)} /></View>
      <Button title="Сохранить отзыв" onPress={save} /></>}
  </View>;
}
export default function Details({ route }: NativeStackScreenProps<Stack, 'Details'>) {
  const { id } = route.params;
  const dispatch = useAppDispatch();
  const cached = useAppSelector(x => x.library.favorites.find(m => m.id === id));
  const [meal, setMeal] = useState<Meal | undefined>(cached);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => { if (cached) setMeal(cached); }, [cached]);
  const complete = useAppSelector(x => !!meal?.ingredients.length && meal.ingredients.every((_, i) => x.shopping.some(r => r.key === id + ':' + i)));
  useEffect(() => {
    if (meal) return;
    let alive = true;
    lookup(id).then(m => { if (alive) setMeal(m); }).catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; };
  }, [id, attempt, meal]);
  if (!meal) return <Message busy={!failed} text="Не удалось получить рецепт" retry={() => { setFailed(false); setAttempt(x => x + 1); }} />;
  return <KeyboardAvoidingView style={s.page} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={100}>
    <ScrollView contentContainerStyle={[s.wrap, { paddingBottom: 58 }]} keyboardShouldPersistTaps="handled">
      <Image style={s.image} source={{ uri: meal.image }} />
      <Text style={s.tag}>{meal.category.toUpperCase()}</Text>
      <Text style={s.h}>{meal.name}</Text>
      <Button light title={cached ? '♥  Убрать из избранного' : '♡  В избранное'} onPress={() => dispatch(favorite(meal))} />
      <View style={s.box}><Text style={s.sub}>Ингредиенты · {meal.ingredients.length}</Text>
        {meal.ingredients.map((x, i) => <View style={s.row} key={i}><Text style={[s.body, { flex: 1 }]}>{x.name}</Text><Text style={[s.body, { maxWidth: '50%', fontWeight: '700' }]}>{x.measure}</Text></View>)}
        <Button title={complete ? '✓  В списке покупок' : '+  Добавить все в покупки'} onPress={() => dispatch(add(meal))} />
      </View>
      <Text style={s.sub}>Как приготовить</Text>
      <Text selectable style={s.body}>{meal.instructions}</Text>
      {/[a-z]{3}/i.test(meal.instructions) &&
        <Button light title="Повторить перевод рецепта" onPress={() => { setFailed(false); setMeal(undefined); setAttempt(n=>n+1); }} />}
      <Note id={id} />
    </ScrollView></KeyboardAvoidingView>;
}
