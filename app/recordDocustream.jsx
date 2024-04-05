import { View, Text } from 'react-native';
import {
    useState,
    useMemo,
    useEffect
} from 'react';
import {
    getRecordDocustreamProps
} from '../utils/async-storage';
import Loading from '../components/Loading';
import { makeDateDisplay, makeTimeDisplay } from '../utils/dates';

export default function RecordDocustream() {
    const [loading, setLoading] = useState(true);
    const [docustream, setDocustream] = useState(null);

    useEffect(() => {
        getRecordDocustreamProps().then((docustream) => {
            setDocustream(docustream);
            setLoading(false);
        });
    }, []);

    const {
        id,
        title,
        dateDisplay,
        timeDisplay
    } = useMemo(() => {
        if (loading) return {};
        return {
            id: docustream.id,
            title: docustream.title,
            ...makeDateDisplay(new Date(docustream.start_time)),
            timeDisplay: makeTimeDisplay(new Date(docustream.start_time))
        };
    }, [docustream, loading]);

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
            }}>{title}... id: {id}</Text>
            <Text style={{
                fontSize: 16,
            }}>{dateDisplay} {timeDisplay}</Text>
        </View>
    );
}