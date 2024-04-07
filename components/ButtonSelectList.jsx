import Button from './Button';
import {
    ScrollView
} from 'react-native';

export default function ButtonSelectList(props) {
    const {
        buttons,
        onSelect,
        buttonStyle,
        style
    } = props;

    return (
        <ScrollView style={style}>
            {buttons.map(({
                datum,
                text
            }, index) => {
                return (
                    <Button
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
                        textColor='black'
                        onPress={() => onSelect(datum)}
                    />
                );
            })}
        </ScrollView>
    )
}