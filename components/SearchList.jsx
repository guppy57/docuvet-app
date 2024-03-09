import FormInput from "./form/FormInput";
import {
    View,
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
        triggerRefetch,
        loading,
        children
    } = props;

    const [searchTerm, setSearchTerm] = useState('');
    const filteredData = useMemo(() => data.filter(datum => filter(datum, searchTerm)), [searchTerm, data]);

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={style}>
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
                        <ArrowsClockwise color={loading ? '#00000025' : 'black'} />
                    </Pressable>}
                </View>
                {children}
                <ScrollView>{filteredData.map(renderDatum)}</ScrollView>
            </View>
        </TouchableWithoutFeedback>
    );
}
