import { Ionicons } from '@expo/vector-icons';
import React, { useState, useEffect } from 'react';
import { FlatList, Image, View, Text, Pressable, RefreshControl, TextInput, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { Card, Stack } from '../types';
import { categories } from '../services/russian';
import { changeInput, clean, initial, switchTo, loadIndex, makeIndex, filterRows, type Report } from '../services/searchIndex';
import { Button, Fade, Message, s, green } from '../components';
import { useAppSelector } from '../store';

type GridProps = { data: Card[]; header: React.ReactElement; empty: React.ReactElement; refresh?: () => void; busy?: boolean; };
function Grid({ data, header, empty, refresh, busy }: GridProps) {
  const nav = useNavigation<NativeStackNavigationProp<Stack>>();
  const columns = useWindowDimensions().width >= 650 ? 2 : 1;
  return <SafeAreaView style={s.page} edges={['top', 'left', 'right']}>
    <FlatList key={columns} numColumns={columns} contentContainerStyle={s.wrap} data={data}
      keyboardShouldPersistTaps="handled" ListHeaderComponent={header} ListEmptyComponent={empty}
      keyExtractor={item => item.id} refreshControl={refresh ? <RefreshControl tintColor={green} refreshing={!!busy && data.length > 0} onRefresh={refresh} /> : undefined}
      renderItem={({ item, index }) => <View style={{ width: columns === 2 ? '50%' : '100%', paddingHorizontal: columns === 2 ? 5 : 0 }}>
        <Fade><Pressable accessibilityRole="button" onPress={() => nav.navigate('Details', { id: item.id, title: item.name })}
          style={({ pressed }) => [s.box, { padding: 9, opacity: pressed ? 0.75 : 1 }]}>
          <Image source={{ uri: item.image }} style={s.image} />
          <View style={[s.row, { padding: 7 }]}><Text style={[s.sub, { flex: 1 }]}>{item.name}</Text><Text style={s.tag}>↗</Text></View>
        </Pressable></Fade></View>} />
  </SafeAreaView>;
}
const modes = { search:'Поиск', category: 'Категория', ingredient: 'Продукт', title: 'Название' };
const categoryKeys = ['', ...Object.keys(categories)];
export function Search() {
  const [filters, setFilters] = useState(()=>switchTo('search'));
  const {mode, input, category} = filters;
  const [version, reload] = useState(0);
  const [catalog, setCatalog] = useState<Report>({
    rows: [], labels: new Map(), loading: true, translating: false, failed: 0
  });
  useEffect(() => {
    let alive = true;
    setCatalog(old=>({...old,loading:true,failed:0}));
    loadIndex(version>0,()=>alive,setCatalog).catch(()=>{
      if(alive)setCatalog(old=>({...old,loading:false,translating:false,failed:1}));
    });
    return ()=>{alive=false};
  }, [version]);
  const rows = React.useMemo(()=>makeIndex(catalog.rows,catalog.labels),[catalog.rows,catalog.labels]);
  const data = React.useMemo(()=>filterRows(rows,filters),[rows,filters]);
  const retry = ()=>reload(x=>x+1);
  const reset = ()=>setFilters(switchTo(mode));
  const query=clean(input);
  const heading=category ? categories[category] : query.length>=2 ? 'Найдено' : 'Все блюда';
  const waiting=catalog.loading || (catalog.translating && query.length>=2);
  const empty=<View style={{gap:10}}>
    {waiting?<Message busy text=""/>:<Message text={catalog.failed?'Загрузились не все рецепты. Проверьте интернет.':'Совпадений нет. Попробуйте другое слово.'} retry={catalog.failed?retry:undefined}/>}
    {!!(input || category)&&<Button title="Показать все блюда" onPress={reset}/>}
  </View>;
  return <Grid data={data} busy={catalog.loading && version>0} refresh={retry} empty={empty} header={<View style={{gap:14}}>
    <Text style={s.tag}>МОЯ КУХНЯ</Text>
    <Text style={s.h}>Что приготовим?</Text>
    <View accessibilityRole="tablist" style={{flexDirection:'row',gap:5,flexWrap:'wrap'}}>
      {(Object.keys(modes) as (keyof typeof modes)[]).map(m=>
        <Pressable key={m} accessibilityRole="tab" accessibilityState={{selected:mode===m}}
          onPress={()=>setFilters(switchTo(m))}
          style={{flexGrow:1,alignItems:'center',justifyContent:'center',paddingHorizontal:7,minHeight:44,
            paddingVertical:10,borderRadius:24,backgroundColor:mode===m?green:'#E4EEE5'}}>
          <Text style={{fontSize:14,fontWeight:'700',color:mode===m?'white':green}}>{modes[m]}</Text>
        </Pressable>)}
    </View>
    {mode!=='category' && <View style={{flexDirection:'row',alignItems:'center',backgroundColor:'#fff',borderRadius:16,
      borderWidth:1,borderColor:'#A2BCAD',paddingHorizontal:12,minHeight:52}}>
      <Ionicons name="search" size={22} color={green}/>
      <TextInput style={{flex:1,fontSize:16,color:'#192F27',paddingHorizontal:10,paddingVertical:14}}
        value={input} onChangeText={value=>setFilters(prev=>changeInput(prev,value))}
        accessibilityLabel={mode==='search'?'Поиск по блюдам и продуктам':mode==='ingredient'?'Поиск по продукту':'Поиск по названию'}
        autoCapitalize="none" autoCorrect={false} returnKeyType="search" maxLength={100} placeholderTextColor="#586F63"
        placeholder={mode==='search'?'Найти блюдо или продукт':mode==='ingredient'?'Введите продукт':'Введите название блюда'}/>
      {!!input && <Pressable onPress={reset} accessibilityRole="button" accessibilityLabel="Очистить поиск"
        style={{width:40,height:44,alignItems:'center',justifyContent:'center'}}>
        <Ionicons name="close-circle" size={24} color={green}/>
      </Pressable>}
    </View>}
    {query.length===1 && <Text style={s.body}>Введите ещё одну букву</Text>}
    {mode==='category' && <FlatList horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}
      data={categoryKeys} keyExtractor={x=>x||'all'} renderItem={({item})=>
        <Pressable onPress={()=>setFilters({...initial,category:item})}
          style={{padding:12,borderRadius:14,backgroundColor:category===item?'#FFD590':'white'}}>
          <Text style={s.sub}>{categories[item]||'Все блюда'}</Text>
        </Pressable>}/>}
    <Text style={s.sub}>{heading} · {waiting && !data.length?'…':data.length}</Text>
    {catalog.loading ? <Text style={s.body}>Загружаем рецепты…</Text> :
      catalog.translating ? <Text style={s.body}>Дополняем поиск русскими названиями…</Text> : null}
    {!catalog.loading && catalog.failed>0 && rows.length>0 && <Button light title="Загрузить недостающие рецепты" onPress={retry}/>}
  </View>}/>;
}
export function Favorites() {
  const data = useAppSelector(x => x.library.favorites);
  return <Grid data={data} header={<Text style={s.h}>Избранное · {data.length}</Text>} empty={<Message text="Откройте рецепт и нажмите «В избранное», чтобы сохранить его здесь." />} />;
}

