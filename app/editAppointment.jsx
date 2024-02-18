import {
    View,
    Text,
    Pressable,
    Keyboard,
    TouchableWithoutFeedback
} from 'react-native';
import {
    useState,
    useEffect
} from 'react';
import SectionedCard from '../components/SectionedCard';
import { LinearGradient } from 'expo-linear-gradient';
import { FORREST, MEDICAL_BLUE } from '../constants/colors';
import { getItem, setItem } from '../utils/async-storage';
import { createIconImage } from '../utils/icons';
import { router } from 'expo-router';
import FormSubmitButton from '../components/form/FormSubmitButton';
import Chance from 'chance';


export default function EditAppointment() {
    const [isEdit, setIsEdit] = useState(false);
    const [appointmentId, setAppointmentId] = useState(null);

    // required fields
    const [customer, setCustomer] = useState(null);
    const [appointmentPatients, setAppointmentPatients] = useState([]);
    const [appointmentType, setAppointmentType] = useState(null);
    const [startTime, setStartTime] = useState(null);

    // additional fields
    const [endTime, setEndTime] = useState(null);

    // form validation
    const [invalidInputs, setInvalidInputs] = useState(new Set());

    useEffect(() => {
        getItem('appointmentDetail').then(appointment => {
            if (!appointment) {
                return;
            }

            setIsEdit(true);
            setAppointmentId(appointment.id);
        });
    }, []);

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <LinearGradient
                colors={[FORREST, MEDICAL_BLUE]}
                style={{
                    flex: 1,
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: 20
                }}
            >
                <View>
                    <View style={{
                        flexDirection: 'row',
                    }} >
                        <Pressable
                            style={{
                                flex: 1
                            }}
                            onPress={() => {
                                router.back();
                            }}
                        >
                            <Text style={{
                                fontSize: 20,
                                color: '#ffffff50'
                            }}>Cancel</Text>
                        </Pressable>
                        <Text style={{
                            flex: 4,
                            textAlign: 'center',
                            fontSize: 20,
                            color: 'white'
                        }}>{isEdit ? 'Edit' : 'New'} Appointment</Text>
                        <View style={{ flex: 1 }} />
                    </View>
                    
                </View>
                <FormSubmitButton
                    text={`${isEdit ? 'Save' : 'Create'} Appointment`}
                    color='white'
                    textColor='black'
                    style={{
                        marginBottom: 20
                    }}
                    disabled={invalidInputs.size > 0}
                    onPress={async () => {
                        
                    }}
                />
             </LinearGradient>
        </TouchableWithoutFeedback>
    );
}