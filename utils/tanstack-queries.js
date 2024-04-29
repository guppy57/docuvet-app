import {
    getPatients,
    getSpecies
} from '../api/docuvet';
import { sortBy } from 'lodash';

async function patientsQueryFn() {
    console.log('patientsQueryFn');
    const { patients } = await getPatients();

    return sortBy(patients, ['name']);
}

export const patientsQuery = {
    queryKey: ['patientsQuery'],
    queryFn: patientsQueryFn,
};

async function speciesQueryFn() {
    const { species } = await getSpecies();

    return sortBy(species, ['name']);
}

export const speciesQuery = {
    queryKey: ['speciesQuery'],
    queryFn: speciesQueryFn,
};
