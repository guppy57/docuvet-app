import { MagnifyingGlass } from 'phosphor-react-native';
import {
    useMemo,
    useState,
} from 'react';
import {
    Keyboard,
    RefreshControl,
    ScrollView,
    TouchableWithoutFeedback,
    View
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { KEYBOARD_EXTRA_HEIGHT, KEYBOARD_OPEN_TIME } from '../constants/helper';
import FormInput from './form/FormInput';
import SearchResultsSkeleton from './SearchResultsSkeleton';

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
        isLoading,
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
        <View style={{ ...style }}>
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
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                {isLoading ? (
                    <ScrollView>
                        <SearchResultsSkeleton />
                    </ScrollView>
                ) : (
                    <KeyboardAwareScrollView
                        keyboardOpeningTime={KEYBOARD_OPEN_TIME}
                        extraHeight={KEYBOARD_EXTRA_HEIGHT}
                        scrollForExtraHeightOnAndroid={true} 
                        enableOnAndroid={true}
                        refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                        }
                        contentContainerStyle={{ paddingBottom: 148 }}
                    >
                        {filteredData.map(renderDatum)}
                    </KeyboardAwareScrollView>
                )}
            </TouchableWithoutFeedback>
        </View>
    );
}
