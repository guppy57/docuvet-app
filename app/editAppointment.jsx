import {
    View,
    Text,
    Pressable,
    Keyboard,
    TouchableWithoutFeedback,
    ScrollView
} from 'react-native';
import {
    useState,
    useEffect,
    useCallback,
    useMemo
} from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { FORREST, MEDICAL_BLUE } from '../constants/colors';
import {
    getAccount,
    getAppointmentDetails,
    getNewCustomer,
    removeNewCustomer,
    getNewPatient,
    removeNewPatient
} from '../utils/async-storage';
import { createIconImage } from '../utils/icons';
import { router, useLocalSearchParams } from 'expo-router';
import {
    AddressBook,
    Calendar,
    CalendarBlank,
    CalendarCheck,
    Plus,
    X
} from 'phosphor-react-native';
import {
    createAppointment,
    updateAppointment,
    upsertAppointmentPatient,
    deleteAppointmentPatient
} from '../api/docuvet';
import SectionedCard from '../components/SectionedCard';
import FormSubmitButton from '../components/form/FormSubmitButton';
import CustomerSelectModal from '../components/CustomerSelectModal';
import PatientSelectModal from '../components/PatientSelectModal';
import AppointmentTypeSelectModal from '../components/AppointmentTypeSelectModal';
import CrossPlatformDatePicker from '../components/form/CrossPlatformDatePicker';

export default function EditAppointment() {
    const [isEdit, setIsEdit] = useState(false);
    const [appointmentId, setAppointmentId] = useState(null);
    const [initialAppointmentPatientIds, setInitialAppointmentPatientIds] = useState(new Set())
    const [loading, setLoading] = useState(false);

    // required fields
    const [showCustomerModal, setShowCustomerModal] = useState(false);
    const [customer, setCustomer] = useState(null);
    const [showPatientModal, setShowPatientModal] = useState(false);
    const [showAppointmentTypeModal, setShowAppointmentTypeModal] = useState(false);
    const [tappedPatient, setTappedPatient] = useState(null);
    const setAppointmentTypeForPatient = useCallback(appointmentType => {
        setAppointmentPatients(prev => {
            const next = { ...prev };
            next[tappedPatient.id] = {
                patient: tappedPatient,
                appointment_type: appointmentType
            };
            return next;
        });
        setShowAppointmentTypeModal(false);
    }, [tappedPatient]);
    // appointment patients in the shape of { [patient.id]: {...} }
    const [appointmentPatients, setAppointmentPatients] = useState({});
    // appointment patients to delete from appointment as patient ids list
    const [appointmentPatientsToDelete, setAppointmentPatientsToDelete] = useState(new Set());
    const [appointmentDate, setAppointmentDate] = useState(new Date());
    const [startTime, setStartTime] = useState(new Date());

    // additional fields
    const [endTime, setEndTime] = useState(new Date());

    // form validation
    const [invalidInputs, setInvalidInputs] = useState(new Set());
    const [customerHasNotChanged, setCustomerHasNotChanged] = useState(true);
    const [timesHaveNotChanged, setTimesHaveNotChanged] = useState(true);

    useEffect(() => {
        getAppointmentDetails().then(appointment => {
            if (!appointment) {
                return;
            }

            setIsEdit(true);
            setAppointmentId(appointment.id);
            setCustomer(appointment.customer);

            const patientIds = [];
            setAppointmentPatients(appointment.appointment_patients.reduce((aps, {
                patient,
                appointment_type
            }) => {
                aps[patient.id] = {
                    patient,
                    appointment_type
                };
                patientIds.push(patient.id);

                return aps;
            }, {}));
            setInitialAppointmentPatientIds(new Set(patientIds));
            setAppointmentDate(new Date(appointment.start_time));
            setStartTime(new Date(appointment.start_time));
            setEndTime(new Date(appointment.end_time));
        });
    }, []);

    // TODO: make useNewCustomer & useNewPatient hooks
    const { newCustomerId, newPatientId } = useLocalSearchParams();
    useEffect(() => {
        if (newCustomerId) {
            setLoading(true);

            getNewCustomer().then(newCustomer => {
                setCustomer(newCustomer);
                removeNewCustomer().then(() => setLoading(false));
            });
        }
    }, [newCustomerId]);

    useEffect(() => {
        if (newPatientId) {
            setLoading(true);

            getNewPatient().then(newPatient => {
                if (!newPatient) {
                    return;
                }

                if (customer?.id !== newPatient.customer_id) {
                    setCustomer(newPatient.customer);
                }

                setAppointmentPatients(prev => {
                    const next = { ...prev };
                    next[newPatient.id] = {
                        patient: newPatient,
                        appointment_type: null
                    };
                    return next;
                });

                removeNewPatient().then(() => setLoading(false));
            });
        }
    }, [newPatientId]);

    // customer validation
    useEffect(() => {
        if (!customer) {
            setInvalidInputs(prev => {
                const next = new Set(prev);
                next.add('customer');
                return next;
            });
        } else {
            setInvalidInputs(prev => {
                const next = new Set(prev);
                next.delete('customer');
                return next;
            });
        }
    }, [customer]);

    const showCustomerError = useMemo(
        () => invalidInputs.has('customer') && !customerHasNotChanged,
        [invalidInputs, customerHasNotChanged]
    );

    // appointment patients validation
    useEffect(() => {
        const appointmentPatientsKeys = Object.keys(appointmentPatients);

        const allHaveAppointmentType = appointmentPatientsKeys.length > 0 && appointmentPatientsKeys.every(patientId => {
            const { appointment_type } = appointmentPatients[patientId];

            return appointment_type;
        });

        if (!allHaveAppointmentType) {
            setInvalidInputs(prev => {
                const next = new Set(prev);
                next.add('appointmentPatientTypes');
                return next;
            });
        } else {
            setInvalidInputs(prev => {
                const next = new Set(prev);
                next.delete('appointmentPatientTypes');
                return next;
            });
        };
    }, [appointmentPatients]);

    useEffect(() => {
        if (endTime < startTime) {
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
    }, [startTime, endTime]);

    const showEndTimeError = useMemo(
        () => invalidInputs.has('endTime') && !timesHaveNotChanged,
        [invalidInputs, timesHaveNotChanged]
    );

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
                <ScrollView>
                    <View style={{
                        flexDirection: 'row',
                        marginBottom: 36
                    }}>
                        <Pressable
                            style={{
                                flex: 1,
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                            onPress={() => {
                                router.back();
                            }}
                        >
                            <Text style={{
                                fontSize: 16,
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
                    <SectionedCard style={{
                        marginBottom: 16,
                        borderWidth: showCustomerError ? 1 : 0,
                        borderColor: 'red'
                    }}>
                        <Pressable
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center'
                            }}
                            onPress={() => {
                                setShowCustomerModal(true);
                                setCustomerHasNotChanged(false);
                            }}
                        >
                            {customer ? createIconImage(`customers/avatars/${customer.avatar_bg_int}.png`, {
                                width: 20,
                                height: 20,
                                marginLeft: 0,
                                marginRight: 8
                            }) : <AddressBook
                                size={20}
                                color='#FFFFFF75'
                                style={{
                                    marginRight: 8
                                }}
                            />}
                            <Text style={{
                                fontSize: 16,
                                color: customer ? 'white' : '#FFFFFF75'
                            }}>{customer ? `${customer.first_name} ${customer.last_name}` : 'Select Customer'}</Text>
                        </Pressable>
                    </SectionedCard>
                    <CustomerSelectModal
                        isVisible={showCustomerModal}
                        closeModal={() => setShowCustomerModal(false)}
                        setCustomer={customer => {
                            setCustomer(customer);
                            setShowCustomerModal(false);
                        }}
                    />
                    <SectionedCard
                        style={{
                            marginBottom: 16,
                            borderWidth: showEndTimeError ? 1 : 0,
                            borderColor: 'red'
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
                            <CrossPlatformDatePicker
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
                            <CrossPlatformDatePicker
                                value={startTime}
                                mode='time'
                                onChange={(_, selectedTime) => {
                                    setStartTime(selectedTime);
                                    setTimesHaveNotChanged(false);
                                }}
                                textColor='#FFFFFF'
                                themeVariant='dark'
                            />
                        </View>
                        <View>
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
                                <CrossPlatformDatePicker
                                    value={endTime}
                                    mode='time'
                                    onChange={(event, selectedTime) => {
                                        setEndTime(selectedTime);
                                        setTimesHaveNotChanged(false);
                                    }}
                                    textColor='#FFFFFF'
                                    themeVariant='dark'
                                />
                            </View>
                            {showEndTimeError && <Text style={{
                                color: 'red',
                                fontSize: 16,
                                textAlign: 'center'
                            }}>End time must be after start time</Text>}
                        </View>
                    </SectionedCard>
                    <SectionedCard>
                        <View style={{
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            alignContent: 'center'
                        }}>
                            <Text style={{
                                color: '#FFFFFF75',
                                fontSize: 16,
                            }}>Select Patients</Text>
                            <Pressable
                                onPress={() => {
                                    setShowPatientModal(true);
                                }}
                            >
                                <Plus size={20} color='#FFFFFF75' />
                            </Pressable>
                        </View>
                        {Object.keys(appointmentPatients).map((patientId, index) => {
                            const { patient, appointment_type } = appointmentPatients[patientId];

                            return (
                                <View key={patient.id} style={{
                                    flexDirection: 'row',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginBottom: index == appointmentPatients.length - 1 ? 0 : 12
                                }}>
                                    {createIconImage(`patients/${patient.species.name.toLowerCase()}/${patient.species.name.toLowerCase()}_${patient.icon_int}.svg`, {
                                        marginRight: 4,
                                        width: 28,
                                        height: 28,
                                        flex: 1
                                    })}
                                    <Pressable
                                        style={{
                                            flex: 8,
                                        }}
                                        onPress={() => {
                                            setTappedPatient(patient);
                                            setShowAppointmentTypeModal(true);
                                        }}
                                    >
                                        {
                                            !appointment_type && <Text style={{
                                                color: 'red',
                                                fontSize: 16,
                                            }}>Select Appointment Type</Text>
                                        }
                                        <Text style={{
                                            color: 'white',
                                            fontSize: 16,
                                        }}>{appointment_type?.title} w/ {patient.name}</Text>
                                    </Pressable>
                                    <Pressable
                                        style={{
                                            flex: 1,
                                            alignItems: 'flex-end'
                                        }}
                                        onPress={() => {
                                            if (initialAppointmentPatientIds.has(patient.id)) {
                                                setAppointmentPatientsToDelete(prev => {
                                                    const next = new Set(prev);
                                                    next.add(patient.id);
                                                    return next;
                                                });
                                            }
                                            setAppointmentPatients(prev => {
                                                const next = { ...prev };
                                                delete next[patient.id];
                                                return next;
                                            });

                                            if (Object.keys(appointmentPatients).length === 1) {
                                                setCustomer(null);
                                            }
                                        }}
                                    >
                                        <X size={20} color='#FFFFFF75' />
                                    </Pressable>
                                </View>
                            )
                        })}
                    </SectionedCard>
                    <AppointmentTypeSelectModal
                        isVisible={showAppointmentTypeModal}
                        closeModal={() => setShowAppointmentTypeModal(false)}
                        setAppointmentType={setAppointmentTypeForPatient}
                    />
                    <PatientSelectModal
                        isVisible={showPatientModal}
                        closeModal={() => setShowPatientModal(false)}
                        setPatient={patient => {
                            if (customer?.id !== patient.customer_id) {
                                setCustomer(patient.customer);
                            }

                            setAppointmentPatients(prev => {
                                const next = { ...prev };
                                next[patient.id] = {
                                    patient,
                                    appointment_type: null
                                };
                                return next;
                            });
                            setAppointmentPatientsToDelete(prev => {
                                const next = new Set(prev);
                                next.delete(patient.id);
                                return next;
                            });

                            setShowPatientModal(false);
                        }}
                        customer={customer}
                        selectedPatientsIds={new Set(Object.keys(appointmentPatients))}
                    />
                </ScrollView>
                <FormSubmitButton
                    text={`${isEdit ? 'Save' : 'Create'} Appointment`}
                    color='white'
                    textColor='black'
                    style={{
                        marginBottom: 20
                    }}
                    disabled={invalidInputs.size > 0 || loading}
                    onPress={async () => {
                        setLoading(true);

                        const { ksn } = await getAccount();

                        const newStartTime = new Date(appointmentDate);
                        newStartTime.setHours(startTime.getHours(), startTime.getMinutes());
                        const newEndTime = new Date(appointmentDate);
                        newEndTime.setHours(endTime.getHours(), endTime.getMinutes());

                        const appointment = {
                            id: appointmentId,
                            customer_id: customer.id,
                            start_time: newStartTime.toISOString(),
                            end_time: newEndTime.toISOString(),
                            // TODO: make this a form field that defaults to the logged in user's ksn
                            provider_id: ksn
                        };

                        if (isEdit) {
                            await updateAppointment(appointment);
                        } else {
                            const { appointment: { id: newAppointmentId } } = await createAppointment(appointment);

                            appointment.id = newAppointmentId;
                        }

                        for (const patientId of Object.keys(appointmentPatients)) {
                            const { appointment_type } = appointmentPatients[patientId];
                            await upsertAppointmentPatient(appointment.id, patientId, appointment_type.id);
                        }

                        for (const patientId of appointmentPatientsToDelete) {
                            await deleteAppointmentPatient(appointment.id, patientId);
                        };

                        setLoading(false);

                        router.back();
                        router.setParams({
                            refresh: true
                        });
                    }}
                />
            </LinearGradient>
        </TouchableWithoutFeedback>
    );
}
