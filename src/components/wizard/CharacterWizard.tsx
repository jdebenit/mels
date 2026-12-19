import React, { useEffect, useRef, useState } from 'react';
import { createCharacter, STEPS, type CharacterState } from '../../data/wizardConfig';
import { APP_VERSIONS } from '../../data/appVersions';
import { useCharacterCalculations } from '../../hooks/wizard/useCharacterCalculations';
import { characterFilename, parseCharacterFile, serializeCharacter } from '../../hooks/wizard/characterIO';
import { WizardButton } from './shared/ui/WizardButton';
import { Step1_Attributes } from './steps/Step1_Attributes';
import { Step2_Faction } from './steps/Step2_Faction';
import { Step3_Specializations } from './steps/Step3_Specializations';
import { Step4_Advantages } from './steps/Step4_Advantages';
import { Step5_Fractals } from './steps/Step5_Fractals';
import { Step6_Details } from './steps/Step6_Details';
import { exportCharacterToPDF } from '../../utils/pdfExport';
import './CharacterWizard.css';

export const WizardTrigger = () => <div className="wizard-trigger">
    <button type="button" className="wizard-btn wizard-btn-primary"
        onClick={() => window.dispatchEvent(new CustomEvent('open-wizard'))}>Crear o continuar una ficha</button>
</div>;

export const CharacterWizardApp = () => {
    const [isOpen, setIsOpen] = useState(false);
    useEffect(() => {
        const open = () => setIsOpen(true);
        window.addEventListener('open-wizard', open);
        return () => window.removeEventListener('open-wizard', open);
    }, []);
    // El componente permanece montado al cerrar, conservando el trabajo de esta sesión.
    return <CharacterWizardCore isOpen={isOpen} setIsOpen={setIsOpen} />;
};
export const CharacterWizard = CharacterWizardApp;

const CharacterWizardCore = ({ isOpen, setIsOpen }: { isOpen: boolean; setIsOpen: (open: boolean) => void }) => {
    const [character, setCharacter] = useState<CharacterState>(createCharacter);
    const [step, setStep] = useState(0);
    const [notice, setNotice] = useState('');
    const [error, setError] = useState('');
    const [isExporting, setIsExporting] = useState(false);
    const [finished, setFinished] = useState(false);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const importRef = useRef<HTMLInputElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const calc = useCharacterCalculations(character);
    const onChange = (updates: Partial<CharacterState>) => {
        setCharacter(previous => ({ ...previous, ...updates }));
        setFinished(false);
        setError('');
    };
    useEffect(() => {
        if (!isOpen) return;
        const previousFocus = document.activeElement as HTMLElement | null;
        const dialog = dialogRef.current;
        dialog?.showModal();
        document.body.classList.add('wizard-mode-active');
        return () => {
            dialog?.close();
            document.body.classList.remove('wizard-mode-active');
            if (previousFocus?.isConnected) previousFocus.focus();
        };
    }, [isOpen]);
    useEffect(() => { contentRef.current?.scrollTo({ top: 0 }); }, [step]);

    const exportJSON = () => {
        const blob = new Blob([serializeCharacter(character)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${characterFilename(character.name)}.json`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setNotice('Ficha guardada en JSON. Puedes importarla para continuar en otra sesión.');
    };
    const importJSON = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        try {
            if (file.size > 256000) throw new Error('El archivo es demasiado grande para una ficha.');
            const parsed = parseCharacterFile(JSON.parse(await file.text()));
            setCharacter(parsed.character);
            setNotice(['Ficha importada.', ...parsed.notices].join(' '));
            setError('');
            setFinished(false);
            setStep(5);
        } catch (reason) {
            setError(`No se ha cambiado tu ficha. ${reason instanceof Error ? reason.message : 'No se ha podido leer el archivo.'}`);
        }
    };
    const exportPDF = async () => {
        if (!calc.validation.isValid || isExporting) return;
        setIsExporting(true);
        setError('');
        try {
            await exportCharacterToPDF(character, calc);
            setNotice('PDF generado con ficha editable y resumen completo del personaje.');
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : 'No se ha podido generar el PDF. Conserva tu ficha con Guardar JSON.');
        } finally { setIsExporting(false); }
    };
    const finish = () => {
        if (!calc.validation.isValid) {
            setError('Revisa los apartados indicados en el resumen antes de finalizar. Puedes guardar el borrador en JSON.');
            setStep(5);
            return;
        }
        setFinished(true);
        setNotice(calc.validation.warnings.length ? 'Ficha revisada. Quedan puntos sin asignar: puedes volver a repartirlos o guardar esta versión.' : 'Ficha completa. Ya puedes guardar el JSON o descargar el PDF.');
    };
    if (!isOpen) return null;
    const current = STEPS[step];
    return <dialog ref={dialogRef} className="wizard-overlay" aria-labelledby="wizard-title"
        onCancel={event => { event.preventDefault(); setIsOpen(false); }}>
        <header className="wizard-header">
            <h2 id="wizard-title">{character.name || 'Nuevo personaje'} <small> · {APP_VERSIONS.WIZARD}</small></h2>
            <div className="wizard-header-actions">
                <input ref={importRef} type="file" accept=".json,application/json" hidden onChange={importJSON} />
                <button type="button" className="wizard-btn" onClick={() => importRef.current?.click()}>Importar JSON</button>
                <button type="button" className="wizard-btn" onClick={exportJSON}>Guardar JSON</button>
                <button type="button" className="wizard-btn primary" disabled={!calc.validation.isValid || isExporting} onClick={exportPDF}>
                    {isExporting ? 'Generando…' : 'Descargar PDF'}
                </button>
                <button type="button" className="wizard-close-btn" onClick={() => setIsOpen(false)}>Cerrar</button>
            </div>
        </header>
        <div ref={contentRef} className="wizard-content">
            <nav className="wizard-steps" aria-label="Pasos de creación">
                {STEPS.map((item, index) => <button type="button" key={item.id} aria-current={step === index ? 'step' : undefined}
                    className={step === index ? 'active' : ''} onClick={() => { setStep(index); setFinished(false); }}>{index + 1}. {item.name}</button>)}
            </nav>
            <p className="wizard-session-note">Tu trabajo se mantiene al cerrar esta ventana. Guarda el JSON antes de salir de la página.</p>
            {notice && <p className="wizard-notice" role="status">{notice}</p>}
            {error && <p className="wizard-error" role="alert">{error}</p>}
            {finished && <h3>Ficha revisada</h3>}
            {current.id === 'attributes' && <Step1_Attributes data={character} onChange={onChange} />}
            {current.id === 'faction' && <Step2_Faction data={character} onChange={onChange} />}
            {current.id === 'specializations' && <Step3_Specializations data={character} onChange={onChange} />}
            {current.id === 'advantages' && <Step4_Advantages data={character} onChange={onChange} />}
            {current.id === 'fractals' && <Step5_Fractals data={character} onChange={onChange} />}
            {current.id === 'details' && <Step6_Details data={character} onChange={onChange} />}
        </div>
        <footer className="wizard-footer">
            <WizardButton onClick={() => setStep(index => Math.max(0, index - 1))} disabled={step === 0} variant="outline">Anterior</WizardButton>
            <span className="wizard-status">Paso {step + 1} de {STEPS.length} · {calc.grade.name}</span>
            <WizardButton onClick={step === STEPS.length - 1 ? finish : () => setStep(index => index + 1)} variant="primary">
                {step === STEPS.length - 1 ? 'Revisar y finalizar' : 'Siguiente'}
            </WizardButton>
        </footer>
    </dialog>;
};
