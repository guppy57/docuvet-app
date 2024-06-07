import FormInput from './form/FormInput';
import {
    View,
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
} from 'phosphor-react-native';
import SearchResultsSkeleton from './SearchResultsSkeleton';
import * as Haptics from 'expo-haptics';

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
        addNewComponent,
        triggerRefetch,
        children,
        searchBarRightGap = 0,
        isLoading,
        showRightSideWhileLoading = false,
    } = props;

    const [searchTerm, setSearchTerm] = useState('');
    const filteredData = useMemo(() => data.filter(datum => filter(datum, searchTerm)), [searchTerm, data]);

    return (
        <FontLoader>
            <View style={{
                flexDirection: 'row',
                marginBottom: 8,
                paddingTop: 12,
                paddingBottom: 8,
                paddingHorizontal: 16,
            }}>
                <FormInput
                    value={searchTerm}
                    onChange={setSearchTerm}
                    placeholder={searchPlaceholder}
                    placeholderColor={searchPlaceholderColor}
                    textColor={searchTextColor}
                    iconLeft={MagnifyingGlass}
                    style={{
                        flex: 7,
                        marginRight: searchBarRightGap,
                    }}
                />
                <View style={{
                    flexDirection: 'row',
                }}>
                    {addNewComponent && (addNewComponent)}
                    <Pressable
                        style={{
                            paddingVertical: 8,
                            paddingLeft: 8,
                        }}
                        onPress={async () => {
                            await Haptics.selectionAsync();
                            closeModal();
                        }}
                    >
                        <Text style={{
                            fontSize: 16,
                            color: '#00000090'
                        }}>Cancel</Text>
                    </Pressable>
                </View>
            </View>
            <View style={{ paddingHorizontal: 16 }}>{children}</View>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 48 }}>
                    {isLoading ? ( 
                        <SearchResultsSkeleton showRight={showRightSideWhileLoading} />
                    ) : (
                        filteredData.length === 0 ? <Text style={{
                            fontSize: 16,
                            color: '#00000070'
                        }}>{noDataMessage}</Text> : filteredData.map(renderDatum)
                    )}
                </ScrollView>
            </TouchableWithoutFeedback>
        </FontLoader>
    );
}
