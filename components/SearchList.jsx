import FormInput from "./form/FormInput";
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
        filter,
        renderDatum = () => 'hey soul sister',
        style,
        triggerRefetch,
        loading,
        children
    } = props;

    const [refreshing, setRefreshing] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const filteredData = useMemo(() => data.filter(datum => !filter || filter(datum, searchTerm)), [searchTerm, data]);

    const onRefresh = async () => {
        setRefreshing(true);
        if (triggerRefetch) await triggerRefetch();
        setRefreshing(false);
    };

    return (
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={style}>
          {(filter || triggerRefetch) && (
            <View
              style={{
                flexDirection: filter ? "row" : "row-reverse",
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
              {/* {triggerRefetch && <Pressable
                        onPress={triggerRefetch}
                        style={{
                            flex: 1,
                            justifyContent: 'center',
                            alignItems: 'flex-end'
                        }}
                    >
                        <ArrowsClockwise color={loading ? '#00000025' : 'black'} />
                    </Pressable>} */}
            </View>
          )}
          {children}
          <ScrollView
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          >
            {filteredData.map(renderDatum)}
          </ScrollView>
        </View>
      </TouchableWithoutFeedback>
    );
}
