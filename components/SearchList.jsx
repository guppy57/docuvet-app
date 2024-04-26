import FormInput from './form/FormInput';
import {
    View,
    RefreshControl,
    ScrollView,
    TouchableWithoutFeedback,
    Keyboard
} from 'react-native';
import {
    useState,
    useMemo,
} from 'react';
import { MagnifyingGlass } from 'phosphor-react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

export default function SearchList(props) {
    const {
        searchPlaceholder = 'Search',
        searchPlaceholderColor = '#838388',
        searchTextColor = 'black',
        data = [],
        filter,
        renderDatum = () => 'hey soul sister',
        style,
        refresh,
        loading,
        children
    } = props;

    const [refreshing, setRefreshing] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const filteredData = useMemo(() => data.filter(datum => !filter || filter(datum, searchTerm)), [searchTerm, data]);

    const onRefresh = async () => {
        setRefreshing(true);
        if (refresh) await refresh();
        setRefreshing(false);
    };

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={style}>
                {filter && (
                    <View
                        style={{
                            flexDirection: filter ? 'row' : 'row-reverse',
                            marginBottom: 8,
                        }}
                    >
                        {filter && (
                            <FormInput
                                value={searchTerm}
                                onChange={setSearchTerm}
                                placeholder={searchPlaceholder}
                                placeholderColor={searchPlaceholderColor}
                                textColor={searchTextColor}
                                iconLeft={MagnifyingGlass}
                                style={{
                                    flex: 7,
                                }}
                            />
                        )}
                    </View>
                )}
                {children}
                <KeyboardAwareScrollView
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }
                    contentContainerStyle={{ paddingBottom: 148 }}
                >
                    {filteredData.map(renderDatum)}
                </KeyboardAwareScrollView>
            </View>
        </TouchableWithoutFeedback>
    );
}
