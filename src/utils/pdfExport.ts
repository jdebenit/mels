import { PDFDocument, PDFHexString, PDFName, StandardFonts, TextAlignment, rgb, type PDFForm, type PDFFont } from 'pdf-lib';
import type { CharacterState } from '../data/wizardConfig';
import { FACTIONS } from '../data/wizardFactions';
import { FRACTALS } from '../data/wizardFractals';
import { SKILL_CATEGORIES } from '../data/wizardSkills';
import { traitName } from '../data/wizardAdvantages';
import { calculateCharacter, type CharacterCalculations } from '../hooks/wizard/useCharacterCalculations';
import { characterFilename, serializeCharacter } from '../hooks/wizard/characterIO';

/** Corrige los campos compartidos y las opciones de la plantilla original. No aplana el formulario. */
export function repairCharacterForm(pdf: PDFDocument) {
    const form = pdf.getForm();
    const force = form.getTextField('FUE');
    if (!form.getFieldMaybe('VOL')) {
        const widgets = force.acroField.getWidgets();
        if (widgets.length !== 2) throw new Error('La plantilla ha cambiado: no se ha podido identificar la casilla de Voluntad.');
        const index = widgets[0].getRectangle().y < widgets[1].getRectangle().y ? 0 : 1;
        const widget = widgets[index];
        const widgetRef = pdf.context.getObjectRef(widget.dict);
        if (!widgetRef) throw new Error('No se ha podido separar el campo de Voluntad.');
        const will = form.createTextField('VOL');
        will.acroField.setDefaultAppearance('/Helv 18 Tf 0 g');
        will.setAlignment(TextAlignment.Center);
        will.setMaxLength(2);
        force.acroField.removeWidget(index);
        widget.dict.set(PDFName.of('Parent'), will.ref);
        will.acroField.addWidget(widgetRef);
        will.setText('0');
    }
    for (const name of ['alfa', 'beta', 'gamma', 'delta', 'epsilon']) {
        const group = form.getRadioGroup(name);
        const widgets = group.acroField.getWidgets();
        if (widgets.length !== 6) throw new Error(`La plantilla no contiene los seis niveles del fractal ${name}.`);
        const ranked = widgets.map((widget, index) => ({ index, rect: widget.getRectangle() })).sort((a, b) => {
            // Desde el círculo central (0) al vértice exterior (5), cotejado con la ficha.
            if (name === 'alfa') return a.rect.y - b.rect.y;
            if (name === 'beta') return a.rect.x - b.rect.x;
            if (name === 'epsilon') return b.rect.x - a.rect.x;
            return b.rect.y - a.rect.y;
        });
        const options = widgets.map((_, index) => PDFHexString.fromText(String(ranked.findIndex(item => item.index === index))));
        group.acroField.setOpt(options);
        group.clear();
        group.select('0');
    }
    return form;
}

const PDF_SKILL_NAMES: Record<string, string> = {
    atleticas: 'Atléticas', chapuzas: 'Chapuzas', combate: 'Combate', conducir: 'Conducir', cultura: 'Cultura',
    infiltracion: 'Infiltración', influencia: 'Influencia', informatica: 'Informática', investigacion: 'Investigación',
    juegos_de_azar: 'Juegos de azar', picaresca: 'Picaresca', politica: 'Política', supervivencia: 'Supervivencia'
};

function pdfText(text: string, font: PDFFont) {
    return [...text.normalize('NFC')].map(character => {
        if (character === '\n') return character;
        try { font.encodeText(character); return character; } catch { return '?'; }
    }).join('');
}
function setText(form: PDFForm, fieldName: string, value: string, font: PDFFont) {
    const field = form.getTextField(fieldName);
    const text = pdfText(value, font);
    const limit = field.getMaxLength();
    if (limit !== undefined && text.length > limit) field.setMaxLength(text.length);
    field.setText(text);
    if (!field.acroField.getDefaultAppearance()) field.acroField.setDefaultAppearance('/Helv 0 Tf 0 g');
    field.setFontSize(0);
}

export async function buildCharacterPDF(template: ArrayBuffer | Uint8Array, data: CharacterState, calculated = calculateCharacter(data)) {
    if (!calculated.validation.isValid) throw new Error('Corrige los errores del resumen antes de generar el PDF.');
    const pdf = await PDFDocument.load(template);
    const form = repairCharacterForm(pdf);
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    const set = (name: string, value: string | number) => setText(form, name, String(value), font);
    set('SUJETO', data.name || 'Operativo');
    set('ORGANIZACIÓN', data.organization || FACTIONS.find(faction => faction.id === data.faction)?.name || '');
    set('SEXO', data.sex); set('EDAD', data.age); set('ALTURA', data.height);
    for (const [field, attribute] of Object.entries({ FUE: 'fuerza', DES: 'destreza', VOL: 'voluntad', INT: 'inteligencia', CAR: 'carisma', MUT: 'mutacion', PER: 'percepcion' }) as [string, keyof CharacterState['attributes']][]) set(field, data.attributes[attribute]);
    const stats = calculated.secondaryAttributes;
    for (const [field, value] of Object.entries({ INI: stats.iniciativa, DEF: stats.defensa, LET: stats.letalidadDesarmado, PO: stats.orgullo, 'PO ACTUAL': stats.orgullo, RESISTENCIA: stats.resistencia, BIOT: stats.bioTolerancia, BIOE: 0, BIOC: 0 })) set(field, value);
    // PA en la segunda cara son Puntos de Accidente del vehículo, no puntos de acción del personaje.
    for (const category of SKILL_CATEGORIES) {
        const values = category.specializations.filter(name => data.specializations[name] > 0).map(name => `${name} ${data.specializations[name]}`);
        set(PDF_SKILL_NAMES[category.id], values.join('; '));
    }
    for (const [record, prefix, disadvantage] of [[calculated.allAdvantages, 'VENTAJA', false], [calculated.allDisadvantages, 'DESVENTAJA', true]] as const) {
        const entries = Object.entries(record).filter(([, value]) => value > 0);
        for (let index = 0; index < 5; index++) {
            const item = entries[index];
            set(`${prefix}.${index}`, item ? `${traitName(item[0], disadvantage)} (${item[1]} pt)` : '');
        }
    }
    const principal = data.attributes.mutacion > 0 && data.fractals.principal ? FRACTALS[data.fractals.principal]?.name ?? '' : '';
    set('FRACTAL PRIMARIO', principal);
    for (const [id, field] of Object.entries({ alpha: 'alfa', beta: 'beta', gamma: 'gamma', delta: 'delta', epsilon: 'epsilon' })) form.getRadioGroup(field).select(String(calculated.effectiveFractals[id] ?? 0));
    set('NOTAS OPERATIVAS 1', `Grado: ${calculated.grade.name}. ${data.concept}`);
    set('NOTAS OPERATIVAS 2', `Voluntad: ${data.attributes.voluntad}. Letalidad básica: ${stats.letalidad}; desarmado: ${stats.letalidadDesarmado}; modificador C/C: ${stats.letalidadArmasCC}.`);
    set('NOTAS OPERATIVAS 3', data.rank ? `Rango: ${data.rank}.` : '');
    set('NOTAS OPERATIVAS 4', 'Resumen íntegro y notas en las páginas siguientes. Ficha JSON adjunta al PDF.');
    form.updateFieldAppearances(font);

    const summaryPages = [];
    let page = pdf.addPage([595.28, 841.89]);
    let y = 0;
    const newPage = () => {
        summaryPages.push(page);
        page.drawText('MUTANT3S FIFTH PROTOCOL', { x: 42, y: 792, font: bold, size: 15 });
        page.drawText('Resumen del personaje', { x: 42, y: 773, font, size: 11 });
        y = 746;
    };
    newPage();
    const append = (text: string, heading = false) => {
        const usedFont = heading ? bold : font;
        const size = heading ? 11 : 10;
        for (const paragraph of pdfText(text, usedFont).split('\n')) {
            const words = paragraph.split(/\s+/);
            let line = '';
            const draw = () => {
                if (y < 48) { page = pdf.addPage([595.28, 841.89]); newPage(); }
                page.drawText(line, { x: 42, y, font: usedFont, size, color: rgb(0.1, 0.13, 0.12) });
                y -= 15;
                line = '';
            };
            for (const word of words) {
                const candidate = line ? `${line} ${word}` : word;
                if (usedFont.widthOfTextAtSize(candidate, size) <= 511) line = candidate;
                else {
                    if (line) draw();
                    for (const char of word) {
                        if (usedFont.widthOfTextAtSize(line + char, size) > 511) draw();
                        line += char;
                    }
                }
            }
            if (line) draw();
            else y -= 5;
        }
        y -= heading ? 3 : 5;
    };
    append(`${data.name || 'Operativo'} · ${calculated.grade.name}`, true);
    append(`Facción: ${FACTIONS.find(faction => faction.id === data.faction)?.name ?? ''}\nOrganización: ${data.organization}\nRango: ${data.rank}\nSexo: ${data.sex} · Edad: ${data.age} · Altura: ${data.height}`);
    append(`Concepto: ${data.concept}`);
    append('Atributos', true);
    append(Object.entries(data.attributes).map(([name, value]) => `${name}: ${value}`).join(' · '));
    append(`Iniciativa: ${stats.iniciativa} · Defensa: ${stats.defensa} · Orgullo: ${stats.orgullo} · Resistencia: ${stats.resistencia} · BioTolerancia: ${stats.bioTolerancia}`);
    append(`Letalidad básica: ${stats.letalidad}. Desarmado con ventajas: ${stats.letalidadDesarmado}. Modificador para armas C/C: ${stats.letalidadArmasCC}, antes de aplicar el arma concreta.`);
    append('Especializaciones', true);
    for (const category of SKILL_CATEGORIES) {
        const entries = category.specializations.filter(name => data.specializations[name] > 0).map(name => `${name} ${data.specializations[name]}`);
        if (entries.length) append(`${category.name}: ${entries.join('; ')}`);
    }
    for (const [title, record, disadvantage] of [
        ['Ventajas de facción', data.factionAdvantages, false], ['Desventajas de facción', data.factionDisadvantages, true],
        ['Ventajas generales', data.advantages, false], ['Desventajas generales', data.disadvantages, true]
    ] as const) {
        append(title, true);
        append(Object.entries(record).filter(([, points]) => points > 0).map(([id, points]) => `${traitName(id, disadvantage)} (${points} pt)`).join('; ') || 'Ninguna');
    }
    if (data.geniusSkills.length) append(`Genio: ${SKILL_CATEGORIES.filter(category => data.geniusSkills.includes(category.id)).map(category => category.name).join(', ')}`);
    if (data.attributes.mutacion > 0) {
        append(`Fractales · principal: ${principal}`, true);
        append(Object.entries(calculated.effectiveFractals).map(([id, level]) => `${FRACTALS[id].name}: ${level}`).join(' · '));
    }
    if (calculated.validation.warnings.length) { append('Puntos sin asignar', true); append(calculated.validation.warnings.join('\n')); }
    append('Notas', true); append(data.notes || 'Sin notas adicionales.');
    append('Comprueba con tu AJ el equipo, los detalles de tus rasgos y los modificadores situacionales.');
    for (const [index, sheet] of summaryPages.entries()) sheet.drawText(`Resumen ${index + 1}/${summaryPages.length}`, { x: 42, y: 26, font, size: 8 });
    // Conserva también texto Unicode y el estado completo en un archivo importable adjunto.
    await pdf.attach(new TextEncoder().encode(serializeCharacter(data)), `${characterFilename(data.name)}.json`, { mimeType: 'application/json', description: 'Ficha editable del generador MUTANT3S' });
    pdf.setTitle(`MUTANT3S · ${data.name || 'Operativo'}`);
    pdf.setSubject('Ficha de personaje de MUTANT3S Fifth Protocol');
    return pdf.save();
}

export async function exportCharacterToPDF(data: CharacterState, calculated: CharacterCalculations) {
    const response = await fetch('/Ficha_Mutant3s_Editable.pdf');
    if (!response.ok) throw new Error('No se ha podido descargar la plantilla. Puedes conservar tu ficha con Guardar JSON.');
    const bytes = await buildCharacterPDF(await response.arrayBuffer(), data, calculated);
    const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${characterFilename(data.name)}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
