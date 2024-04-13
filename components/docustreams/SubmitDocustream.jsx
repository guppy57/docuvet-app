import {
    View,
    TouchableWithoutFeedback,
    // Pressable
} from 'react-native';
import {
    useState,
    useRef,
} from 'react';
import Text from '../components/SexyText';
import FontLoader from '../components/FontLoader';
import {
    getSubmitDocustreamProps,
    getDocustreamRecordings,
    removeDocustreamRecordings,
} from '../utils/async-storage';
import { router } from 'expo-router';
import { getMonth, makeTimeDisplay } from '../utils/dates';
import {
    submitDocustreamAudio,
    getAppointmentTypes,
    updateDocustream,
} from '../api/docuvet';
import { FORREST } from '../constants/colors';
import {
    useQueryClient,
    useQuery
} from '@tanstack/react-query';
import ButtonSelectList from '../components/ButtonSelectList';
import Loading from '../components/Loading';
import Button from '../components/Button';
import Handlebar from '../components/Handlebar';
import BottomSheet from '@gorhom/bottom-sheet';
import { Portal PortalHost } from '@gorhom/portal';
// import {
//     Stethoscope,
//     ArrowRight
// } from 'phosphor-react-native'
// import PatientSelectModal './components/PatientSelectModal';
// import PatientRow from '../components/PatientRow';


export default function SubmitDocustream({ children }) {
    // const [patientSelectVisible, setPatientSelectVisible] = useState(false);
    // const [patient, setPatient] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const queryClient = useQueryClient();

    const {
        data: appointmentTypesResponse,
        isLoading: appointmentTypesIsLoading,
    } = useQuery({
        queryKey: ['appointmentTypes'],
        queryFn: async () => await getAppointmentTypes(),
    });

    const { data: docustream, isLoading: docustreamIsLoading } = useQuery({
        queryKey: ['submitDocustreamProps'],
        queryFn: async () => await getSubmitDocustreamProps(),
    });

    if (docustreamIsLoading || appointmentTypesIsLoading) {
        return <Loading />;
    }

    const appointmentTypes = appointmentTypesResponse.appointment_types;
    const appointmentTypeButtons = appointmentTypes.map(
        ({ id, title }) => ({
            datum: id,
            text: title,
        }),
        [appointmentTypes]
    );

    const { start_time: startTimeISO } = docustream;
    const startDateTime = new Date(startTimeISO);
    const day = startDateTime.getDate();
    const month = getMonth(startDateTime.getMonth());

    const snapPoints = useMemo(() => ['50%', '75%', '90'], []);
    const bottomSheetRef = useRef(null);

    const handleClosePress = () => bottomSheetRef.current?.close();
    const handleOpenPress = () => bottomSheetRef.current?.snapToIndex(0);

    return (
        <FontLoader>
            <TouchableWithoutFeedback onPress={handleOpenPress}>
                {children}
            </TouchableWithoutFeedback>
            <Portal>
              <BottomSheet snapP oints={snapPoints} ref={bottomSheetRef} enablePanDownToClose={true} index={-1}>
                {(docustreamIsLoading || appointmentTypesIsLoading) && <Loading />}
                {!(docustreamIsLoading || appointmentTypesIsLoading) && (
                  <View
                      style={{
                          flex: 1,
                          paddingHorizontal: 20,
                          alignItems: 'center',
                          justifyContent: 'space-between',
                      }}
                  >
                      <View
                          style={{
                              width: '100%',
                              alignItems: 'center',
                              justifyContent: 'center',
                          }}
                      >
                          <Handlebar rgba={'rgba(0,0,0,0.2)'} />
                          <Text
                              type='Bold'
                              style={{
                                  marginTop: 32,
                                  width: '100%',
                                  textAlign: 'center',
                                  fontSize: 24,
                                  letterSpacing: -0.3,
                              }}
                          >
                What type of DocuStream is this?
                          </Text>
                          <Text
                              type='Medium'
                              style={{
                                  fontSize: 18,
                                  fontWeight: '500',
                                  color: '#413F40',
                                  marginTop: 8,
                                  marginBottom: 16,
                              }}
                          >
                              {`${month.substring(0, 3)} ${day} `}
                              <Text type='Medium' style={{ color: '#6D6C6D', fontWeight: '400' }}>
                  started at
                              </Text>
                              {` ${makeTimeDisplay(new Date(startDateTime))} `}
                          </Text>
                          <ButtonSelectList
                              buttons={appointmentTypeButtons}
                              onSelect={async (appointmentTypeId) => {
                                  setIsSubmitting(true);

                                  const allRecordingData = await getDocustreamRecordings();
                                  const uris = allRecordingData[docustream.id]?.map(({ uri }) => uri);

                                  if (!uris) {
                                      router.push('/error');
                                      return;
                                  }

                                  await updateDocustream({
                                      id: docustream.id,
                                      appointment_type_id: appointmentTypeId,
                                  });
                                  await submitDocustreamAudio(
                                      docustream.id,
                                      uris
                                  );
                                  await removeDocustreamRecordings(docustream.id);
                                  router.back();

                                  await queryClient.invalidateQueries({ queryKey: ['inProgressDocustreams'] });

                                  setIsSubmitting(false);
                              }}
                              style={{
                                  width: '100%',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                              }}
                              buttonStyle={{
                                  marginBottom: 8,
                                  paddingVertical: 16,
                                  borderRadius: 16,
                              }}
                              disabled={isSubmitting}
                          />
                          <Text
                              type='Medium'
                              style={{
                                  marginTop: 16,
                                  fontSize: 16,
                                  textAlign: 'center',
                              }}
                          >
                              <Text
                                  type='Bold'
                                  style={{
                                      fontSize: 16,
                                  }}
                              >
                  Note:{' '}
                              </Text>
                You
                              <Text
                                  type='Medium'
                                  style={{
                                      fontSize: 16,
                                      color: 'red',
                                  }}
                              >
                                  {' '}
                  cannot{' '}
                              </Text>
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
                              flex: 1,
                              paddingHorizontal: 24,
                              paddingVertical: 21,
                              backgroundColor: FORREST,
                              position: 'absolute',
                              bottom: 42,
                              left: 20,
                              right: 20,
                              borderRadius: 300,
                          }}
                          textStyle={{
                              fontSize: 17,
                              fontFamily: 'Satoshi-Bold'
                          }}
                          color={FORREST}
                          text='Nevermind and go back'
                          textColor='white'
                          onPress={() => router.back()}
                      />
                  </View>
                )}
              </BottomSheet>
            </Portal>
            <PortalHost name="submitDocustream" />
        </FontLoader>
    );
}
