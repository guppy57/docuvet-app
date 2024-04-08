import FormInput from "./form/FormInput";
import {
    View,
    Text,
    Modal,
    Pressable,
    ScrollView,
    TouchableWithoutFeedback,
    Keyboard
} from 'react-native';
import {
    useState,
    useMemo,
} from 'react';
import {
    MagnifyingGlass,
    ArrowsClockwise
} from 'phosphor-react-native';

export default function SearchModal(props) {
    const {
        searchPlaceholder = 'Search',
        searchPlaceholderColor = '#838388',
        searchTextColor = 'black',
        data = [],
        filter = () => data,
        renderDatum = () => 'hey soul sister',
        noDataMessage = 'No data found',
        style,
        isVisible,
        closeModal,
        addNew,
        triggerRefetch,
        children
    } = props;

    const [searchTerm, setSearchTerm] = useState('');
    const filteredData = useMemo(() => data.filter(datum => filter(datum, searchTerm)), [searchTerm, data]);

    return (
        <Modal
            transparent={true}
            animationType='slide'
            visible={isVisible}
        >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={{
                    backgroundColor: 'white',
                    padding: 16,
                    ...style,
                }}>
                    <View style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between'
                    }}>
                        <Pressable
                            style={{
                                padding: 8
                            }}
                            onPress={closeModal}
                        >
                            <Text style={{
                                fontSize: 16,
                                color: '#00000070'
                            }}>Close</Text>
                        </Pressable>
                        {addNew && <Pressable
                            style={{
                                padding: 8
                            }}
                            onPress={addNew}
                        >
                            <Text style={{
                                fontSize: 16
                            }}>Add New</Text>
                        </Pressable>}
                    </View>
                    <View style={{
                        flexDirection: 'row',
                        marginBottom: 8
                    }}>
                        <FormInput
                            value={searchTerm}
                            onChange={setSearchTerm}
                            placeholder={searchPlaceholder}
                            placeholderColor={searchPlaceholderColor}
                            textColor={searchTextColor}
                            iconLeft={MagnifyingGlass}
                            style={{
                                flex: 7
                            }}
                        />
                        {triggerRefetch && <Pressable
                            onPress={triggerRefetch}
                            style={{
                                flex: 1,
                                justifyContent: 'center',
                                alignItems: 'center'
                            }}
                        >
                            <ArrowsClockwise />
                        </Pressable>}
                    </View>
                    {children}
                    <ScrollView>
                        {filteredData.length === 0 ? <Text style={{
                            fontSize: 16,
                            color: '#00000070'
                        }}>{noDataMessage}</Text> : filteredData.map(renderDatum)}
                    </ScrollView>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
}
