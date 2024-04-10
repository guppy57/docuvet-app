import Button from './Button';
import {
    View
} from 'react-native';

export default function ButtonSelectList(props) {
    const {
        buttons,
        onSelect,
        buttonStyle,
        style,
        disabled
    } = props;

    return (
        <View style={style}>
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
                        onPress={() => onSelect(datum)}
                    />
                );
            })}
        </View>
    )
}