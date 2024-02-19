import {
    View,
    Text,
    ScrollView,
    Pressable
} from 'react-native';
import { getItem, setItem } from '../utils/async-storage';
import { useState, useEffect, useMemo } from 'react';
import { FORREST, MEDICAL_BLUE } from '../constants/colors';
import { LinearGradient } from 'expo-linear-gradient';
import {
    NOT_STARTED,
    IN_PROGRESS,
    GENERATING,
    COMPLETED
} from '../constants/appointment-statuses';
import { setStatusBarStyle } from 'expo-status-bar';
import {
    Trash,
    PencilLine,
} from 'phosphor-react-native';
import { makeDateDisplay, makeTimeDisplay } from '../utils/dates';
import { APPOINTMENT_STATUS_ICONS } from '../utils/icons';
import { createIconImage } from '../utils/icons';
import { router } from 'expo-router';
import { updateAppointment } from '../api/docuvet';
import FormSubmitButton from '../components/form/FormSubmitButton';
import SectionedCard from '../components/SectionedCard';

const APPOINTMENT_STATUS_VERBS = {
    [NOT_STARTED]: 'has',
    [IN_PROGRESS]: 'is',
    [GENERATING]: 'is',
    [COMPLETED]: 'is'
};

export default function AppointmentDetails() {
    const [appointment, setAppointment] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setStatusBarStyle('light');
        getItem('appointmentDetail').then(appointment => {
            setAppointment(appointment);
            setLoading(false);
        });
    }, []);

    const {
        customerName,
        status,
        // NOTE: This default is needed to prevent the first render from crashing.
        StatusIcon = PencilLine,
        patients = []
    } = useMemo(() => {
        if (!appointment) return {};

        return {
            customerName: `${appointment.customer.first_name} ${appointment.customer.last_name}`,
            status: appointment.status,
            StatusIcon: APPOINTMENT_STATUS_ICONS[appointment.status].IconType,
            patients: appointment.appointment_patients.map(({patient, appointment_type}) => ({patient, appointmentType: appointment_type}))
        };
    }, [appointment]);
    
    return (
        <LinearGradient
            colors={[FORREST, MEDICAL_BLUE]}
            style={{
                flex: 1,
                flexDirection: 'column',
                padding: 20
            }}
        >
            <View
                style={{
                    paddingTop: 20,
                    flexDirection: 'column'
                }}
            >
                <Text style={{ color: 'white', opacity: 0.5, fontSize: 16 }}>Your appointment with</Text>
                <Text style={{
                    color: 'white',
                    fontSize: 40,
                    marginVertical: 8,
                    fontWeight: 'medium'
                }}>
                    {customerName}
                </Text>
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginBottom: 16
                }}>
                    <Text style={{ color: 'white', opacity: 0.7, fontSize: 16 }}>
                        {APPOINTMENT_STATUS_VERBS[status]}
                    </Text>
                    <StatusIcon
                        size={16}
                        style={{ marginHorizontal: 4 }}
                        color={'white'}
                    />
                    <Text style={{ color: 'white', opacity: 0.7, fontSize: 16 }}>
                        {status}
                    </Text>
                </View>
            </View>
            <ScrollView>
                
            </ScrollView>
        </LinearGradient>
  );
}
