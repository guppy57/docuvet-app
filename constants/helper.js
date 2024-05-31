import { Platform } from "react-native";

export const KEYBOARD_OPEN_TIME = 100;
export const KEYBOARD_EXTRA_HEIGHT = Platform.OS === 'ios' ? 200 : 300;