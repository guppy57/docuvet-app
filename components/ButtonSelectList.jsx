import Button from './Button';
import {
    Pressable,
    View,
    Text
} from 'react-native';
import {
    useState
} from 'react';

export default function ButtonSelectList(props) {
    const {
        buttons,
        onSelect,
        buttonStyle
    } = props;

    return (
        buttons.map(({
            datum,
            text
        }, index) => {
            return (
                <Button
                    key={index}
                    style={{
                        borderWidth: 1,
                        borderColor: '#D8D8D8',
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
        })
    )
}