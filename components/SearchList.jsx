import FormInput from "./form/FormInput";
import {
    View,
    Text,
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

export default function SearchList(props) {
    const {
        searchPlaceholder = 'Search',
        searchPlaceholderColor = '#838388',
        searchTextColor = 'black',
        data = [],
        filter = () => data,
        renderDatum = () => 'hey soul sister',
        style,
        addNew,
        triggerRefetch
    } = props;

    const [searchTerm, setSearchTerm] = useState('');
    const filteredData = useMemo(() => data.filter(datum => filter(datum, searchTerm)), [searchTerm, data]);

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={{
                backgroundColor: 'white',
                ...style,
            }}>
                <View style={{
                    flexDirection: 'row',
                    justifyContent: 'flex-end'
                }}>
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
                <ScrollView>{filteredData.map(renderDatum)}</ScrollView>
            </View>
        </TouchableWithoutFeedback>
    );
}
