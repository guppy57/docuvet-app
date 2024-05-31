import Button from './Button';
import { ScrollView } from 'react-native';
import * as Haptics from 'expo-haptics';

export default function ButtonSelectList(props) {
    const {
        buttons,
        onSelect,
        buttonStyle,
        style,
        containerStyle,
        disabled
    } = props;

    return (
        <ScrollView style={style} contentContainerStyle={containerStyle}>
            {buttons.map(({
                datum,
                text
            }, index) => {
                return (
                    <Button
                        dissbled={disabled}
                        key={index}
                        style={{
                            borderWidth: 1,
                            borderColor: '#D8D8D8',
                            width: '100%',
                            ...buttonStyle
                        }}
                        color='white'
                        text={text}
                        textStyle={{
                            fontSize: 16,
                        }}
                        textColor={disabled ? 'grey' : 'black'}
                        onPress={async () => {
                            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                            onSelect(datum);
                        }}
                    />
                );
            })}
        </ScrollView>
    );
}