import FormInput from "./form/FormInput";
import {
    View,
    Text,
    Modal,
    Pressable
} from 'react-native';
import {
    useState,
    useMemo,
} from 'react';
import {
    MagnifyingGlass
} from 'phosphor-react-native';

export default function SearchModal(props) {
    const {
        searchPlaceholder = 'Search',
        searchPlaceholderColor = '#838388',
        searchTextColor = 'black',
        searchStyle = {},
        data = [],
        filter = () => data,
        renderDatum = () => 'hey soul sister',
        style,
        isVisible,
        closeModal
    } = props;

    const [searchTerm, setSearchTerm] = useState('');
    const filteredData = useMemo(() => data.filter(datum => filter(datum, searchTerm)), [searchTerm, data]);

    return (
        <Modal
            transparent={true}
            animationType='slide'
            visible={isVisible}
        >
            <View style={{
                backgroundColor: 'white',
                ...style,
            }}>
                <FormInput
                    value={searchTerm}
                    onChange={setSearchTerm}
                    placeholder={searchPlaceholder}
                    placeholderColor={searchPlaceholderColor}
                    textColor={searchTextColor}
                    style={searchStyle}
                    icon={MagnifyingGlass}
                />
                {
                    filteredData.map(renderDatum)
                }
                <Pressable
                    style={{
                        backgroundColor: 'white',
                        padding: 16,
                        justifyContent: 'center',
                        alignItems: 'center'
                    }}
                    onPress={closeModal}
                >
                    <Text>Close</Text>
                </Pressable>
            </View>
        </Modal>
    );
}
