import {
    View,
    Text
} from 'react-native';
import {
    useState,
    useEffect
} from 'react';
import { getTranscript } from '../api/docuvet';
import { getTranscriptProps } from '../utils/async-storage';
import Loading from '../components/Loading';

export default function AppointmentPatientTranscript() {
    const [transcript, setTranscript] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getTranscriptProps().then(({ appointmentId, patientId }) => {
            getTranscript(appointmentId, patientId).then(({ transcript }) => {
                setTranscript(transcript);
                setLoading(false);
            });
        });
    }, []);

    if (loading) {
        return <Loading />;
    }

    return (
        <View style={{
            flex: 1,
            paddingHorizontal: 16,
            paddingVertical: 32
        }}>
            <Text style={{
                fontSize: 14,
            }}>
                {transcript}
            </Text>
        </View>
    );
}