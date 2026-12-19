// Libro del jugador revisado, pp. 16, 19, 21 y 23.
export const FACTIONS = [
    { id: 'agente_libre', name: 'Agente libre',
      description: 'Operas fuera de una estructura estable: eliges tus alianzas y asumes los riesgos de esa independencia.',
      ventajas: ['Callejero', 'Atributo extraordinario', 'Favores', 'Resistencia bioenergética', 'Entrenamiento antimutante', 'Entrenamiento de combate', 'Contacto', 'Belleza', 'Reputación'],
      desventajas: ['Mala reputación', 'Enemigo (Servicio M)', 'Marca distintiva', 'Marioneta', 'Deuda'] },
    { id: 'servicio_m', name: 'Agente de los Servicios M',
      description: 'Trabajas para un organismo estatal o paraestatal que controla el Fenómeno M. El respaldo oficial implica obedecer su cadena de mando.',
      ventajas: ['Entrenamiento de combate', 'Entrenamiento de combate avanzado', 'Entrenamiento antimutante', 'Resistencia bioenergética', 'Rango', 'Hombre gris', 'Liderazgo'],
      desventajas: ['Deber', 'Enemigo (Mutantes)', 'Enemigo (Prometheus)', 'Pesadillas'] },
    { id: 'prometheus', name: 'Agente de Prometheus',
      description: 'Proteges al colectivo mutante mediante contactos, recursos, identidades y rutas seguras. La causa exige discreción y compromiso.',
      ventajas: ['Entrenamiento de combate', 'Entrenamiento de combate avanzado', 'Entrenamiento antimutante', 'Rango', 'Contacto', 'Recursos', 'Liderazgo'],
      desventajas: ['Deber', 'Enemigo', 'Pesadillas'] },
    { id: 'especialista_militar_inteligencia', name: 'Especialista militar: Inteligencia',
      description: 'Tu formación está al servicio de la información, el espionaje y los intereses de tu país.',
      ventajas: ['Entrenamiento de combate', 'Entrenamiento de combate avanzado', 'Entrenamiento antimutante', 'Rango', 'Liderazgo'],
      desventajas: ['Deber', 'Enemigo', 'Enemigo (Servicio M)', 'Código', 'Pesadillas'] },
    { id: 'especialista_militar_ejercito', name: 'Especialista militar: Ejército',
      description: 'Perteneces a unas fuerzas armadas que conocen el Fenómeno M y te han preparado para operar junto a mutantes o enfrentarte a ellos.',
      ventajas: ['Entrenamiento de combate', 'Entrenamiento de combate avanzado', 'Entrenamiento antimutante', 'Rango', 'Liderazgo'],
      desventajas: ['Deber', 'Enemigo', 'Enemigo (Servicio M)', 'Código', 'Pesadillas'] }
];
