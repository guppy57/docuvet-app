import AsyncStorage from '@react-native-async-storage/async-storage';
import {KREATIVE_ID_KEY} from '../constants/async-storage-keys';

const KREATIVE_ID_KEY_HEADER = 'Kreative-Id-Key';

export async function request(url, options = {}) {
    options.headers = options.headers || {};
    // TODO: upon login, this async storage key should be set
    // options.headers[KREATIVE_ID_KEY_HEADER] = await AsyncStorage.getItem(KREATIVE_ID_KEY);

    try {
        const response = await fetch(url, options);

        return await response.json();
    } catch (error) {
        console.error(error);
    }
}
