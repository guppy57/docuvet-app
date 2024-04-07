import {
    useState,
    useEffect,
    // useCallback
} from 'react';
import { getDocustreams } from '../api/docuvet';
import {
    getDocustreams as getStoredDocustreams,
    setDocustreams as setStoredDocustreams,
} from '../utils/async-storage';
import {
    // getDateOneWeekLater,
    // getDateOneMinuteLater,
    getStartOfDay
} from '../utils/dates';
import _ from 'lodash';
import { IN_PROGRESS } from '../constants/docustream-statuses';

export function useInProgressDocustreams(setLoading) {
    const [docustreams, setDocustreams] = useState([]);
    const [dateCursor, setDateCursor] = useState(getStartOfDay);
    // const [isSetup, setIsSetup] = useState(true);

    // initial fetch
    useEffect(() => {
        setLoading(true);
        getStoredDocustreams().then((storedDocustreams) => {
            if (!storedDocustreams?.length) {
                getDocustreams(
                    // dateCursor.toISOString(),
                    // getDateOneWeekLater(dateCursor).toISOString()
                    null,
                    null,
                    [IN_PROGRESS]
                ).then(({
                    docustreams: moreDocustreams
                }) => {
                    const newDocustreams = _.orderBy(moreDocustreams, ({ start_time }) => {
                        const dateObj = new Date(start_time);

                        return dateObj.getTime();
                    }, 'asc');

                    setDocustreams(newDocustreams);
                    setStoredDocustreams(newDocustreams);
                    setLoading(false);
                });

                return;
            }

            setDocustreams(storedDocustreams);
            // const lastDocustream = storedDocustreams[storedDocustreams.length - 1];
            // setDateCursor(getDateOneMinuteLater(lastDocustream.start_time));
            setLoading(false);
        });
    }, [dateCursor]);
    // }, []);

    // fetch more docustreams when dateCursor is incremented
    // useEffect(() => {
    //     if (isSetup) {
    //         setIsSetup(false);
    //         return;
    //     }

    //     setLoading(true);

    //     const nextDateCursor = getDateOneWeekLater(dateCursor);
    //     getDocustreams(dateCursor.toISOString(), nextDateCursor.toISOString()).then(({
    //         docustreams: moreDocustreams
    //     }) => {
    //         const sortedDocustreams = _.orderBy(moreDocustreams, ({ start_time }) => {
    //             const dateObj = new Date(start_time);

    //             return dateObj.getTime();
    //         }, 'asc');

    //         const newDocustreams = [...docustreams, ...sortedDocustreams];
    //         setDocustreams(newDocustreams);
    //         setStoredDocustreams(newDocustreams);
    //         setLoading(false);
    //     });
    // }, [dateCursor]);

    // const fetchMoreDocustreams = useCallback(() => {
    //     setDateCursor(getDateOneWeekLater(dateCursor));
    // }, [dateCursor]);

    function refreshDocustreams() {
        setStoredDocustreams([]);
        setDocustreams([]);
        setDateCursor(getStartOfDay);
    }

    return {
        docustreams,
        // dateCursor,
        // fetchMoreDocustreams,
        refreshDocustreams,
    };
}
