// import {
//     View,
//     Text,
//     Pressable,
//     FlatList
// } from 'react-native';
// import {
//     useMemo,
//     useState,
//     useCallback
// } from 'react';
// import {
//     useUpcomingAppointments,
//     usePastAppointments
// } from '../hooks/use-appointments';
// import { useRefresh } from '../hooks/use-refresh';
// import {
//     ArrowsClockwise,
//     Circle,
//     Plus
// } from 'phosphor-react-native';
// import { SEAFOAM } from '../constants/colors';
// import { router } from 'expo-router';
// import {
//     makeDateDisplay,
//     DAYS,
//     getDateOneWeekLater
// } from '../utils/dates';
// import {
//     removeAppointmentDetails
// } from '../utils/async-storage';
// import TopTab from '../components/TopTab';
// import AppointmentCard from '../components/AppointmentCard';
// import Helmet from '../components/Helmet';
// import _ from 'lodash';


// export default function Appointments() {
//     const [loading, setLoading] = useState(true);
//     const {
//         appointments: upcomingAppointments,
//         dateCursor: upcomingDateCursor,
//         fetchMoreAppointments: fetchMoreUpcoming,
//         refreshAppointments: refreshUpcoming,
//     } = useUpcomingAppointments(setLoading);
//     const {
//         appointments: pastAppointments,
//         dateCursor: pastDateCursor,
//         fetchMoreAppointments: fetchMorePast,
//         refreshAppointments: refreshPast,
//     } = usePastAppointments(setLoading);

//     const [activeTab, setActiveTab] = useState('Upcoming');

//     const refreshFunc = useCallback(() => {
//         if (activeTab === 'Upcoming') {
//             refreshUpcoming();
//         } else {
//             refreshPast();
//         }
//     }, [activeTab]);

//     useRefresh(refreshFunc);

//     const appointmentsToShow = useMemo(() => {
//         return activeTab === 'Upcoming' ? upcomingAppointments : pastAppointments;
//     }, [activeTab, upcomingAppointments, pastAppointments]);

//     const groupedAppointments = useMemo(() => {
//         const grouped = _.groupBy(appointmentsToShow, (appointment) => {
//             const startDate = new Date(appointment.start_time);

//             startDate.setHours(0, 0, 0, 0);
//             return startDate;
//         });
//         const groupsArray = Object.keys(grouped).map(key => {
//             return {
//                 date: key,
//                 appointments: grouped[key]
//             };
//         });

//         return _.orderBy(groupsArray, ({ date }) => {
//             const dateObj = new Date(date);

//             return dateObj.getTime();
//         }, activeTab === 'Upcoming' ? 'asc' : 'desc');
//     }, [appointmentsToShow]);

//     const noDataMessage = useMemo(() => {
//         const activeDateCursor = activeTab === 'Upcoming' ? upcomingDateCursor : pastDateCursor;
//         const { dateDisplay } = makeDateDisplay(getDateOneWeekLater(activeDateCursor));

//         return `No appointments found until ${dateDisplay}`;
//     }, [activeTab, upcomingDateCursor, pastDateCursor]);

//     return (
//         <View
//             style={{
//                 flex: 1,
//                 paddingTop: 64,
//                 flexDirection: 'column'
//             }}
//         >
//             <View
//                 style={{
//                     flexDirection: 'column',
//                     paddingHorizontal: 16,
//                 }}
//             >
//                 <Helmet title='Appointments'>
//                     <View style={{
//                         flex: 1,
//                         flexDirection: 'row',
//                         justifyContent: 'space-between',
//                         alignItems: 'center',
//                         paddingLeft: 8
//                     }}>
//                         <Pressable
//                             onPress={() => {
//                                 if (activeTab === 'Upcoming') {
//                                     refreshUpcoming();
//                                 } else {
//                                     refreshPast();
//                                 }
//                             }}
//                         >
//                             <ArrowsClockwise
//                                 size={24}
//                                 color={loading ? '#00000025' : 'black'}
//                             />
//                         </Pressable>
//                         <Pressable
//                             onPress={async () => {
//                                 await removeAppointmentDetails();
//                                 router.push('/editAppointment');
//                             }}
//                         >
//                             <Plus
//                                 size={24}
//                                 color={loading ? '#00000025' : 'black'}
//                             />
//                         </Pressable>
//                     </View>
//                 </Helmet>
//                 <View style={{
//                     flexDirection: 'row',
//                     alignItems: 'bottom',
//                     justifyContent: 'center'
//                 }}
//                 >
//                     <TopTab
//                         onPress={() => setActiveTab('Past')}
//                         active={activeTab === 'Past'}
//                     >
//                         Past
//                     </TopTab>
//                     <TopTab
//                         onPress={() => setActiveTab('Upcoming')}
//                         active={activeTab === 'Upcoming'}
//                     >
//                         Upcoming
//                     </TopTab>
//                 </View>
//             </View>
//             <View
//                 style={{
//                     marginTop: 16,
//                     flex: 1
//                 }}
//             >
//                 {groupedAppointments.length === 0 ? <Pressable
//                     style={{
//                         flex: 1,
//                         justifyContent: 'center',
//                         alignItems: 'center'
//                     }}
//                     onPress={() => {
//                         if (activeTab === 'Upcoming') {
//                             fetchMoreUpcoming();
//                         } else {
//                             fetchMorePast();
//                         }
//                     }}
//                     disabled={loading}
//                 >
//                     <Text style={{
//                         color: loading ? '#00000025' : 'black'
//                     }}>{noDataMessage}</Text>
//                     <Text style={{
//                         color: loading ? '#00000025' : 'black'
//                     }}>Tap to expand range</Text>
//                 </Pressable> : <FlatList
//                     data={groupedAppointments}
//                     renderItem={({ item: day }) => {
//                         const {
//                             date: dateString,
//                             appointments: appointmentsForDay
//                         } = day;
//                         const date = new Date(dateString);
//                         const {
//                             dateDisplay,
//                             isToday
//                         } = makeDateDisplay(date);

//                         return (
//                             <View>
//                                 <View
//                                     style={{
//                                         flexDirection: 'row',
//                                         paddingHorizontal: 16,
//                                         alignItems: 'center',
//                                     }}
//                                 >
//                                     <Circle
//                                         size={16}
//                                         color={isToday ? SEAFOAM : '#7F7A7A'}
//                                         weight='bold'
//                                     />
//                                     <View style={{
//                                         flexDirection: 'row',
//                                         alignItems: 'center',
//                                         marginLeft: 8,
//                                     }}>
//                                         <Text
//                                             style={{
//                                                 fontSize: 24,
//                                                 fontWeight: 'bold',
//                                                 marginRight: 8
//                                             }}
//                                         >
//                                             {dateDisplay}
//                                         </Text>
//                                         <Text
//                                             style={{
//                                                 fontSize: 22,
//                                                 color: '#B1ABA7'
//                                             }}
//                                         >
//                                             {DAYS[date.getDay()]}
//                                         </Text>
//                                     </View>
//                                 </View>
//                                 <View
//                                     style={{
//                                         paddingHorizontal: 32,
//                                     }}
//                                 >
//                                     <FlatList
//                                         data={appointmentsForDay}
//                                         renderItem={({ item: appointment }) => {
//                                             return (
//                                                 <AppointmentCard appointment={appointment} />
//                                             );
//                                         }}
//                                         keyExtractor={item => item.id}
//                                     />
//                                 </View>
//                             </View>
//                         );
//                     }}
//                     keyExtractor={item => item.date}
//                     onEndReached={() => {
//                         if (activeTab === 'Upcoming') {
//                             fetchMoreUpcoming();
//                         } else {
//                             fetchMorePast();
//                         }
//                     }}
//                 />}
//             </View>
//         </View>
//     );
// }
