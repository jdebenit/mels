export const STEPS = [
    { id: 'attributes', name: 'Atributos' },
    { id: 'faction', name: 'Facción' },
    { id: 'specializations', name: 'Especializaciones' },
    { id: 'advantages', name: 'Ventajas y desventajas' },
    { id: 'fractals', name: 'Fractales' },
    { id: 'details', name: 'Datos y resumen' }
];

// Libro del jugador revisado, pp. 12 y 25. El AJ elige el grado de la campaña.
export const CREATION_GRADES = [
    { id: 'civil', name: 'Civil', attributes: 18, specializations: 1 },
    { id: 'novato', name: 'Novato', attributes: 24, specializations: 3 },
    { id: 'operativo', name: 'Operativo', attributes: 30, specializations: 6 },
    { id: 'veterano', name: 'Veterano', attributes: 36, specializations: 9 },
    { id: 'especialista', name: 'Especialista', attributes: 42, specializations: 12 },
    { id: 'elite', name: 'Élite', attributes: 48, specializations: 15 },
    { id: 'primera_linea', name: 'Primera línea', attributes: 54, specializations: 18 },
    { id: 'leyenda', name: 'Leyenda', attributes: 60, specializations: 21 }
] as const;
export type CreationGrade = typeof CREATION_GRADES[number]['id'];

export const initialCharacterState = {
    name: '', concept: '', sex: '', age: '', height: '', rank: '', organization: '', notes: '',
    grade: 'elite' as CreationGrade,
    attributes: { fuerza: 0, destreza: 0, carisma: 0, inteligencia: 0, percepcion: 0, voluntad: 0, mutacion: 0 },
    faction: null as string | null,
    specializations: {} as Record<string, number>,
    advantages: {} as Record<string, number>,
    disadvantages: {} as Record<string, number>,
    factionAdvantages: {} as Record<string, number>,
    factionDisadvantages: {} as Record<string, number>,
    geniusSkills: [] as string[],
    fractals: { principal: null as string | null, levels: {} as Record<string, number> }
};
export const createCharacter = () => structuredClone(initialCharacterState);
export type Attributes = typeof initialCharacterState.attributes;
export type CharacterState = typeof initialCharacterState;
