import React from 'react';
import type { CharacterState } from '../../../../data/wizardConfig';
import { FACTIONS } from '../../../../data/wizardFactions';
import { SKILL_CATEGORIES } from '../../../../data/wizardSkills';
import { ADVANTAGES, DISADVANTAGES, factionTraits, type Trait } from '../../../../data/wizardAdvantages';
import { useCharacterCalculations } from '../../../../hooks/wizard/useCharacterCalculations';
import { WizardSection } from '../../shared/layout/WizardSection';
import './Step4_Advantages.css';

type TraitField = 'advantages' | 'disadvantages' | 'factionAdvantages' | 'factionDisadvantages';
interface StepProps { data: CharacterState; onChange: (updates: Partial<CharacterState>) => void }

export const Step4_Advantages: React.FC<StepProps> = ({ data, onChange }) => {
    const calc = useCharacterCalculations(data);
    const selectedFaction = FACTIONS.find(faction => faction.id === data.faction);
    const changeTrait = (field: TraitField, id: string, value: number) => {
        const traits = { ...data[field] };
        if (value) traits[id] = value; else delete traits[id];
        const updates: Partial<CharacterState> = { [field]: traits };
        if (id === 'genio') updates.geniusSkills = data.geniusSkills.slice(0, value);
        onChange(updates);
    };
    const renderTraits = (traits: Trait[], field: TraitField) => <ul className="traits-selection-list">
        {traits.map(trait => {
            const value = data[field][trait.id] ?? 0;
            const id = `${field}-${trait.id}`;
            return <li key={trait.id} className={`trait-item ${value ? 'active' : ''}`}>
                <div className="trait-info">
                    <label className="trait-name" htmlFor={id}>{trait.name}</label>
                    <p className="trait-description">{trait.description}</p>
                    <small>Libro del jugador, p. {trait.page}</small>
                </div>
                <select id={id} className="wizard-select trait-value" value={value}
                    aria-label={`Puntos de ${trait.name}`}
                    onChange={event => changeTrait(field, trait.id, Number(event.target.value))}>
                    <option value={0}>No adquirir</option>
                    {!trait.costs.includes(value) && value > 0 && <option value={value}>{value} pt — revisar coste</option>}
                    {trait.costs.map(cost => <option key={cost} value={cost}>{cost} {cost === 1 ? 'punto' : 'puntos'}</option>)}
                </select>
            </li>;
        })}
    </ul>;
    const genius = calc.allAdvantages.genio ?? 0;
    return <div className="wizard-step step-advantages">
        <h3>Ventajas y desventajas</h3>
        <p>Hay dos presupuestos distintos: <strong>1 punto de facción</strong> y <strong>3 puntos generales</strong>.
            Cada desventaja compensa ventajas de su propio presupuesto. Ningún rasgo puede superar 3 puntos; algunos tienen un coste fijo.</p>
        <WizardSection title="Rasgos de facción">
            <p>Elige rasgos de {selectedFaction?.name ?? 'tu facción'}. Puedes gastar hasta 3 puntos de ventajas de facción;
                los puntos por encima del primero se compensan con sus desventajas.</p>
            <p className={`points-counter ${calc.points.faction.isValid ? '' : 'error'}`}>
                Ventajas: {calc.points.faction.spent}/3 · Desventajas: {calc.points.faction.disadvantages} · Necesarias: {calc.points.faction.required}
            </p>
            {calc.points.faction.errors.map(error => <p role="alert" key={error}>{error}</p>)}
            {selectedFaction && <div className="advantages-grid">
                <section><h4>Ventajas de facción</h4>{renderTraits(factionTraits(selectedFaction.ventajas), 'factionAdvantages')}</section>
                <section><h4>Desventajas de facción</h4>{renderTraits(factionTraits(selectedFaction.desventajas, true), 'factionDisadvantages')}</section>
            </div>}
        </WizardSection>
        <WizardSection title="Rasgos generales">
            <p>Los 3 puntos generales se suman a lo adquirido por la facción. Para comprar más, elige desventajas generales.</p>
            <p className={`points-counter ${calc.points.advantages.isValid ? '' : 'error'}`}>
                Puntos disponibles: {calc.points.advantages.remaining} · Ventajas: {calc.points.advantages.totalAdvantageLevels} · Desventajas: {calc.points.advantages.totalDisadvantageLevels}
            </p>
            {calc.points.advantages.errors.map(error => <p role="alert" key={error}>{error}</p>)}
            <div className="advantages-grid">
                <section><h4>Ventajas generales</h4>{renderTraits(ADVANTAGES, 'advantages')}</section>
                <section><h4>Desventajas generales</h4>{renderTraits(DISADVANTAGES.filter(trait => !trait.factionOnly), 'disadvantages')}</section>
            </div>
        </WizardSection>
        {genius > 0 && <WizardSection title={`Genio: elige ${genius} habilidades básicas`}>
            <p>Los niveles 2 adicionales deben estar en estas habilidades. El límite total pasa a ser uno por cada 2 puntos de Inteligencia.</p>
            <div className="genius-options">{SKILL_CATEGORIES.map(category => <label key={category.id}>
                <input type="checkbox" checked={data.geniusSkills.includes(category.id)}
                    disabled={!data.geniusSkills.includes(category.id) && data.geniusSkills.length >= genius}
                    onChange={event => onChange({ geniusSkills: event.target.checked ? [...data.geniusSkills, category.id] : data.geniusSkills.filter(id => id !== category.id) })} />
                {category.name}
            </label>)}</div>
        </WizardSection>}
        <p>Indica en las notas qué atributo, contacto, código, fobia o vínculo has elegido cuando el rasgo lo requiera.
            El AJ decide los efectos que dependen de la situación.</p>
    </div>;
};
