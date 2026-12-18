import * as Picker from 'expo-image-picker';
import { File, Paths } from 'expo-file-system';
export async function choose(camera: boolean) {
  const permission = camera ? await Picker.requestCameraPermissionsAsync() : await Picker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) throw Error('Разрешите доступ в настройках телефона.');
  const options: Picker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.65, allowsEditing: true, aspect: [4, 3] };
  const result = camera ? await Picker.launchCameraAsync(options) : await Picker.launchImageLibraryAsync(options);
  return result.canceled ? '' : result.assets[0].uri;
}
export function keep(uri: string) {
  const source = new File(uri);
  const name = 'dish-' + Date.now() + (source.extension || '.jpg');
  source.copy(new File(Paths.document, name));
  return name;
}
export function photoUri(name: string) { return new File(Paths.document, name).uri; }
