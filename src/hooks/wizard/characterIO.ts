import { createCharacter, CREATION_GRADES, type CharacterState } from '../../data/wizardConfig';
import { ADVANTAGES, DISADVANTAGES } from '../../data/wizardAdvantages';
import { FACTIONS } from '../../data/wizardFactions';
import { FRACTALS } from '../../data/wizardFractals';
import { SKILL_CATEGORIES } from '../../data/wizardSkills';
import { APP_VERSIONS } from '../../data/appVersions';

const isRecord = (value: unknown): value is Record<string, unknown> =>
    value !== null && typeof value === 'object' && !Array.isArray(value);
const fractalIds = new Set(Object.keys(FRACTALS));
const aliases: Record<string, string> = { 'Fuerza bruta': 'Proeza de fuerza', Resistir: 'Aguante', 'Vida Social': 'Posición Social' };

/** Importa solo campos conocidos, con límites; nunca mezcla un objeto externo con el estado. */
export function parseCharacterFile(value: unknown): { character: CharacterState; notices: string[] } {
    if (!isRecord(value) || !isRecord(value.attributes)) throw new Error('El archivo no contiene una ficha de personaje reconocible.');
    const character = createCharacter();
    const notices: string[] = [];
    for (const key of ['name', 'concept', 'sex', 'age', 'height', 'rank', 'organization', 'notes'] as const) {
        if (value[key] !== undefined) {
            if (typeof value[key] !== 'string' || value[key].length > (key === 'notes' ? 6000 : 500)) throw new Error(`El campo ${key} no es válido.`);
            character[key] = value[key];
        }
    }
    if (value.grade !== undefined) {
        if (!CREATION_GRADES.some(grade => grade.id === value.grade)) throw new Error('Grado Inicial desconocido.');
        character.grade = value.grade as CharacterState['grade'];
    } else notices.push('Ficha anterior: se ha aplicado el grado Élite. Revisa las ventajas de facción y generales por separado.');
    for (const key of Object.keys(character.attributes) as Array<keyof CharacterState['attributes']>) {
        const level = value.attributes[key] ?? 0;
        if (typeof level !== 'number' || !Number.isInteger(level) || level < 0 || level > (key === 'mutacion' ? 5 : 8)) throw new Error(`Atributo fuera de rango: ${key}.`);
        character.attributes[key] = level;
    }
    if (value.faction !== undefined && value.faction !== null) {
        if (!FACTIONS.some(faction => faction.id === value.faction)) throw new Error('Facción desconocida.');
        character.faction = value.faction as string;
    }
    const skillNames = new Set(SKILL_CATEGORIES.flatMap(category => category.specializations));
    for (const key of ['specializations', 'advantages', 'disadvantages', 'factionAdvantages', 'factionDisadvantages'] as const) {
        if (value[key] === undefined) continue;
        if (!isRecord(value[key])) throw new Error(`El apartado ${key} debe contener una lista de valores.`);
        const known = key === 'specializations' ? skillNames : new Set((key.toLowerCase().includes('disadvantage') ? DISADVANTAGES : ADVANTAGES).map(trait => trait.id));
        for (const [rawId, level] of Object.entries(value[key])) {
            const id = key === 'specializations' ? (aliases[rawId] ?? rawId) : rawId;
            if (!known.has(id)) throw new Error(`La ficha incluye una opción antigua o desconocida: ${rawId}. Consérvala y revisa ese dato con el AJ antes de importarla.`);
            if (typeof level !== 'number' || !Number.isInteger(level) || level < 0 || level > (key === 'specializations' ? 2 : 3)) throw new Error(`Valor fuera de rango en ${rawId}.`);
            if (level > 0) character[key][id] = level;
            if (id !== rawId) notices.push(`${rawId} se ha actualizado a ${id}.`);
        }
    }
    if (value.geniusSkills !== undefined) {
        if (!Array.isArray(value.geniusSkills) || value.geniusSkills.some(id => typeof id !== 'string' || !SKILL_CATEGORIES.some(category => category.id === id))) throw new Error('Las habilidades de Genio no son válidas.');
        character.geniusSkills = [...new Set(value.geniusSkills as string[])];
    }
    if (value.fractals !== undefined) {
        if (!isRecord(value.fractals)) throw new Error('El apartado de fractales no es válido.');
        if (value.fractals.principal !== null && value.fractals.principal !== undefined) {
            if (typeof value.fractals.principal !== 'string' || !fractalIds.has(value.fractals.principal)) throw new Error('Fractal principal desconocido.');
            character.fractals.principal = value.fractals.principal;
        }
        if (value.fractals.levels !== undefined) {
            if (!isRecord(value.fractals.levels)) throw new Error('Los niveles de fractal no son válidos.');
            for (const [id, level] of Object.entries(value.fractals.levels)) {
                if (!fractalIds.has(id) || typeof level !== 'number' || !Number.isInteger(level) || level < 0 || level > 5) throw new Error(`Fractal fuera de rango: ${id}.`);
                character.fractals.levels[id] = level;
            }
        }
        if (value.fractals.opuesto) notices.push('El libro revisado no exige fractal opuesto; se conserva el principal y los niveles.');
    }
    if (character.attributes.mutacion === 0) character.fractals = { principal: null, levels: {} };
    if (character.fractals.principal) character.fractals.levels[character.fractals.principal] = Math.max(1, character.fractals.levels[character.fractals.principal] ?? 0);
    return { character, notices };
}

export const serializeCharacter = (character: CharacterState) => JSON.stringify({
    meta: { version: APP_VERSIONS.WIZARD, generator: 'MUTANT3S Fifth Protocol', schemaVersion: 1 },
    ...character
}, null, 2);

export const characterFilename = (name: string) => `ficha_${name.trim().replace(/[^\p{L}\p{N}_-]+/gu, '_').slice(0, 60) || 'operativo'}`;
