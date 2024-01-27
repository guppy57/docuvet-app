import { Button } from 'react-native-paper';
import { StyleSheet } from 'react-native';

const VARIANT_BUTTON_COLOR_MAP = {
    'primary': '#13CA93',
    'primary.dark': '#076448',
    'secondary': '#FFFFFF'
};
const VARIANT_TEXT_COLOR_MAP = {
    'primary': '#FFFFFF',
    'primary.dark': '#FFFFFF',
    'secondary': '#000000'
};

export default function DocuvetButton(props) {
    const {
        children,
        variant,
        buttonColor,
        rippleColor,    
        textColor,
        style: givenStyle
    } = props;

    props.buttonColor = VARIANT_BUTTON_COLOR_MAP[variant] || buttonColor;
    props.rippleColor = VARIANT_BUTTON_COLOR_MAP[variant] || rippleColor;
    props.textColor = VARIANT_TEXT_COLOR_MAP[variant] || textColor;

    return (
        <Button
            {...props}
            style={[givenStyle, styles.docuvetBorder]}
        >
            {children}
        </Button>
    );
}

const styles = StyleSheet.create({
    docuvetBorder: {
        borderRadius: '10%'
    }
});
