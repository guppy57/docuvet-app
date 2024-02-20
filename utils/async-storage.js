import AsyncStorage from '@react-native-async-storage/async-storage';

export async function setItem(key, value) {
    if (typeof myVar === 'string') {
        await AsyncStorage.setItem(key, value);
    } else {
        const jsonValue = JSON.stringify(value);

        await AsyncStorage.setItem(key, jsonValue);
    }
}

export async function getItem(key) {
    const value = await AsyncStorage.getItem(key);

    try {
        return JSON.parse(value);
    } catch (error) {
        return value;
    }
}

export async function removeItem(key) {
    await AsyncStorage.removeItem(key);
}
