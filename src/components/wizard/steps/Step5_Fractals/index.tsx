import React from 'react';
import type { CharacterState } from '../../../../data/wizardConfig';
import { FRACTALS } from '../../../../data/wizardFractals';
import { useCharacterCalculations } from '../../../../hooks/wizard/useCharacterCalculations';
import { WizardSection } from '../../shared/layout/WizardSection';
import { WizardRange } from '../../shared/forms/WizardRange';
import './Step5_Fractals.css';

interface StepProps { data: CharacterState; onChange: (updates: Partial<CharacterState>) => void }
export const Step5_Fractals: React.FC<StepProps> = ({ data, onChange }) => {
    const calc = useCharacterCalculations(data);
    if (data.attributes.mutacion === 0) return <div className="wizard-step step-fractals">
        <h3>Personaje sin mutación</h3><p>Con Mutación 0 no se asignan fractales. Puedes continuar con los datos del personaje.</p>
    </div>;
    const { principal } = data.fractals;
    const changePrincipal = (value: string) => {
        const next = value || null;
        if (next === principal) return;
        const levels = { ...calc.effectiveFractals };
        if (principal) levels[principal] = Math.max(0, levels[principal] - 1);
        if (next) levels[next] = Math.min(5, (levels[next] ?? 0) + 1);
        onChange({ fractals: { principal: next, levels } });
    };
    return <div className="wizard-step step-fractals">
        <h3>Fractales</h3>
        <p>El principal recibe un nivel gratuito. Reparte otros <strong>4 puntos</strong> entre los cinco fractales.
            Ninguno puede superar al principal y el nivel máximo es 5. El libro revisado no exige elegir fractal opuesto.</p>
        <div className="fractals-points-box" aria-live="polite">Puntos disponibles: <strong>{calc.points.fractals.remaining}/4</strong></div>
        {calc.points.fractals.errors.map(error => <p role="alert" className="error-text" key={error}>{error}</p>)}
        <WizardSection title="Fractal principal">
            <label htmlFor="fractal-principal">Elige el fractal que mejor comprende tu personaje</label>
            <select id="fractal-principal" className="wizard-select" value={principal ?? ''} onChange={event => changePrincipal(event.target.value)}>
                <option value="">Seleccionar</option>{Object.values(FRACTALS).map(fractal => <option key={fractal.id} value={fractal.id}>{fractal.name}</option>)}
            </select>
        </WizardSection>
        <WizardSection title="Niveles">
            {Object.values(FRACTALS).map(fractal => <div key={fractal.id} className={`fractal-item ${principal === fractal.id ? 'is-principal' : ''}`}>
                <h4>{fractal.name}{principal === fractal.id ? ' · Principal' : ''}</h4>
                <p>{fractal.description}</p>
                <WizardRange label={`Nivel de ${fractal.name}`} value={calc.effectiveFractals[fractal.id]}
                    min={principal === fractal.id ? 1 : 0} max={5} disabled={!principal}
                    onChangeValue={level => onChange({ fractals: { principal, levels: { ...calc.effectiveFractals, [fractal.id]: level } } })} />
            </div>)}
        </WizardSection>
    </div>;
};
