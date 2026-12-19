import { useMemo } from 'react';
import { CREATION_GRADES, type CharacterState } from '../../data/wizardConfig';
import { ADVANTAGES, DISADVANTAGES, factionTraits, traitName } from '../../data/wizardAdvantages';
import { FACTIONS } from '../../data/wizardFactions';
import { FRACTALS } from '../../data/wizardFractals';
import { SKILL_CATEGORIES } from '../../data/wizardSkills';

const fractalIds = new Set(Object.keys(FRACTALS));
const ATTRIBUTE_COSTS = [0, 2, 3, 4, 5, 6, 8, 10, 13];
export const getAttributeCost = (value: number) => ATTRIBUTE_COSTS[value] ?? Number.POSITIVE_INFINITY;
export const getMutationCost = (value: number) => Number.isInteger(value) && value >= 0 && value <= 5 ? value * 2 : Number.POSITIVE_INFINITY;
const sum = (record: Record<string, number>) => Object.values(record).reduce((total, value) => total + value, 0);
const mergeTraits = (general: Record<string, number>, faction: Record<string, number>) => {
    const result = { ...general };
    for (const [id, value] of Object.entries(faction)) result[id] = (result[id] ?? 0) + value;
    return result;
};

/** Reglas de creación del libro del jugador revisado: pp. 10–38 y 92–93. */
export const calculateCharacter = (data: CharacterState) => {
    const grade = CREATION_GRADES.find(item => item.id === data.grade) ?? CREATION_GRADES[5];
    const finalAttributes = { ...data.attributes };
    const { fuerza, destreza, voluntad, percepcion, inteligencia, mutacion } = finalAttributes;
    const allAdvantages = mergeTraits(data.advantages, data.factionAdvantages);
    const allDisadvantages = mergeTraits(data.disadvantages, data.factionDisadvantages);
    const selectedFaction = FACTIONS.find(item => item.id === data.faction);
    const isMutant = mutacion > 0;
    const attributeErrors: string[] = [];
    let totalPointsSpent = 0;
    for (const [key, value] of Object.entries(finalAttributes)) {
        const max = key === 'mutacion' ? 5 : 8;
        if (!Number.isInteger(value) || value < 0 || value > max) attributeErrors.push(`${key}: debe ser un entero entre 0 y ${max}.`);
        totalPointsSpent += key === 'mutacion' ? getMutationCost(value) : getAttributeCost(value);
    }
    const remainingAttributePoints = grade.attributes - totalPointsSpent;
    if (remainingAttributePoints < 0) attributeErrors.push(`Has gastado ${-remainingAttributePoints} puntos de atributos de más.`);

    const basicLethality = fuerza <= 3 ? 9 - fuerza : fuerza <= 6 ? 5 : 4;
    const combatTraining = allAdvantages.entrenamiento_combate ? 1 : 0;
    const advancedTraining = Boolean(allAdvantages.entrenamiento_combate_avanzado);
    const quickReflexes = allAdvantages.reflejos_rapidos ? 1 : 0;
    const secondaryAttributes = {
        bioTolerancia: isMutant ? mutacion + Math.max(0, voluntad - 4) + Math.max(0, fuerza - 4) + (allAdvantages.resistencia_bioenergetica ?? 0) : 0,
        defensa: (data.specializations.Esquiva ?? 0) + quickReflexes,
        iniciativa: percepcion + Math.max(0, destreza - 4) + Math.max(0, inteligencia - 4) + quickReflexes * 2 + (advancedTraining ? 1 : 0),
        letalidad: basicLethality,
        letalidadDesarmado: basicLethality - combatTraining - (advancedTraining ? (data.specializations.Pelea ?? 0) : 0) - (allAdvantages.punos_de_acero ? 1 : 0),
        letalidadArmasCC: basicLethality - combatTraining - (advancedTraining ? (data.specializations['Armas C/C'] ?? 0) : 0),
        orgullo: 3 + Object.values(finalAttributes).reduce((total, value) => total + Math.max(0, value - 4), 0),
        resistencia: fuerza + Math.max(0, voluntad - 5) + 2 * (allAdvantages.corpulento ?? 0)
    };

    const specErrors: string[] = [];
    const knownSkills = new Set(SKILL_CATEGORIES.flatMap(category => category.specializations));
    let totalSpecPointsSpent = 0;
    let currentLevel2Count = 0;
    let outsideGeniusLevel2Count = 0;
    const genius = allAdvantages.genio ?? 0;
    const geniusCategories = SKILL_CATEGORIES.filter(category => data.geniusSkills.includes(category.id));
    const geniusSpecializations = new Set(geniusCategories.flatMap(category => category.specializations));
    for (const [name, level] of Object.entries(data.specializations)) {
        if (!knownSkills.has(name) || ![0, 1, 2].includes(level)) specErrors.push(`Especialización no válida: ${name}.`);
        totalSpecPointsSpent += level === 2 ? 3 : level;
        if (level === 2) {
            currentLevel2Count++;
            if (!geniusSpecializations.has(name)) outsideGeniusLevel2Count++;
        }
    }
    const baseLevel2Allowed = Math.floor(inteligencia / 3);
    const maxLevel2Allowed = genius > 0 ? Math.floor(inteligencia / 2) : baseLevel2Allowed;
    if (genius > 0 && geniusCategories.length !== genius) specErrors.push(`Genio: elige ${genius} habilidades básicas en Ventajas.`);
    if (currentLevel2Count > maxLevel2Allowed) specErrors.push(`Solo puedes tener ${maxLevel2Allowed} especializaciones a nivel 2.`);
    if (genius > 0 && outsideGeniusLevel2Count > baseLevel2Allowed) specErrors.push('Las especializaciones adicionales a nivel 2 de Genio deben pertenecer a sus habilidades elegidas.');
    const remainingSpecPoints = grade.specializations - totalSpecPointsSpent;
    if (remainingSpecPoints < 0) specErrors.push(`Has gastado ${-remainingSpecPoints} puntos de especialización de más.`);

    const advantageErrors: string[] = [];
    const factionErrors: string[] = [];
    if (!selectedFaction) factionErrors.push('Elige una facción.');
    const allowedFactionAdvantages = new Set(factionTraits(selectedFaction?.ventajas ?? []).map(item => item.id));
    const allowedFactionDisadvantages = new Set(factionTraits(selectedFaction?.desventajas ?? [], true).map(item => item.id));
    for (const [field, allowed] of [[data.factionAdvantages, allowedFactionAdvantages], [data.factionDisadvantages, allowedFactionDisadvantages]] as const) {
        for (const [id, value] of Object.entries(field)) if (value > 0 && !allowed.has(id)) factionErrors.push(`El rasgo ${id} no pertenece a esta facción.`);
    }
    for (const [record, catalogue] of [[allAdvantages, ADVANTAGES], [allDisadvantages, DISADVANTAGES]] as const) {
        for (const [id, value] of Object.entries(record)) {
            const trait = catalogue.find(item => item.id === id);
            if (!trait || (value !== 0 && !trait.costs.includes(value))) advantageErrors.push(`Coste no válido para ${trait?.name ?? id}: ${value}.`);
        }
    }
    if (advancedTraining && !combatTraining) advantageErrors.push('Entrenamiento de combate avanzado requiere Entrenamiento de combate.');
    if (allAdvantages.resistencia_bioenergetica && !isMutant) advantageErrors.push('Resistencia bioenergética requiere un personaje mutante.');
    const generalSpent = sum(data.advantages);
    const generalDisadvantages = sum(data.disadvantages);
    const generalRemaining = 3 + generalDisadvantages - generalSpent;
    if (generalRemaining < 0) advantageErrors.push(`Faltan ${-generalRemaining} puntos de desventajas generales para compensar las ventajas.`);
    const factionSpent = sum(data.factionAdvantages);
    const factionDisadvantages = sum(data.factionDisadvantages);
    const factionRequired = Math.max(0, factionSpent - 1);
    if (factionSpent > 3) factionErrors.push('Las ventajas de facción no pueden superar 3 puntos.');
    if (factionDisadvantages < factionRequired) factionErrors.push(`Faltan ${factionRequired - factionDisadvantages} puntos de desventajas de facción.`);

    const fractalErrors: string[] = [];
    const { principal, levels } = data.fractals;
    const effectiveFractals: Record<string, number> = Object.fromEntries(Object.keys(FRACTALS).map(id => [id, isMutant ? (levels[id] ?? 0) : 0]));
    if (isMutant && principal && fractalIds.has(principal)) effectiveFractals[principal] = Math.max(1, effectiveFractals[principal]);
    const principalLevel = principal ? (effectiveFractals[principal] ?? 0) : 0;
    let totalFractalPointsSpent = 0;
    if (isMutant) {
        if (!principal || !fractalIds.has(principal)) fractalErrors.push('Elige un fractal principal.');
        for (const [id, level] of Object.entries(effectiveFractals)) {
            if (!Number.isInteger(level) || level < 0 || level > 5) fractalErrors.push(`${FRACTALS[id].name}: el nivel debe estar entre 0 y 5.`);
            if (id !== principal && level > principalLevel) fractalErrors.push(`${FRACTALS[id].name} no puede superar al fractal principal.`);
            totalFractalPointsSpent += id === principal ? Math.max(0, level - 1) : level;
        }
        if (totalFractalPointsSpent > 4) fractalErrors.push('Solo hay 4 puntos de fractal, además del nivel gratuito del principal.');
    }
    const errors = [...attributeErrors, ...factionErrors, ...specErrors, ...advantageErrors, ...fractalErrors];
    const warnings: string[] = [];
    if (remainingAttributePoints > 0) warnings.push(`Quedan ${remainingAttributePoints} puntos de atributos.`);
    if (remainingSpecPoints > 0) warnings.push(`Quedan ${remainingSpecPoints} puntos de especialización.`);
    if (generalRemaining > 0) warnings.push(`Quedan ${generalRemaining} puntos de ventajas generales.`);
    if (factionSpent === 0) warnings.push('Aún no has usado el punto gratuito de ventaja de facción.');
    if (isMutant && totalFractalPointsSpent < 4) warnings.push(`Quedan ${4 - totalFractalPointsSpent} puntos de fractal.`);
    return {
        grade, finalAttributes, secondaryAttributes, allAdvantages, allDisadvantages, effectiveFractals,
        points: {
            attributes: { spent: totalPointsSpent, remaining: remainingAttributePoints, max: grade.attributes, isValid: attributeErrors.length === 0, errors: attributeErrors },
            faction: { spent: factionSpent, disadvantages: factionDisadvantages, required: factionRequired, max: 3, isValid: factionErrors.length === 0, errors: factionErrors },
            specializations: { spent: totalSpecPointsSpent, remaining: remainingSpecPoints, max: grade.specializations, currentLevel2Count, maxLevel2Allowed, baseLevel2Allowed, outsideGeniusLevel2Count, isValid: specErrors.length === 0, errors: specErrors },
            advantages: { totalAdvantageLevels: generalSpent, totalDisadvantageLevels: generalDisadvantages, remaining: generalRemaining, max: 3, isValid: advantageErrors.length === 0 && factionErrors.length === 0, errors: advantageErrors },
            fractals: { spent: totalFractalPointsSpent, remaining: isMutant ? 4 - totalFractalPointsSpent : 0, max: 4, isValid: fractalErrors.length === 0, errors: fractalErrors }
        },
        validation: { errors, warnings, isValid: errors.length === 0 },
        traitName
    };
};
export type CharacterCalculations = ReturnType<typeof calculateCharacter>;
export const useCharacterCalculations = (data: CharacterState) => useMemo(() => calculateCharacter(data), [data]);
