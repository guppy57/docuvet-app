import { View, Text } from 'react-native';
import {
    useState,
    useEffect
} from 'react';
import {
    getSubmitDocustreamProps,
} from '../utils/async-storage';
import Loading from '../components/Loading';

export default function SubmitDocustream() {
    const [loading, setLoading] = useState(true);
    const [docustream, setDocustream] = useState();

    useEffect(() => {
        getSubmitDocustreamProps()
            .then(docustream => {
                setDocustream(docustream);
                setLoading(false);
            });
    }, []);

    if (loading) {
        return <Loading />;
    }

    return (
        <View style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
        }}>
            <Text style={{
                fontSize: 24,
            }}>Submit Docustream {docustream.id}</Text>
        </View>
    );
}