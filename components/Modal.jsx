import {
    View,
    Modal
} from 'react-native';

export default function CustomModal({
    onModalClose,
    visible,
    style,
    children
}) {
    return (
        <Modal
            visible={visible}
            transparent={true}
            onModalClose={onModalClose}
            onRequestClose={onModalClose}
            animationType="slide"
        >
            <View style={{
                borderRadius: 16,
                width: '100%',
                position: 'absolute',
                backgroundColor: 'white',
                bottom: 0,
                ...style
            }}>
                {children}
            </View>
        </Modal>
    );
}
