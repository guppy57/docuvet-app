import {
    Text,
    Pressable
} from 'react-native';
import {
    useEffect,
    useState
} from 'react';
import SearchModal from './SearchModal';
import { getAppointmentTypes } from '../api/docuvet';

export default function AppointmentTypeSelectModal({
    isVisible,
    closeModal,
    setAppointmentType
}) {
    const [appointmentTypes, setAppointmentTypes] = useState([]);

    useEffect(() => {
        getAppointmentTypes().then(({appointment_types}) => setAppointmentTypes(appointment_types));
    }, []);

    return (
        <SearchModal
            data={appointmentTypes}
            renderDatum={appointmentType => {
                const {
                    id,
                    title
                } = appointmentType;
                
                return (
                    <Pressable
                        key={id}
                        style ={{
                            flexDirection: 'row',
                            paddingVertical: 8,
                            paddingLeft: 4,
                            alignItems: 'center'
                        }}
                        onPress={() => setAppointmentType(appointmentType)}
                    >
                        <Text style={{
                            fontSize: 20
                        }}>{title}</Text>
                    </Pressable>
                )
            }}
            filter={({title}, searchTerm) => {
                const searchTermLower = searchTerm.toLowerCase();

                return title.includes(searchTermLower);
            }}
            isVisible={isVisible}
            style={{
                height: '91%',
                width: '100%',
                borderRadius: 8,
                position: 'absolute',
                bottom: 0,
            }}
            closeModal={closeModal}
            searchPlaceholder='Search appointment types'
        />
    )
}
