import React from 'react';
import type { CharacterState } from '../../../../data/wizardConfig';
import { FACTIONS } from '../../../../data/wizardFactions';
import { FRACTALS } from '../../../../data/wizardFractals';
import { traitName } from '../../../../data/wizardAdvantages';
import { useCharacterCalculations } from '../../../../hooks/wizard/useCharacterCalculations';
import { WizardSection } from '../../shared/layout/WizardSection';
import './Step6_Details.css';

interface StepProps { data: CharacterState; onChange: (updates: Partial<CharacterState>) => void }
export const Step6_Details: React.FC<StepProps> = ({ data, onChange }) => {
    const calc = useCharacterCalculations(data);
    const fields = [
        ['name', 'Nombre o alias', 'Nombre del personaje'], ['sex', 'Sexo', 'Opcional'],
        ['age', 'Edad', 'Edad del personaje'], ['height', 'Altura', 'Opcional'],
        ['rank', 'Rango', 'Dentro de su organización'], ['organization', 'Organización', 'Organización o departamento'],
        ['concept', 'Concepto', 'Quién es y qué busca']
    ] as const;
    return <div className="wizard-step step-details">
        <h3>Datos y resumen</h3>
        <p>Estos datos describen a tu personaje. El generador trabaja en tu navegador; guarda el JSON para continuar en otra sesión.</p>
        <WizardSection title="Identificación">
            <div className="details-grid">{fields.map(([field, label, placeholder]) => <div className="wizard-field" key={field}>
                <label htmlFor={`character-${field}`}>{label}</label>
                <input id={`character-${field}`} className="wizard-input" type="text" maxLength={500} placeholder={placeholder}
                    value={data[field]} onChange={event => onChange({ [field]: event.target.value })} />
            </div>)}</div>
            <div className="wizard-field">
                <label htmlFor="character-notes">Notas: contactos, atributos de ventajas, código, fobias, idiomas y trasfondo</label>
                <textarea id="character-notes" className="wizard-input" maxLength={6000} value={data.notes}
                    onChange={event => onChange({ notes: event.target.value })} />
            </div>
        </WizardSection>
        <WizardSection title="Comprobación de reglas">
            {calc.validation.errors.length > 0 ? <div className="wizard-error" role="alert">
                <p>Corrige estos puntos antes de descargar el PDF:</p><ul>{calc.validation.errors.map(message => <li key={message}>{message}</li>)}</ul>
            </div> : <p>No se han detectado errores en los valores y presupuestos de creación.</p>}
            {calc.validation.warnings.length > 0 && <div className="wizard-notice"><p>Puedes seguir repartiendo puntos:</p>
                <ul>{calc.validation.warnings.map(message => <li key={message}>{message}</li>)}</ul></div>}
            <p>Grado: <strong>{calc.grade.name}</strong> · Facción: <strong>{FACTIONS.find(faction => faction.id === data.faction)?.name ?? 'Pendiente'}</strong></p>
            <table><caption>Atributos del personaje</caption><tbody>
                {Object.entries(data.attributes).map(([name, value]) => <tr key={name}><th scope="row">{name}</th><td>{value}</td></tr>)}
                <tr><th scope="row">Iniciativa</th><td>{calc.secondaryAttributes.iniciativa}</td></tr>
                <tr><th scope="row">Defensa</th><td>{calc.secondaryAttributes.defensa}</td></tr>
                <tr><th scope="row">Resistencia</th><td>{calc.secondaryAttributes.resistencia}</td></tr>
                <tr><th scope="row">Orgullo</th><td>{calc.secondaryAttributes.orgullo}</td></tr>
                <tr><th scope="row">Letalidad básica / desarmado</th><td>{calc.secondaryAttributes.letalidad} / {calc.secondaryAttributes.letalidadDesarmado}</td></tr>
                {data.attributes.mutacion > 0 && <tr><th scope="row">BioTolerancia</th><td>{calc.secondaryAttributes.bioTolerancia}</td></tr>}
            </tbody></table>
            <h4>Especializaciones</h4>
            <p>{Object.entries(data.specializations).map(([name, level]) => `${name} ${level}`).join(' · ') || 'Sin asignar'}</p>
            <h4>Ventajas</h4><p>{Object.entries(calc.allAdvantages).map(([id, points]) => `${traitName(id)} (${points} pt)`).join(' · ') || 'Sin asignar'}</p>
            <h4>Desventajas</h4><p>{Object.entries(calc.allDisadvantages).map(([id, points]) => `${traitName(id, true)} (${points} pt)`).join(' · ') || 'Ninguna'}</p>
            {data.attributes.mutacion > 0 && <><h4>Fractales</h4>
                <p>{Object.entries(calc.effectiveFractals).map(([id, level]) => `${FRACTALS[id].name} ${level}${id === data.fractals.principal ? ' (principal)' : ''}`).join(' · ')}</p></>}
            <p>Revisa con tu AJ los detalles narrativos, el equipo y los efectos que dependan de una situación concreta.
                El PDF incluye una hoja adicional con el resumen completo, además de la ficha editable.</p>
        </WizardSection>
    </div>;
};
