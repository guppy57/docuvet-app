import {
    useState,
    useEffect,
    useCallback,
    useMemo
} from "react";
import {
    getUpcomingAppointments as getStoredUpcomingAppointments,
    setUpcomingAppointments as setStoredUpcomingAppointments,
    getPastAppointments as getStoredPastAppointments,
    setPastAppointments as setStoredPastAppointments,
    getAppointmentsMaxDate,
    setAppointmentsMaxDate,
    getAppointmentsMinDate,
    setAppointmentsMinDate,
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
        getStoredUpcomingAppointments().then((storedAppointments) => {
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
                    setStoredUpcomingAppointments(sortedAppointments);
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

        if (maxStartTime && new Date(maxStartTime).getTime() < dateCursor.getTime()) {
            return;
        }

        setLoading(true);

        const nextDateCursor = getDateOneWeekLater(dateCursor);
        getCurrentVetAppointments(dateCursor.toISOString(), nextDateCursor.toISOString()).then(({
            appointments: moreAppointments,
            max_start_time
        }) => {
            const sortedAppointments = _.orderBy(moreAppointments, ({ start_time }) => {
                const dateObj = new Date(start_time);

                return dateObj.getTime();
            }, 'asc');

            const newAppointments = [...appointments, ...sortedAppointments];
            setAppointments(newAppointments);
            setStoredUpcomingAppointments(newAppointments);
            setMaxStartTime(new Date(max_start_time));
            setAppointmentsMaxDate(max_start_time);
            setLoading(false);
        });
    }, [dateCursor]);

    function fetchMoreAppointments() {
        setDateCursor(getDateOneWeekLater(dateCursor));
    }

    function refreshAppointments() {
        setStoredUpcomingAppointments([]);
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

export function usePastAppointments(setLoading) {
    const [appointments, setAppointments] = useState([]);
    const [dateCursor, setDateCursor] = useState(getDateOneMinuteBefore(getStartOfDay()));
    const [minStartTime, setMinStartTime] = useState(null);
    const [isSetup, setIsSetup] = useState(true);

    // initial fetch
    useEffect(() => {
        setLoading(true);
        getStoredPastAppointments().then((storedAppointments) => {
            if (!storedAppointments?.length) {
                getCurrentVetAppointments(
                    getDateOneWeekAgo(dateCursor).toISOString(),
                    dateCursor.toISOString()
                ).then(({
                    appointments: moreAppointments,
                    min_start_time
                }) => {
                    const sortedAppointments = _.orderBy(moreAppointments, ({ start_time }) => {
                        const dateObj = new Date(start_time);

                        return dateObj.getTime();
                    }, 'desc');

                    setAppointments(sortedAppointments);
                    setStoredPastAppointments(sortedAppointments);
                    setMinStartTime(new Date(min_start_time));
                    setAppointmentsMinDate(min_start_time);
                    setLoading(false);
                });

                return;
            }

            setAppointments(storedAppointments);
            const lastAppointment = storedAppointments[storedAppointments.length - 1];
            setDateCursor(getDateOneMinuteBefore(lastAppointment.start_time));
            getAppointmentsMinDate().then((max) => setMinStartTime(max));
            setLoading(false);
        });
    }, []);

    // fetch more appointments when dateCursor is decremented
    useEffect(() => {
        if (isSetup) {
            setIsSetup(false);
            return;
        }

        if (minStartTime && new Date(minStartTime).getTime() > dateCursor.getTime()) {
            return;
        }

        setLoading(true);

        const nextDateCursor = getDateOneWeekAgo(dateCursor);
        getCurrentVetAppointments(nextDateCursor.toISOString(), dateCursor.toISOString()).then(({
            appointments: moreAppointments,
            min_start_time
        }) => {
            const sortedAppointments = _.orderBy(moreAppointments, ({ start_time }) => {
                const dateObj = new Date(start_time);

                return dateObj.getTime();
            }, 'desc');

            const newAppointments = [...appointments, ...sortedAppointments];
            setAppointments(newAppointments);
            setStoredPastAppointments(newAppointments);
            setMinStartTime(new Date(min_start_time));
            setAppointmentsMinDate(min_start_time);
            setLoading(false);
        });
    }, [dateCursor]);

    function fetchMoreAppointments() {
        setDateCursor(getDateOneWeekAgo(dateCursor));
    }

    function refreshAppointments() {
        setStoredPastAppointments([]);
        setAppointments([]);
        setMinStartTime(null);
        setDateCursor(getDateOneMinuteBefore(getStartOfDay()));
    }

    return {
        appointments,
        dateCursor,
        fetchMoreAppointments,
        refreshAppointments,
    };
}