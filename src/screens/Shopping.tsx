import React from 'react';
import { Text, View, FlatList, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { remaining, useAppSelector, useAppDispatch, toggle, remove, removeBought } from '../store';
import { Button, Message, s, green } from '../components';
export default function Shopping() {
  const rows = useAppSelector(x => x.shopping);
  const left = useAppSelector(remaining);
  const dispatch = useAppDispatch();
  return <SafeAreaView style={s.page} edges={['top', 'left', 'right']}>
    <FlatList data={rows} contentContainerStyle={s.wrap} keyExtractor={x => x.key}
      ListHeaderComponent={<View style={{ gap: 14 }}>
        <Text style={s.h}>Список покупок</Text>
        <View style={[s.box, { backgroundColor: green }]}>
          <Text style={[s.sub, { color: 'white' }]}>Куплено {rows.length - left} из {rows.length}</Text>
          <View style={{ backgroundColor: '#467762', height: 8, borderRadius: 6 }}>
            <View style={{ width: rows.length ? ((rows.length - left) / rows.length * 100) + '%' as `${number}%` : '0%', height: 8, borderRadius: 6, backgroundColor: '#FFD590' }} />
          </View>
          {left < rows.length && <Button light title="Убрать купленное" onPress={() => dispatch(removeBought())} />}
        </View></View>}
      ListEmptyComponent={<Message text="Добавьте ингредиенты из карточки блюда. Здесь можно отмечать покупки." />}
      renderItem={({ item }) => <View style={[s.box, s.row]}>
        <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: item.bought }} style={[s.row, { flex: 1 }]} onPress={() => dispatch(toggle(item.key))}>
          <Text style={{ fontSize: 25, color: green }}>{item.bought ? '☑' : '☐'}</Text>
          <View style={{ flex: 1 }}><Text style={[s.sub, { textDecorationLine: item.bought ? 'line-through' : 'none' }]}>{item.name} {item.measure}</Text><Text style={s.body}>{item.source}</Text></View>
        </Pressable>
        <Pressable accessibilityLabel={'Удалить ' + item.name} hitSlop={10} onPress={() => dispatch(remove(item.key))}><Text style={{ fontSize: 26, color: green, padding: 6 }}>×</Text></Pressable>
      </View>} />
  </SafeAreaView>;
}
