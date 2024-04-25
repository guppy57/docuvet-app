
import { Image } from 'expo-image';
import { getKreativeCdnUrl } from '../api/kreative-cdn';
import {
    Record,
    Clock,
    Notepad,
    FlagCheckered
} from 'phosphor-react-native';

export function createIconImage(path, extraStyles = {}, key = null) {
    const iconUrl = getKreativeCdnUrl(path);

    return (
        <Image
            key={key}
            style={{
                width: 20,
                height: 20,
                marginHorizontal: 4,
                ...extraStyles
            }}
            contentFit='contain'
            source={iconUrl}
        />
    );
}
