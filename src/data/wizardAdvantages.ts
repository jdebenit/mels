export interface Trait {
    id: string;
    name: string;
    description: string;
    /** Puntos pagados/obtenidos; los costes fijos no son niveles acumulables. */
    costs: number[];
    page: number;
    factionOnly?: boolean;
}
const variable = [1, 2, 3];

// Costes cotejados con los iconos de las pp. 30–38 del libro del jugador revisado.
export const ADVANTAGES: Trait[] = [
    { id: 'ambidextro', name: 'Ambidextro', description: 'Elimina la penalización por utilizar la mano no dominante.', costs: [1], page: 30 },
    { id: 'amigo_invisible', name: 'Amigo invisible', description: 'Un benefactor desconocido puede ayudarte; el AJ resuelve su activación y alcance.', costs: variable, page: 30 },
    { id: 'amistad_animal', name: 'Amistad animal', description: 'Favorece el trato con animales: modificador de puntos invertidos +1 en las tiradas aplicables.', costs: variable, page: 31 },
    { id: 'atributo_extraordinario', name: 'Atributo extraordinario', description: '+1 a las acciones de un atributo primario distinto de Mutación. Indica el atributo en las notas; no aumenta su puntuación.', costs: [3], page: 31 },
    { id: 'belleza', name: 'Belleza', description: 'Puntos invertidos +1 cuando importan la primera impresión o la seducción.', costs: variable, page: 31 },
    { id: 'callejero', name: 'Callejero', description: 'Puntos invertidos +1 en Supervivencia (Urbano) y Picaresca (Callejeo).', costs: variable, page: 31 },
    { id: 'calmado', name: 'Calmado', description: 'Puntos invertidos +1 en Combate (Frialdad).', costs: variable, page: 31 },
    { id: 'camaleon_social', name: 'Camaleón social', description: 'Puntos invertidos +1 en Influencia (Etiqueta y Posición Social).', costs: variable, page: 31 },
    { id: 'conduccion_defensiva', name: 'Conducción defensiva', description: '+1 a las maniobras defensivas y contramaniobras de conducción.', costs: [2], page: 31 },
    { id: 'conduccion_ofensiva', name: 'Conducción ofensiva', description: '+1 a las maniobras ofensivas de conducción.', costs: [2], page: 31 },
    { id: 'contacto', name: 'Contacto', description: 'Un contacto por punto, cada uno de coste 1. Identifica a cada persona y su ayuda en las notas; la activación es independiente.', costs: variable, page: 32 },
    { id: 'corpulento', name: 'Corpulento', description: '+2 de Resistencia por punto invertido.', costs: variable, page: 32 },
    { id: 'curacion_rapida', name: 'Curación rápida', description: 'La recuperación aplica las condiciones de cada estado de salud alcanzado, en lugar de mantener las del peor estado sufrido.', costs: [3], page: 32 },
    { id: 'entrenamiento_antimutante', name: 'Entrenamiento antimutante', description: 'Permite oponerse conscientemente a poderes mutantes y gastar Orgullo frente a su potenciación según el nivel de esta ventaja.', costs: variable, page: 32 },
    { id: 'entrenamiento_combate', name: 'Entrenamiento de combate', description: 'Reduce en 1 la Letalidad de ataques desarmados y cuerpo a cuerpo; mejora la capacidad de combatir contra varios enemigos.', costs: [1], page: 32 },
    { id: 'entrenamiento_combate_avanzado', name: 'Entrenamiento de combate avanzado', description: 'Requiere Entrenamiento de combate. Otorga +1 a Iniciativa y reduce la Letalidad cuerpo a cuerpo según la especialización de Combate aplicable.', costs: [2], page: 32 },
    { id: 'favores', name: 'Favores', description: 'Dispones de tantos favores como puntos invertidos; concreta con el AJ quién puede devolvértelos.', costs: variable, page: 33 },
    { id: 'felino', name: 'Felino', description: 'Modificador igual a los puntos invertidos en las acciones de Atléticas.', costs: variable, page: 33 },
    { id: 'genio', name: 'Genio', description: 'Mejora Cultura y amplía el límite de especializaciones a nivel 2 dentro de las habilidades elegidas. Selecciona una habilidad básica por punto.', costs: variable, page: 33 },
    { id: 'hombre_gris', name: 'Hombre gris', description: 'Puntos invertidos +1 en Infiltración (Camuflaje, Seguir y Sigilo).', costs: variable, page: 33 },
    { id: 'inquietante', name: 'Inquietante', description: 'Puntos invertidos +1 en Intimidar, Interrogatorio y Sobornar.', costs: variable, page: 33 },
    { id: 'juerguista', name: 'Juerguista', description: 'Puntos invertidos +1 para Aguante frente a excesos o fatiga y para las acciones sociales pertinentes.', costs: variable, page: 33 },
    { id: 'liderazgo', name: 'Liderazgo', description: 'Permite obtener Puntos de Táctica con Combate (Táctica) e Inteligencia, añadiendo los puntos invertidos.', costs: variable, page: 33 },
    { id: 'memoria_eidetica', name: 'Memoria eidética', description: 'Recuerdas lo presenciado directamente; los recuerdos indirectos requieren la tirada indicada en el manual.', costs: [2], page: 34 },
    { id: 'punos_de_acero', name: 'Puños de acero', description: 'Reduce en 1 la Letalidad de los ataques desarmados.', costs: [2], page: 34 },
    { id: 'rango', name: 'Rango', description: 'Suboficial (1) u oficial (2–3) dentro de una organización concreta. Indica la organización y el rango en tus datos.', costs: variable, page: 34 },
    { id: 'recursos', name: 'Recursos', description: 'Una activación por capítulo puede proporcionar un objeto o información necesaria.', costs: variable, page: 34 },
    { id: 'reflejos_rapidos', name: 'Reflejos rápidos', description: '+2 a Iniciativa, +1 a Defensa y +1 a acciones donde la velocidad de reacción sea determinante.', costs: [2], page: 34 },
    { id: 'reputacion', name: 'Reputación', description: 'Puntos invertidos +1 cuando tu buena fama hace importante tu palabra.', costs: variable, page: 34 },
    { id: 'resistencia_bioenergetica', name: 'Resistencia bioenergética', description: 'Aumenta la BioTolerancia en tantos puntos como inviertas. Solo tiene efecto en mutantes.', costs: variable, page: 34 },
    { id: 'sexto_sentido', name: 'Sexto sentido', description: 'El AJ puede realizar una tirada para advertirte de un peligro inadvertido.', costs: [2], page: 34 },
    { id: 'suerte', name: 'Suerte', description: 'Puedes repetir tiradas por capítulo tantas veces como puntos inviertas, siguiendo los límites del manual.', costs: variable, page: 34 }
];

export const DISADVANTAGES: Trait[] = [
    { id: 'adiccion', name: 'Adicción', description: 'Aporta 1 punto por una sustancia legal o 3 por una ilegal. Concreta la dependencia con el AJ.', costs: [1, 3], page: 35 },
    { id: 'amnesia', name: 'Amnesia', description: 'El AJ determina desventajas de Historial desconocidas por el personaje por el valor adquirido.', costs: variable, page: 35 },
    { id: 'antipatia_animal', name: 'Antipatía animal', description: 'Penalizador de puntos obtenidos +1 en las tiradas relacionadas con animales.', costs: variable, page: 35 },
    { id: 'atributo_debil', name: 'Atributo débil', description: '−1 a las acciones de un atributo primario. Indica cuál en las notas; no reduce su puntuación.', costs: [3], page: 35 },
    { id: 'cobardia', name: 'Cobardía', description: 'El peligro exige una tirada de Voluntad; la dificultad y las consecuencias dependen del nivel adquirido.', costs: variable, page: 36 },
    { id: 'codicia', name: 'Codicia', description: 'Debes resistir con Voluntad la tentación de una recompensa económica.', costs: variable, page: 36 },
    { id: 'codigo', name: 'Código', description: 'Un código estricto condiciona tus actos. Romperlo impone −1 a las acciones durante el resto del día.', costs: [1], page: 36 },
    { id: 'curiosidad', name: 'Curiosidad', description: 'Resistir el deseo de desvelar un secreto requiere Voluntad y puede penalizar las demás acciones.', costs: variable, page: 36 },
    { id: 'deber', name: 'Deber', description: 'Actuar contra tu facción exige una tirada de Voluntad y acarrea las consecuencias descritas en el manual.', costs: variable, page: 36 },
    { id: 'deuda', name: 'Deuda', description: 'Debes favores; su gravedad depende de los puntos obtenidos y puede complicar una misión.', costs: variable, page: 37 },
    { id: 'doble', name: 'Doble', description: 'Alguien parecido a ti provoca confusiones y perjudica tus relaciones cuando se activa esta desventaja.', costs: [1], page: 37 },
    { id: 'enemigo', name: 'Enemigo', description: 'El AJ puede introducir a una persona que guarda rencor por tu pasado. Su identidad comienza siendo desconocida.', costs: [1], page: 37 },
    { id: 'enemigo_servicio_m', name: 'Enemigo (Servicio M)', description: 'La amenaza procede de los Servicios M; se aplica la desventaja Enemigo.', costs: [1], page: 37, factionOnly: true },
    { id: 'enemigo_mutantes', name: 'Enemigo (Mutantes)', description: 'La amenaza está vinculada a mutantes; se aplica la desventaja Enemigo.', costs: [1], page: 37, factionOnly: true },
    { id: 'enemigo_prometheus', name: 'Enemigo (Prometheus)', description: 'La amenaza procede de Prometheus; se aplica la desventaja Enemigo.', costs: [1], page: 37, factionOnly: true },
    { id: 'fantasma', name: 'Fantasma', description: 'Exagerar tus logros perjudica tus intentos de Convencer y Charlatanería cuando te conocen o te descubren.', costs: variable, page: 37 },
    { id: 'fealdad', name: 'Fealdad', description: 'Penalizador igual a los puntos obtenidos en Seducir y en las situaciones sociales que determine el AJ.', costs: variable, page: 37 },
    { id: 'fobia', name: 'Fobia', description: 'La fuente de tu miedo penaliza las tiradas relacionadas con ella en tantos puntos como obtienes.', costs: variable, page: 38 },
    { id: 'mala_reputacion', name: 'Mala reputación', description: 'Tu fama perjudica determinadas relaciones; acuerda su naturaleza con el AJ.', costs: variable, page: 38 },
    { id: 'mala_suerte', name: 'Mala suerte', description: 'El AJ puede hacerte repetir tiradas y conservar el peor resultado, con los límites de la desventaja.', costs: variable, page: 38 },
    { id: 'marca_distintiva', name: 'Marca distintiva', description: 'Una marca personal te delata. La frecuencia de activación depende de los puntos obtenidos.', costs: variable, page: 38 },
    { id: 'marioneta', name: 'Marioneta', description: 'Otra persona puede ejercer control sobre tu vida mediante chantaje u otro vínculo acordado con el AJ.', costs: variable, page: 38 },
    { id: 'pesadilla', name: 'Pesadillas', description: 'Una tirada diaria de Voluntad Fácil determina si las pesadillas te imponen −1 a las acciones ese día.', costs: [2], page: 38 },
    { id: 'sueno_profundo', name: 'Sueño profundo', description: '−2 a las tiradas para despertarte mientras duermes.', costs: [1], page: 38 }
];

export const traitById = (id: string, disadvantage = false) =>
    (disadvantage ? DISADVANTAGES : ADVANTAGES).find(trait => trait.id === id);
export const traitName = (id: string, disadvantage = false) => traitById(id, disadvantage)?.name ?? id;
export const factionTraits = (names: string[], disadvantage = false) =>
    (disadvantage ? DISADVANTAGES : ADVANTAGES).filter(trait => names.includes(trait.name));
