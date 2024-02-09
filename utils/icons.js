
import { Image } from 'expo-image';
import { getKreativeCdnUrl } from '../api/kreative-cdn';
import {
    GENERATING,
    NOT_STARTED,
    IN_PROGRESS,
    COMPLETED
} from '../constants/appointment-statuses';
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

export const APPOINTMENT_STATUS_ICONS = {
    [NOT_STARTED]: {
        IconType: Record,
        color: '#F2F1F2'
    },
    [IN_PROGRESS]: {
        IconType: Clock,
        color: '#E0B0081C'
    },
    [GENERATING]: {
        IconType: Notepad,
        color: '#E8FAFB'
    },
    [COMPLETED]: {
        IconType: FlagCheckered,
        color: '#E8FAF4'
    }
};
