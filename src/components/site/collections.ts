export const sections = [
  { id: 'universo', title: 'Universo', heading: 'El universo de MUTANT3S', description: 'Descubre el Fenómeno M y el mundo de espionaje, conspiración y poderes mutantes de MUTANT3S Fifth Protocol.', intro: 'El mundo cotidiano oculta otra realidad. Empieza por el Fenómeno M, descubre qué cambia para quienes lo viven y encuentra el tono de tu próxima partida.' },
  { id: 'historia', title: 'Historia', heading: 'La historia entre las sombras', description: 'Cronología y antecedentes del mundo de MUTANT3S Fifth Protocol. El pasado del Fenómeno M y sus consecuencias en el presente.', intro: 'Los acontecimientos del pasado siguen influyendo en cada operación. Estos dossiers presentan los antecedentes de la ambientación y señalan qué información conviene reservar al Árbitro de Juego.' },
  { id: 'facciones', title: 'Facciones', heading: 'Organizaciones y lealtades', description: 'Conoce las facciones y organizaciones de MUTANT3S Fifth Protocol: sus objetivos, sus agentes y el lugar que ocupan en la ambientación.', intro: 'Una organización puede proporcionar medios, información y protección. También exige lealtad. Explora sus diferencias antes de decidir para quién trabaja tu personaje.' },
  { id: 'operaciones', title: 'Operaciones', heading: 'Operaciones y archivos', description: 'Descubre las operaciones y los recursos de ambientación de MUTANT3S Fifth Protocol, con orientación para preparar tus partidas.', intro: 'Aquí comienza el trabajo de campo. Encuentra los escenarios y las referencias que ayudan a llevar el espionaje y las decisiones difíciles a la mesa.' },
  { id: 'sistema', title: 'Sistema', heading: 'Cómo se juega a Fifth Protocol', description: 'Una introducción al sistema de MUTANT3S Fifth Protocol: tiradas, personajes, equipo y conceptos para empezar a jugar.', intro: 'Consulta las bases del sistema y prepara tu personaje. Estas guías sirven de introducción y apoyo; el manual desarrolla las reglas completas y sus excepciones.' },
  { id: 'recursos', title: 'Recursos', heading: 'Recursos para la mesa', description: 'Hojas de personaje y materiales de apoyo de MUTANT3S Fifth Protocol, reunidos para preparar y jugar tus partidas.', intro: 'Prepara la próxima sesión con las hojas de personaje y los materiales disponibles en la web.' },
] as const;

export type SectionId = typeof sections[number]['id'];

export const entrySlug = (id: string) => id.replace(/\.md$/, '');
export const entryPath = (collection: string, id: string) => `/${collection}/${entrySlug(id)}/`;
export const sitePath = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}${path}`;

export const sortEntries = (a: { data: { order?: number; title: string } }, b: { data: { order?: number; title: string } }) =>
  (a.data.order ?? 100) - (b.data.order ?? 100) || a.data.title.localeCompare(b.data.title, 'es');
