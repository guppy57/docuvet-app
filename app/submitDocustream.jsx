import {
    View,
    Text,
    // Pressable
} from 'react-native';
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
import { useQueryClient, useQuery } from "@tanstack/react-query";
// import {
//     Stethoscope,
//     ArrowRight
// } from 'phosphor-react-native'
import ButtonSelectList from '../components/ButtonSelectList';
import Loading from '../components/Loading';
import Button from '../components/Button';
// import PatientSelectModal from '../components/PatientSelectModal';
// import PatientRow from '../components/PatientRow';
import Handlebar from '../components/Handlebar';

export default function SubmitDocustream() {
    // const [patientSelectVisible, setPatientSelectVisible] = useState(false);
    // const [patient, setPatient] = useState(null);

    const queryClient = useQueryClient();

    const {
        data: appointmentTypesResponse,
        isLoading: appointmentTypesIsLoading
    } = useQuery({
        queryKey: ["appointmentTypes"],
        queryFn: async () => await getAppointmentTypes(),
    });

    const {
        data: docustream,
        isLoading: docustreamIsLoading
    } = useQuery({
        queryKey: ["submitDocustreamProps"],
        queryFn: async () => 
            await getSubmitDocustreamProps(),
    });

    if (docustreamIsLoading || appointmentTypesIsLoading) {
        return <Loading />;
    }

    const appointmentTypes = appointmentTypesResponse.appointment_types;
    const appointmentTypeButtons = appointmentTypes.map(({ id, title }) => ({
        datum: id,
        text: title
    }), [appointmentTypes]);

    const {
        start_time: startTimeISO,
    } = docustream
    const startDateTime = new Date(startTimeISO);
    const day = startDateTime.getDate();
    const month = getMonth(startDateTime.getMonth());

    return (
        <View style={{
            flex: 1,
            paddingHorizontal: 20,
            alignItems: 'center',
            justifyContent: 'space-between',
        }}>
            <View style={{
                width: '100%',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <Handlebar rgba={"rgba(0,0,0,0.2)"} />
                <Text style={{
                    marginTop: 32,
                    width: '100%',
                    textAlign: 'center',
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
                            appointment_type_id: appointmentTypeId,
                            // patient_id: patient?.id
                        });
                        await submitDocustreamAudio(
                            docustream.id,
                            recordingData.map(({ uri }) => uri)
                        );
                        queryClient.invalidateQueries({ queryKey: ["docustreams"] });
                        await removeDocustreamRecordings(docustream.id);

                        router.back();
                        router.setParams({ refresh: true });
                    }}
                    style={{
                        width: '100%',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                    buttonStyle={{
                        marginBottom: 8,
                        paddingVertical: 16,
                        borderRadius: 16
                    }}
                />
                <Text style={{
                    marginTop: 16,
                    fontSize: 16,
                    textAlign: 'center'
                }}>
                    <Text style={{
                        fontSize: 16,
                        fontWeight: 'bold',
                    }}>Note: </Text>
                    You
                    <Text style={{
                        fontSize: 16,
                        color: 'red'
                    }}> cannot </Text>
                    update your recordings after selecting an appointment type
                </Text>
                {/* <Text style={{
                    marginTop: 16,
                    fontSize: 16,
                    color: FORREST
                }}>Optionally, attach a patient before submitting</Text>
                <Pressable
                    style={{
                        flexDirection: 'row',
                        width: '90%',
                        padding: 12,
                        borderRadius: 12,
                        backgroundColor: '#F2F1F2',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginTop: 16
                    }}
                    onPress={() => setPatientSelectVisible(true)}
                >
                    {patient ? <PatientRow
                        patient={patient}
                        showDivider={false}
                        style={{
                            flex: 1,
                            paddingRight: 8
                        }}
                    /> : <View style={{
                        flexDirection: 'row',
                        alignItems: 'center'
                    }}>
                        <Stethoscope size={20} color='#838388' />
                        <Text style={{
                            color: '#838388',
                            fontSize: 16,
                            marginLeft: 8
                        }}>Select Patient</Text>
                    </View>}
                    <ArrowRight size={20} color='#838388' />
                </Pressable>
                <PatientSelectModal
                    isVisible={patientSelectVisible}
                    closeModal={() => setPatientSelectVisible(false)}
                    setPatient={(patient) => {
                        setPatient(patient);
                        setPatientSelectVisible(false);
                    }}
                /> */}
            </View>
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