import FormInput from "../components/form/FormInput";
import {
    View,
    Text
} from 'react-native';
import {
    useState,
    useMemo,
    useEffect
} from 'react';
import {
    MagnifyingGlass
} from 'phosphor-react-native';
import { getItem, setItem } from '../utils/async-storage';

export default function SearchModal() {
    const [props, setProps] = useState({});
    const {
        searchPlaceholder = 'Search',
        searchPlaceholderColor = '#838388',
        searchTextColor = 'black',
        searchStyle = {},
        data = [],
        filter = () => data,
        selectedValueKey = 'selectedValue'
    } = props;

    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        getItem('searchModalProps').then(props => setProps(props));
    }, []);

    const filteredData = useMemo(() => filter(searchTerm), [searchTerm]);

    return (
        <View>
            <FormInput
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder={searchPlaceholder}
                placeholderColor={searchPlaceholderColor}
                textColor={searchTextColor}
                style={searchStyle}
                icon={MagnifyingGlass}
            />
            <Text>
                {JSON.stringify(filteredData)}
            </Text>
        </View>
    );
}