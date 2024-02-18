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
import { LinearGradient } from 'expo-linear-gradient';
import { FORREST, MEDICAL_BLUE } from '../constants/colors';
import { getItem, setItem } from '../utils/async-storage';
import { createIconImage } from '../utils/icons';
import { router } from 'expo-router';
import {
    Calendar,
    CalendarBlank,
    CalendarCheck
} from 'phosphor-react-native';
import SectionedCard from '../components/SectionedCard';
import FormSubmitButton from '../components/form/FormSubmitButton';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function EditAppointment() {
    const [isEdit, setIsEdit] = useState(false);
    const [appointmentId, setAppointmentId] = useState(null);

    // required fields
    const [customer, setCustomer] = useState(null);
    const [appointmentPatients, setAppointmentPatients] = useState([]);
    const [appointmentDate, setAppointmentDate] = useState(new Date());
    const [startTime, setStartTime] = useState(new Date());

    // additional fields
    const [endTime, setEndTime] = useState(new Date());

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

    function validateTimes(start, end) {
        if (end < start) {
            setInvalidInputs(prev => {
                const next = new Set(prev);
                next.add('endTime');
                return next;
            });
        } else {
            setInvalidInputs(prev => {
                const next = new Set(prev);
                next.delete('endTime');
                return next;
            });
        }
    }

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
                        marginBottom: 40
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
                    <SectionedCard
                        style={{
                            paddingHorizontal: 20,
                            paddingVertical: 12
                        }}
                        spacing={8}
                    >
                        <View style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                        }}>
                            <View style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                            }}>
                                <Calendar size={20} color='#FFFFFF75' />
                                <Text style={{
                                    marginLeft: 8,
                                    fontSize: 16,
                                    color: '#FFFFFF75'
                                }}>Date</Text>
                            </View>
                            <DateTimePicker
                                value={appointmentDate}
                                mode='date'
                                onChange={(_, selectedDate) => {
                                    setAppointmentDate(selectedDate);
                                }}
                                textColor='#FFFFFF'
                                themeVariant='dark'
                            />
                        </View>
                        <View style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                        }}>
                            <View style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                            }}>
                                <CalendarBlank size={20} color='#FFFFFF75' />
                                <Text style={{
                                    marginLeft: 8,
                                    fontSize: 16,
                                    color: '#FFFFFF75'
                                }}>Start Time</Text>
                            </View>
                            <DateTimePicker
                                value={startTime}
                                mode='time'
                                onChange={(_, selectedTime) => {
                                    setStartTime(selectedTime);
                                    validateTimes(selectedTime, endTime);
                                }}
                                textColor='#FFFFFF'
                                themeVariant='dark'
                            />
                        </View>
                        <View style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                        }}>
                            <View style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                            }}>
                                <CalendarCheck size={20} color='#FFFFFF75' />
                                <Text style={{
                                    marginLeft: 8,
                                    fontSize: 16,
                                    color: '#FFFFFF75'
                                }}>End Time</Text>
                            </View>
                            <DateTimePicker
                                value={endTime}
                                mode='time'
                                onChange={(event, selectedTime) => {
                                    setEndTime(selectedTime);
                                    validateTimes(startTime, selectedTime);
                                }}
                                textColor='#FFFFFF'
                                themeVariant='dark'
                            />
                        </View>
                    </SectionedCard>
                    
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