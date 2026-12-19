import assert from 'node:assert/strict';
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { build } from 'esbuild';
import { pathToFileURL } from 'node:url';

// Casos de las tablas y reglas del libro del jugador revisado, pp. 12–38 y 92–93.
const temporary = await mkdtemp(path.join(os.tmpdir(), 'mutant3s-rules-'));
try {
    const entry = path.join(temporary, 'entry.mjs');
    const root = process.cwd();
    await writeFile(entry, [
        `export { PDFDocument } from ${JSON.stringify(path.join(root, 'node_modules/pdf-lib/cjs/index.js'))};`,
        `export * from ${JSON.stringify(path.join(root, 'src/data/wizardConfig.ts'))};`,
        `export * from ${JSON.stringify(path.join(root, 'src/hooks/wizard/useCharacterCalculations.ts'))};`,
        `export * from ${JSON.stringify(path.join(root, 'src/hooks/wizard/characterIO.ts'))};`,
        `export * from ${JSON.stringify(path.join(root, 'src/utils/pdfExport.ts'))};`
    ].join('\n'));
    const bundle = path.join(temporary, 'rules.cjs');
    await build({ entryPoints: [entry], outfile: bundle, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent' });
    const rules = (await import(pathToFileURL(bundle).href)).default;
    const { PDFDocument, createCharacter, calculateCharacter, parseCharacterFile, serializeCharacter, buildCharacterPDF, repairCharacterForm } = rules;
    const character = () => ({ ...createCharacter(), faction: 'agente_libre' });
    let data = character();
    assert.equal(calculateCharacter(data).points.attributes.max, 48);
    data.grade = 'civil';
    assert.equal(calculateCharacter(data).points.attributes.max, 18);
    assert.equal(calculateCharacter(data).points.specializations.max, 1);
    data = character();
    data.attributes = { fuerza: 7, destreza: 6, voluntad: 3, percepcion: 4, inteligencia: 6, carisma: 2, mutacion: 3 };
    let calculated = calculateCharacter(data);
    assert.equal(calculated.points.attributes.spent, 44);
    assert.equal(calculated.secondaryAttributes.iniciativa, 8);
    assert.equal(calculated.secondaryAttributes.orgullo, 10);
    assert.equal(calculated.secondaryAttributes.resistencia, 7);
    assert.equal(calculated.secondaryAttributes.bioTolerancia, 6);
    data.factionAdvantages = { callejero: 1 };
    data.advantages = { reflejos_rapidos: 2, ambidextro: 1 };
    data.fractals = { principal: 'alpha', levels: { alpha: 2, beta: 2, gamma: 1 } };
    calculated = calculateCharacter(data);
    assert.equal(calculated.points.fractals.spent, 4);
    assert.equal(calculated.points.advantages.remaining, 0);
    assert.equal(calculated.validation.isValid, true, calculated.validation.errors.join('\n'));
    assert.equal(calculated.secondaryAttributes.iniciativa, 10);
    assert.equal(calculated.secondaryAttributes.defensa, 1);
    data.advantages.curacion_rapida = 1;
    assert.equal(calculateCharacter(data).validation.isValid, false, 'Curación rápida cuesta 3, no 1.');
    data.advantages = { entrenamiento_combate_avanzado: 2 };
    assert.match(calculateCharacter(data).validation.errors.join(' '), /requiere Entrenamiento/);
    data.advantages = { genio: 1 };
    data.geniusSkills = ['combate'];
    data.specializations = { Pelea: 2, Esquiva: 2, Frialdad: 2 };
    calculated = calculateCharacter(data);
    assert.equal(calculated.points.specializations.spent, 9);
    assert.equal(calculated.points.specializations.maxLevel2Allowed, 3);
    assert.equal(calculated.points.specializations.isValid, true);
    data.specializations = { Correr: 2, Nadar: 2, Saltar: 2 };
    assert.equal(calculateCharacter(data).points.specializations.isValid, false, 'Genio no amplía fuera de sus habilidades elegidas.');
    data = character();
    data.advantages = { ambidextro: 1, reflejos_rapidos: 2 };
    data.factionAdvantages = { atributo_extraordinario: 3 };
    data.disadvantages = { deuda: 2 };
    assert.equal(calculateCharacter(data).points.faction.isValid, false, 'Una desventaja general no paga el presupuesto de facción.');
    data.disadvantages = {};
    data.factionDisadvantages = { deuda: 2 };
    assert.equal(calculateCharacter(data).validation.isValid, true);
    data.faction = 'prometheus';
    assert.equal(calculateCharacter(data).points.faction.isValid, false, 'Cambiar facción exige revisar sus rasgos.');
    data = character();
    data.attributes.mutacion = 1;
    data.fractals = { principal: 'beta', levels: {} };
    calculated = calculateCharacter(data);
    assert.equal(calculated.effectiveFractals.beta, 1, 'El nivel gratuito existe también en el estado exportable.');
    assert.equal(calculated.points.fractals.spent, 0);
    assert.equal(calculated.points.fractals.isValid, true, 'No se exige Fractal Opuesto.');
    data.fractals.levels = { beta: 1, alpha: 2 };
    assert.equal(calculateCharacter(data).points.fractals.isValid, false);
    assert.throws(() => parseCharacterFile({ attributes: { fuerza: -1 } }), /fuera de rango/);
    assert.throws(() => parseCharacterFile({ attributes: {}, specializations: { Inexistente: 1 } }), /desconocida/);
    assert.throws(() => parseCharacterFile({ attributes: {}, advantages: { ambidextro: '1' } }), /fuera de rango/);
    for (const inheritedId of ['toString', 'constructor', '__proto__']) {
        assert.throws(() => parseCharacterFile({ attributes: { mutacion: 1 }, fractals: { principal: inheritedId, levels: {} } }), /principal desconocido/, `Rechaza principal heredado: ${inheritedId}`);
        assert.throws(() => parseCharacterFile({ attributes: { mutacion: 1 }, fractals: { principal: 'alpha', levels: { [inheritedId]: 1 } } }), /Fractal fuera de rango/, `Rechaza nivel heredado: ${inheritedId}`);
        const invalidFractal = character();
        invalidFractal.attributes.mutacion = 1;
        invalidFractal.fractals.principal = inheritedId;
        assert.equal(calculateCharacter(invalidFractal).points.fractals.isValid, false);
    }
    const legacy = parseCharacterFile({ attributes: { mutacion: 2 }, fractals: { principal: 'alpha', opuesto: 'beta', levels: {} }, specializations: { Resistir: 1 } });
    assert.equal(legacy.character.specializations.Aguante, 1);
    assert.equal(legacy.character.fractals.levels.alpha, 1);
    assert.ok(legacy.notices.some(text => text.includes('opuesto')));
    assert.equal(parseCharacterFile(JSON.parse(serializeCharacter(legacy.character))).character.grade, 'elite');

    const template = await readFile('public/Ficha_Mutant3s_Editable.pdf');
    const repaired = await PDFDocument.load(template);
    const form = repairCharacterForm(repaired);
    assert.equal(form.getTextField('FUE').acroField.getWidgets().length, 1);
    assert.equal(form.getTextField('VOL').acroField.getWidgets().length, 1);
    form.getTextField('FUE').setText('7');
    form.getTextField('VOL').setText('3');
    for (const id of ['alfa', 'beta', 'gamma', 'delta', 'epsilon']) {
        const group = form.getRadioGroup(id);
        assert.deepEqual([...group.getOptions()].sort(), ['0', '1', '2', '3', '4', '5']);
        for (let level = 0; level <= 5; level++) { group.select(String(level)); assert.equal(group.getSelected(), String(level)); }
    }
    const reread = (await PDFDocument.load(await repaired.save())).getForm();
    assert.equal(reread.getTextField('FUE').getText(), '7');
    assert.equal(reread.getTextField('VOL').getText(), '3');

    data = character();
    data.name = 'María Núñez';
    data.attributes = { fuerza: 7, destreza: 6, voluntad: 3, percepcion: 4, inteligencia: 6, carisma: 2, mutacion: 3 };
    data.factionAdvantages = { callejero: 1 };
    data.advantages = { reflejos_rapidos: 2, ambidextro: 1 };
    data.specializations = { Esquiva: 1, Pelea: 1, Táctica: 1, 'Seguridad (Infiltración)': 1 };
    data.fractals = { principal: 'alpha', levels: { alpha: 2, beta: 2, gamma: 1 } };
    data.notes = 'Contacto: Elena. Código personal: proteger a su equipo. Última línea conservada.';
    const output = await buildCharacterPDF(template, data);
    const pdf = await PDFDocument.load(output);
    assert.ok(pdf.getPageCount() >= 3);
    const fields = pdf.getForm();
    assert.equal(fields.getTextField('FUE').getText(), '7');
    assert.equal(fields.getTextField('VOL').getText(), '3');
    assert.match(fields.getTextField('Combate').getText(), /Esquiva 1/);
    assert.match(fields.getTextField('VENTAJA.0').getText(), /Reflejos rápidos/);
    assert.equal(fields.getRadioGroup('alfa').getSelected(), '2');
    assert.equal(fields.getRadioGroup('beta').getSelected(), '2');
    assert.equal(fields.getRadioGroup('gamma').getSelected(), '1');
    if (process.env.WIZARD_SAMPLE_PDF) await writeFile(process.env.WIZARD_SAMPLE_PDF, output);
    if (process.env.WIZARD_REPAIRED_PDF) {
        const empty = await PDFDocument.load(template);
        const emptyForm = repairCharacterForm(empty);
        emptyForm.getTextField('FUE').setText('0');
        emptyForm.getTextField('VOL').setText('0');
        await writeFile(process.env.WIZARD_REPAIRED_PDF, await empty.save());
    }
    console.log('OK: grados, costes, presupuestos separados, Genio, fractales, importación y exportación PDF.');
} finally { await rm(temporary, { recursive: true, force: true }); }
