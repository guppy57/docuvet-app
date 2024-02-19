import {
    View,
    Text,
    Pressable,
    FlatList
} from 'react-native';
import { getAppointments } from '../../api/docuvet';
import AppointmentCard from '../../components/AppointmentCard';
import { useEffect, useState, useMemo } from 'react';
import {
    UserCircle,
    ArrowsClockwise,
    Circle
} from 'phosphor-react-native';
import TopTab from '../../components/TopTab';
import { SEAFOAM } from '../../constants/colors';
import { router, useLocalSearchParams } from 'expo-router';
import { setItem } from '../../utils/async-storage';
import { makeDateDisplay } from '../../utils/dates';
import _ from 'lodash';

function getDateOneWeekAgo(prevDate) {
    const date = prevDate ? new Date(prevDate) : new Date();
    date.setDate(date.getDate() - 7);
    date.setHours(0, 0, 0, 0);
    return date;
}

function getDateOneWeekLater(prevDate) {
    const date = prevDate ? new Date(prevDate) : new Date();
    date.setDate(date.getDate() + 7);
    date.setHours(23, 59, 59, 999);
    return date;
}

function getDateOneMinuteLater(prevDate) {
    const date = prevDate ? new Date(prevDate) : new Date();
    date.setMinutes(date.getMinutes() + 1);
    return date;
}

function getDateOneMinuteBefore(prevDate) {
    const date = prevDate ? new Date(prevDate) : new Date();
    date.setMinutes(date.getMinutes() - 1);
    return date;
}

function getStartOfDay() {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function Appointments() {
    const [appointments, setAppointments] = useState([]);

    // dates used for fetching
    const [startDate, setStartDate] = useState(getDateOneWeekAgo);
    const [endDate, setEndDate] = useState(getDateOneWeekLater);

    // keep track of the range of dates we've fetched
    const [minFetchedStartTime, setMinFetchedStartTime] = useState(getDateOneWeekAgo);
    const [maxFetchedStartTime, setMaxFetchedStartTime] = useState(getDateOneWeekLater);

    // dates to know when to stop "paginating"
    const [minStartTime, setMinStartTime] = useState();
    const [maxStartTime, setMaxStartTime] = useState();

    // TODO: refactor tabs to separate components to simplify fetching/infinte scroll logic
    const [activeTabOnLastFetch, setActiveTabOnLastFetch] = useState('Upcoming');
    const [activeTab, setActiveTab] = useState('Upcoming');

    const [loading, setLoading] = useState(true);

    function refreshAppointments() {
        setAppointments([]);
        setStartDate(getDateOneWeekAgo());
        setEndDate(getDateOneWeekLater());
        setMinFetchedStartTime(getDateOneWeekAgo());
        setMaxFetchedStartTime(getDateOneWeekLater());
        setMinStartTime(null);
        setMaxStartTime(null);
        setActiveTabOnLastFetch('Upcoming');
        setActiveTab('Upcoming');
    }

    const {refresh} = useLocalSearchParams();

    useEffect(() => {
        if (refresh) {
            refreshAppointments();
            router.setParams({refresh: false});
        }
    }, [refresh]);

    function fetchAppointments(start, end) {
        setLoading(true);
        getAppointments(start.toISOString(), end.toISOString()).then(res => {
            if (res.appointments.length === 0) {
                if (activeTab === 'Upcoming' && start <= new Date(res.max_start_time)) {
                    fetchAppointments(getDateOneWeekLater(start), getDateOneWeekLater(end));
                    return;
                }
                
                if (activeTab === 'Past' && end >= new Date(res.min_start_time)) {
                    fetchAppointments(getDateOneWeekAgo(start), getDateOneWeekAgo(end));
                    return;
                }

                setLoading(false);

                return;
            };

            res.appointments.forEach((appointment) => {
                appointment.start_time = new Date(appointment.start_time);
                appointment.end_time = new Date(appointment.end_time);
            });

            setAppointments(prev => [...prev, ...res.appointments]);

            if (start < minStartTime) setMinFetchedStartTime(start);
            if (end > maxStartTime) setMaxFetchedStartTime(end);

            setMinStartTime(new Date(res.min_start_time));
            setMaxStartTime(new Date(res.max_start_time));

            setActiveTabOnLastFetch(activeTab);

            setLoading(false);
        });
    }

    useEffect(() => {
        fetchAppointments(startDate, endDate);
    }, [startDate, endDate]);

    async function getLaterAppointments() {
        if (maxFetchedStartTime >= maxStartTime) return;

        // if the active tab has changed since the last fetch, reset dates to the other side of the window
        if (activeTabOnLastFetch !== activeTab) {
            setStartDate(getDateOneMinuteLater(maxFetchedStartTime));
            setEndDate(getDateOneWeekLater(maxFetchedStartTime));
        } else {
            // otherwise just increment the dates by a week
            setStartDate(getDateOneMinuteLater(endDate));
            setEndDate(getDateOneWeekLater(endDate));
        }
    }

    async function getEarlierAppointments() {
        if (minFetchedStartTime <= minStartTime) {
            return;
        }

        if (activeTabOnLastFetch !== activeTab) {
            setEndDate(getDateOneMinuteBefore(minFetchedStartTime));
            setStartDate(getDateOneWeekAgo(minFetchedStartTime));
        } else {
            setEndDate(getDateOneMinuteBefore(startDate));
            setStartDate(getDateOneWeekAgo(startDate));
        }
    }

    const filteredAppointments = useMemo(() => {
        const cutoff = getStartOfDay();
        return appointments.filter(appointment => {
            return activeTab === 'Upcoming' ? appointment.start_time >= cutoff : appointment.start_time < cutoff;
        });;
    }, [appointments, activeTab]);

    const groupedAppointments = useMemo(() => {
        const grouped = _.groupBy(filteredAppointments, (appointment) => {
            const startDate = new Date(appointment.start_time);
            
            startDate.setHours(0, 0, 0, 0);
            return startDate;
        });
        const groupsArray = Object.keys(grouped).map(key => {
            return {
                date: key,
                appointments: _.orderBy(grouped[key], ({start_time}) => {
                    const dateObj = new Date(start_time);
        
                    return dateObj.getTime();
                }, 'asc')
            };
        });

        return _.orderBy(groupsArray, ({date}) => {
            const dateObj = new Date(date);

            return dateObj.getTime();
        }, activeTab === 'Upcoming' ? 'asc' : 'desc');
    }, [filteredAppointments]);

    function fetchMore() {
        if (activeTab === 'Upcoming') {
            getLaterAppointments();
        } else {
            getEarlierAppointments();
        }
    }

    return (
        <View
            style={{
                flex: 1,
                paddingTop: 68,
                flexDirection: 'column'
            }}
        >
            <View
                style={{
                    flex: 1,
                    flexDirection: 'column',
                    paddingHorizontal: 16,
                    borderBottomWidth: 1,
                    borderBottomColor: '#EDEDED',

                }}
            >
                <View style={{
                        flex: 2,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}
                >
                    <View style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                    }}>
                        <UserCircle size={36} />
                        <Text
                            style={{
                                fontSize: 28,
                                marginLeft: 8,
                            }}
                        >
                            Appointments
                        </Text>
                    </View>
                    <Pressable
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                        }}
                        onPress={refreshAppointments}
                    >
                        <Text style={{
                            fontSize: 16,
                            marginRight: 4,
                            color: loading ? '#00000025' : 'black'
                        }}>Refresh</Text>
                        <ArrowsClockwise
                            size={20}
                            color={loading ? '#00000025' : 'black'}
                        />
                    </Pressable>
                </View>
                <View style={{
                        flex: 1,
                        flexDirection: 'row',
                        alignItems: 'bottom',
                        justifyContent: 'center'
                    }}
                >
                    <TopTab
                        onPress={() => setActiveTab('Past')}
                        active={activeTab === 'Past'}
                    >
                        Past
                    </TopTab>
                    <TopTab
                        onPress={() => setActiveTab('Upcoming')}
                        active={activeTab === 'Upcoming'}
                    >
                        Upcoming
                    </TopTab>
                </View>
            </View>
            <View
                style={{
                    marginTop: 16,
                    flex: 5,
                }}
            >
                {groupedAppointments.length === 0 ? <Pressable
                    style={{
                        flex: 1,
                        justifyContent: 'center',
                        alignItems: 'center'
                    }}
                    onPress={fetchMore}
                    disabled={loading}
                >
                    <Text style={{
                        color: loading ? '#00000025' : 'black'
                    }}>No appointments found until {makeDateDisplay(activeTab === 'Upcoming' ? maxFetchedStartTime : minFetchedStartTime).dateDisplay}</Text>
                    <Text style={{
                        color: loading ? '#00000025' : 'black'
                    }}>Tap to expand range</Text>
                </Pressable> : <FlatList
                    data={groupedAppointments}
                    renderItem={({item: day}) => {
                        const {
                            date: dateString,
                            appointments: appointmentsForDay
                        } = day;
                        const date = new Date(dateString);
                        const {
                            dateDisplay,
                            isToday
                        } = makeDateDisplay(date);

                        return (
                            <View>
                                <View
                                    style={{
                                        flexDirection: 'row',
                                        paddingHorizontal: 16,
                                        alignItems: 'center',
                                    }}
                                >
                                    <Circle
                                        size={16}
                                        color={isToday ? SEAFOAM : '#7F7A7A'}
                                        weight='bold'
                                    />
                                    <View style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        marginLeft: 8,
                                    }}>
                                        <Text
                                            style={{
                                                fontSize: 24,
                                                fontWeight: 'bold',
                                                marginRight: 8
                                            }}
                                        >
                                            {dateDisplay}
                                        </Text>
                                        <Text
                                            style={{
                                                fontSize: 22,
                                                color: '#B1ABA7'
                                            }}
                                        >
                                            {DAYS[date.getDay()]}
                                        </Text>
                                    </View>
                                </View>
                                <View
                                    style={{
                                        paddingHorizontal: 32,
                                    }}
                                >
                                    <FlatList
                                        data={appointmentsForDay}
                                        renderItem={({item: appointment}) => {
                                            return (
                                                <AppointmentCard appointment={appointment} />
                                            );
                                        }}
                                        keyExtractor={item => item.id}
                                    />
                                </View>
                            </View>
                        )
                    }}
                    keyExtractor={item => item.date}
                    onEndReached={fetchMore}
                />}
            </View>
        </View>
    );
}
