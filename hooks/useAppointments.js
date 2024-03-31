import {
    useState,
    useEffect,
    useCallback,
    useMemo
} from "react";
import {
    getAppointments as getStoredAppointments,
    setAppointments as setStoredAppointments,
    getAppointmentsMaxDate,
    setAppointmentsMaxDate,
    getAppointmentMinDate,
    setAppointmentMinDate,
    removeAppointmentsMaxDate,
} from "../utils/async-storage";
import { getCurrentVetAppointments } from '../api/docuvet';
import {
    makeDateDisplay,
    getDateOneMinuteBefore,
    getDateOneMinuteLater,
    getDateOneWeekAgo,
    getDateOneWeekLater,
    getStartOfDay,
} from '../utils/dates';
import _ from 'lodash';

export function useUpcomingAppointments(setLoading) {
    const [appointments, setAppointments] = useState([]);
    const [dateCursor, setDateCursor] = useState(getStartOfDay);
    const [maxStartTime, setMaxStartTime] = useState(null);
    const [isSetup, setIsSetup] = useState(true);

    // initial fetch
    useEffect(() => {
        setLoading(true);
        getStoredAppointments().then((storedAppointments) => {
            if (!storedAppointments?.length) {
                getCurrentVetAppointments(
                    dateCursor.toISOString(),
                    getDateOneWeekLater(dateCursor).toISOString()
                ).then(({
                    appointments: moreAppointments,
                    max_start_time
                }) => {
                    const sortedAppointments = _.orderBy(moreAppointments, ({ start_time }) => {
                        const dateObj = new Date(start_time);

                        return dateObj.getTime();
                    }, 'asc');

                    setAppointments(sortedAppointments);
                    setStoredAppointments(sortedAppointments);
                    setMaxStartTime(new Date(max_start_time));
                    setAppointmentsMaxDate(max_start_time);
                    setLoading(false);
                });

                return;
            }

            setAppointments(storedAppointments);
            const lastAppointment = storedAppointments[storedAppointments.length - 1];
            setDateCursor(getDateOneMinuteLater(lastAppointment.start_time));
            getAppointmentsMaxDate().then((max) => setMaxStartTime(max));
            setLoading(false);
        });
    }, []);

    // fetch more appointments when dateCursor is incremented
    useEffect(() => {
        if (isSetup) {
            setIsSetup(false);
            return;
        }

        if (maxStartTime && maxStartTime.getTime() < dateCursor.getTime()) {
            return;
        }

        setLoading(true);

        const nextDateCursor = getDateOneWeekLater(dateCursor);
        getCurrentVetAppointments(dateCursor.toISOString(), nextDateCursor.toISOString()).then(({
            appointments: moreAppointments,
            max_start_time
        }) => {
            console.log('moreAppointments', moreAppointments);
            const sortedAppointments = _.orderBy(moreAppointments, ({ start_time }) => {
                const dateObj = new Date(start_time);

                return dateObj.getTime();
            }, 'asc');

            const newAppointments = [...appointments, ...sortedAppointments];
            setAppointments(newAppointments);
            setStoredAppointments(newAppointments);
            setMaxStartTime(new Date(max_start_time));
            setAppointmentsMaxDate(max_start_time);
            setLoading(false);
        });
    }, [dateCursor]);

    function fetchMoreAppointments() {
        setDateCursor(getDateOneWeekLater(dateCursor));
    }

    function refreshAppointments() {
        setStoredAppointments([]);
        setAppointments([]);
        setMaxStartTime(null);
        setDateCursor(getStartOfDay);
    }

    return {
        appointments,
        dateCursor,
        fetchMoreAppointments,
        refreshAppointments,
    };
}

export function usePastAppointments() {
    const [appointments, setAppointments] = useState([]);
    const [dateCursor, setDateCursor] = useState(getStartOfDay);
    const [minStartTime, setMinStartTime] = useState(null);
    const [isSetup, setIsSetup] = useState(true);

    // TODO: implement

    return {}
}