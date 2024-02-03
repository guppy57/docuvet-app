import { Button } from 'react-native-paper';

export default function TopTab({onPress, children, active}) {
    return (
        <Button
            onPress={onPress}
            textColor={active ? 'black' : '#BAB5B1'}
            style={{
                borderBottomColor: 'black',
                borderBottomWidth: active ? 2 : 0,
                borderRadius: 0
            }}
            rippleColor={'#F2F2F2'}
        >
            {children}
        </Button>
    )
}