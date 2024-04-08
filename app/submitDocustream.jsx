import { View, Text } from 'react-native';
import {
    useState,
    useEffect
} from 'react';
import {
    getSubmitDocustreamProps,
    getDocustreamRecordings,
    removeDocustreamRecordings
} from '../utils/async-storage';
import { router } from 'expo-router';
import { getMonth, makeTimeDisplay } from "../utils/dates";
import {
    submitDocustreamAudio,
    getAppointmentTypes,
    updateDocustream
} from "../api/docuvet";
import { FORREST } from '../constants/colors'
import ButtonSelectList from '../components/ButtonSelectList';
import Loading from '../components/Loading';
import Button from '../components/Button';

export default function SubmitDocustream() {
    const [loading, setLoading] = useState(true);
    const [docustream, setDocustream] = useState({});
    const [appointmentTypes, setAppointmentTypes] = useState([]);

    useEffect(() => {
        setLoading(true);
        Promise.all([
            getSubmitDocustreamProps()
                .then(docustream => setDocustream(docustream)),
            getAppointmentTypes()
                .then(({ appointment_types }) => setAppointmentTypes(appointment_types))
        ]).then(() => setLoading(false));
    }, []);

    const appointmentTypeButtons = appointmentTypes.map(({ id, title }) => ({
        datum: id,
        text: title
    }), [appointmentTypes]);

    if (loading) {
        return <Loading />;
    }

    const {
        start_time: startTimeISO,
    } = docustream
    const startDateTime = new Date(startTimeISO);
    const day = startDateTime.getDate();
    const month = getMonth(startDateTime.getMonth());

    return (
        <View style={{
            flex: 1,
            paddingTop: 32,
            alignItems: 'center',
            justifyContent: 'space-between'
        }}>
            <Text style={{
                fontSize: 24,
                fontWeight: 'bold'
            }}>What type of DocuStream is this?</Text>
            <Text style={{
                fontSize: 16,
                fontWeight: "500",
                color: "#413F40",
                marginTop: 8,
                marginBottom: 16
            }}>
                {`${month.substring(0, 3)} ${day} `}
                <Text style={{ color: "#6D6C6D", fontWeight: "400" }}>started at</Text>
                {` ${makeTimeDisplay(new Date(startDateTime))} `}
            </Text>
            <ButtonSelectList
                buttons={appointmentTypeButtons}
                onSelect={async (appointmentTypeId) => {
                    const allRecordingData = await getDocustreamRecordings();
                    const recordingData = allRecordingData[docustream.id];

                    await updateDocustream({
                        id: docustream.id,
                        appointment_type_id: appointmentTypeId
                    });
                    await submitDocustreamAudio(
                        docustream.id,
                        recordingData.map(({ uri }) => uri)
                    );
                    await removeDocustreamRecordings(docustream.id);

                    router.back();
                    router.setParams({ refresh: true });
                }}
                style={{
                    width: '90%'
                }}
                buttonStyle={{
                    marginBottom: 8,
                    paddingVertical: 16,
                    borderRadius: 16
                }}
            />
            <Button
                style={{
                    width: '90%',
                    marginBottom: 48,
                    paddingVertical: 20,
                    borderRadius: 32
                }}
                textStyle={{
                    fontSize: 16,
                }}
                color={FORREST}
                text='Nevermind and go back'
                textColor='white'
                onPress={() => router.back()}
            />
        </View>
    );
}