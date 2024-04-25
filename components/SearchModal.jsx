import FormInput from './form/FormInput';
import {
    View,
    Modal,
    Pressable,
    ScrollView,
    TouchableWithoutFeedback,
    Keyboard
} from 'react-native';
import Text from './SexyText';
import FontLoader from './FontLoader';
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
        <FontLoader>
            <View
                transparent={true}
                animationType='slide'
            >
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <View style={{
                        backgroundColor: 'white',
                        paddingHorizontal: 20,
                        paddingTop: 16,
                        ...style,
                    }}>
                        <View style={{
                            flexDirection: 'row',
                            marginBottom: 8,
                            paddingBottom: 8,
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
                            <View style={{
                                flexDirection: 'row',
                            }}>
                                {addNew && <Pressable
                                    style={{
                                        paddingVertical: 8,
                                        paddingLeft: 16,
                                        paddingRight: 8,
                                    }}
                                    onPress={addNew}
                                >
                                    <Text style={{
                                        fontSize: 16
                                    }}>Add New</Text>
                                </Pressable>}
                                <Pressable
                                    style={{
                                        paddingVertical: 8,
                                        paddingLeft: 8,
                                    }}
                                    onPress={closeModal}
                                >
                                    <Text style={{
                                        fontSize: 16,
                                        color: '#00000090'
                                    }}>Cancel</Text>
                                </Pressable>
                            </View>
                        </View>
                        {children}
                        <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
                            {filteredData.length === 0 ? <Text style={{
                                fontSize: 16,
                                color: '#00000070'
                            }}>{noDataMessage}</Text> : filteredData.map(renderDatum)}
                        </ScrollView>
                    </View>
                </TouchableWithoutFeedback>
            </View>
        </FontLoader>
    );
}
