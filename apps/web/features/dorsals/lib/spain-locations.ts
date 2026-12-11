/**
 * Catálogo estático de ubicaciones de España para publicar un dorsal: las 50 provincias
 * más Ceuta y Melilla, cada una con sus ciudades principales (capital incluida).
 * El campo `location` del dorsal se guarda como `"Ciudad, Provincia"`.
 */

export interface SpainProvince {
  name: string;
  cities: readonly string[];
}

const LOCATION_SEPARATOR = ', ';

const sortEs = (values: readonly string[]) => [...values].sort((a, b) => a.localeCompare(b, 'es'));

const RAW_PROVINCES: readonly SpainProvince[] = [
  {
    name: 'A Coruña',
    cities: [
      'A Coruña',
      'Santiago de Compostela',
      'Ferrol',
      'Narón',
      'Oleiros',
      'Arteixo',
      'Carballo',
      'Ribeira',
    ],
  },
  {
    name: 'Álava',
    cities: ['Vitoria-Gasteiz', 'Llodio', 'Amurrio', 'Salvatierra', 'Oyón'],
  },
  {
    name: 'Albacete',
    cities: ['Albacete', 'Hellín', 'Villarrobledo', 'Almansa', 'La Roda', 'Caudete'],
  },
  {
    name: 'Alicante',
    cities: [
      'Alicante',
      'Elche',
      'Torrevieja',
      'Orihuela',
      'Benidorm',
      'Alcoy',
      'Elda',
      'San Vicente del Raspeig',
      'Dénia',
      'Villena',
    ],
  },
  {
    name: 'Almería',
    cities: ['Almería', 'Roquetas de Mar', 'El Ejido', 'Níjar', 'Vícar', 'Adra', 'Huércal-Overa'],
  },
  {
    name: 'Asturias',
    cities: ['Oviedo', 'Gijón', 'Avilés', 'Siero', 'Langreo', 'Mieres', 'Castrillón', 'Llanes'],
  },
  {
    name: 'Ávila',
    cities: ['Ávila', 'Arévalo', 'Las Navas del Marqués', 'Arenas de San Pedro', 'El Tiemblo'],
  },
  {
    name: 'Badajoz',
    cities: [
      'Badajoz',
      'Mérida',
      'Don Benito',
      'Almendralejo',
      'Villanueva de la Serena',
      'Zafra',
      'Montijo',
    ],
  },
  {
    name: 'Barcelona',
    cities: [
      'Barcelona',
      "L'Hospitalet de Llobregat",
      'Badalona',
      'Terrassa',
      'Sabadell',
      'Mataró',
      'Santa Coloma de Gramenet',
      'Cornellà de Llobregat',
      'Sant Cugat del Vallès',
      'Manresa',
      'Vic',
      'Granollers',
    ],
  },
  {
    name: 'Bizkaia',
    cities: [
      'Bilbao',
      'Barakaldo',
      'Getxo',
      'Portugalete',
      'Santurtzi',
      'Basauri',
      'Leioa',
      'Durango',
      'Galdakao',
    ],
  },
  {
    name: 'Burgos',
    cities: ['Burgos', 'Miranda de Ebro', 'Aranda de Duero', 'Briviesca', 'Medina de Pomar'],
  },
  {
    name: 'Cáceres',
    cities: ['Cáceres', 'Plasencia', 'Navalmoral de la Mata', 'Coria', 'Trujillo', 'Miajadas'],
  },
  {
    name: 'Cádiz',
    cities: [
      'Cádiz',
      'Jerez de la Frontera',
      'Algeciras',
      'San Fernando',
      'El Puerto de Santa María',
      'Chiclana de la Frontera',
      'La Línea de la Concepción',
      'Sanlúcar de Barrameda',
      'Puerto Real',
      'Arcos de la Frontera',
    ],
  },
  {
    name: 'Cantabria',
    cities: [
      'Santander',
      'Torrelavega',
      'Castro Urdiales',
      'Camargo',
      'Piélagos',
      'Laredo',
      'Santoña',
    ],
  },
  {
    name: 'Castellón',
    cities: [
      'Castellón de la Plana',
      'Vila-real',
      'Burriana',
      "La Vall d'Uixó",
      'Benicarló',
      'Vinaròs',
      'Onda',
      'Benicàssim',
    ],
  },
  {
    name: 'Ceuta',
    cities: ['Ceuta'],
  },
  {
    name: 'Ciudad Real',
    cities: [
      'Ciudad Real',
      'Puertollano',
      'Tomelloso',
      'Alcázar de San Juan',
      'Valdepeñas',
      'Manzanares',
      'Daimiel',
    ],
  },
  {
    name: 'Córdoba',
    cities: [
      'Córdoba',
      'Lucena',
      'Puente Genil',
      'Montilla',
      'Priego de Córdoba',
      'Cabra',
      'Palma del Río',
      'Baena',
    ],
  },
  {
    name: 'Cuenca',
    cities: ['Cuenca', 'Tarancón', 'San Clemente', 'Quintanar del Rey', 'Motilla del Palancar'],
  },
  {
    name: 'Gipuzkoa',
    cities: [
      'Donostia-San Sebastián',
      'Irun',
      'Errenteria',
      'Eibar',
      'Zarautz',
      'Arrasate-Mondragón',
      'Hernani',
      'Tolosa',
      'Hondarribia',
    ],
  },
  {
    name: 'Girona',
    cities: [
      'Girona',
      'Figueres',
      'Blanes',
      'Lloret de Mar',
      'Olot',
      'Salt',
      'Palafrugell',
      'Sant Feliu de Guíxols',
      'Puigcerdà',
    ],
  },
  {
    name: 'Granada',
    cities: ['Granada', 'Motril', 'Almuñécar', 'Armilla', 'Maracena', 'Loja', 'Baza', 'Guadix'],
  },
  {
    name: 'Guadalajara',
    cities: [
      'Guadalajara',
      'Azuqueca de Henares',
      'Alovera',
      'Cabanillas del Campo',
      'Sigüenza',
      'Molina de Aragón',
    ],
  },
  {
    name: 'Huelva',
    cities: ['Huelva', 'Lepe', 'Almonte', 'Moguer', 'Isla Cristina', 'Ayamonte', 'Punta Umbría'],
  },
  {
    name: 'Huesca',
    cities: ['Huesca', 'Monzón', 'Barbastro', 'Fraga', 'Jaca', 'Sabiñánigo', 'Benasque'],
  },
  {
    name: 'Illes Balears',
    cities: [
      'Palma',
      'Calvià',
      'Manacor',
      'Ibiza',
      'Santa Eulària des Riu',
      'Llucmajor',
      'Marratxí',
      'Inca',
      'Maó',
      'Ciutadella de Menorca',
    ],
  },
  {
    name: 'Jaén',
    cities: ['Jaén', 'Linares', 'Andújar', 'Úbeda', 'Martos', 'Alcalá la Real', 'Baeza', 'Cazorla'],
  },
  {
    name: 'La Rioja',
    cities: [
      'Logroño',
      'Calahorra',
      'Arnedo',
      'Haro',
      'Alfaro',
      'Lardero',
      'Nájera',
      'Santo Domingo de la Calzada',
    ],
  },
  {
    name: 'Las Palmas',
    cities: [
      'Las Palmas de Gran Canaria',
      'Telde',
      'Santa Lucía de Tirajana',
      'Arrecife',
      'San Bartolomé de Tirajana',
      'Puerto del Rosario',
      'Arucas',
      'Agüimes',
    ],
  },
  {
    name: 'León',
    cities: [
      'León',
      'Ponferrada',
      'San Andrés del Rabanedo',
      'Villaquilambre',
      'Astorga',
      'La Bañeza',
    ],
  },
  {
    name: 'Lleida',
    cities: ['Lleida', 'Balaguer', 'Tàrrega', 'Mollerussa', "La Seu d'Urgell", 'Vielha', 'Solsona'],
  },
  {
    name: 'Lugo',
    cities: ['Lugo', 'Monforte de Lemos', 'Viveiro', 'Vilalba', 'Sarria', 'Ribadeo', 'Burela'],
  },
  {
    name: 'Madrid',
    cities: [
      'Madrid',
      'Móstoles',
      'Alcalá de Henares',
      'Fuenlabrada',
      'Leganés',
      'Getafe',
      'Alcorcón',
      'Torrejón de Ardoz',
      'Parla',
      'Alcobendas',
      'Las Rozas de Madrid',
      'San Sebastián de los Reyes',
      'Pozuelo de Alarcón',
      'Rivas-Vaciamadrid',
      'Majadahonda',
      'Aranjuez',
      'Collado Villalba',
    ],
  },
  {
    name: 'Málaga',
    cities: [
      'Málaga',
      'Marbella',
      'Mijas',
      'Vélez-Málaga',
      'Fuengirola',
      'Torremolinos',
      'Benalmádena',
      'Estepona',
      'Rincón de la Victoria',
      'Antequera',
      'Ronda',
    ],
  },
  {
    name: 'Melilla',
    cities: ['Melilla'],
  },
  {
    name: 'Murcia',
    cities: [
      'Murcia',
      'Cartagena',
      'Lorca',
      'Molina de Segura',
      'Alcantarilla',
      'Mazarrón',
      'Cieza',
      'Águilas',
      'Yecla',
      'San Javier',
    ],
  },
  {
    name: 'Navarra',
    cities: [
      'Pamplona',
      'Tudela',
      'Barañáin',
      'Burlada',
      'Estella-Lizarra',
      'Zizur Mayor',
      'Tafalla',
    ],
  },
  {
    name: 'Ourense',
    cities: ['Ourense', 'Verín', 'O Barco de Valdeorras', 'O Carballiño', 'Xinzo de Limia'],
  },
  {
    name: 'Palencia',
    cities: ['Palencia', 'Aguilar de Campoo', 'Guardo', 'Venta de Baños', 'Villamuriel de Cerrato'],
  },
  {
    name: 'Pontevedra',
    cities: [
      'Vigo',
      'Pontevedra',
      'Vilagarcía de Arousa',
      'Redondela',
      'Cangas',
      'Marín',
      'Ponteareas',
      'Lalín',
      'Sanxenxo',
      'O Porriño',
    ],
  },
  {
    name: 'Salamanca',
    cities: [
      'Salamanca',
      'Béjar',
      'Ciudad Rodrigo',
      'Santa Marta de Tormes',
      'Villamayor',
      'Peñaranda de Bracamonte',
    ],
  },
  {
    name: 'Santa Cruz de Tenerife',
    cities: [
      'Santa Cruz de Tenerife',
      'San Cristóbal de La Laguna',
      'Arona',
      'Adeje',
      'La Orotava',
      'Granadilla de Abona',
      'Puerto de la Cruz',
      'Los Realejos',
      'Santa Cruz de La Palma',
      'San Sebastián de La Gomera',
      'Valverde',
    ],
  },
  {
    name: 'Segovia',
    cities: ['Segovia', 'Cuéllar', 'San Ildefonso', 'El Espinar', 'Palazuelos de Eresma'],
  },
  {
    name: 'Sevilla',
    cities: [
      'Sevilla',
      'Dos Hermanas',
      'Alcalá de Guadaíra',
      'Utrera',
      'Mairena del Aljarafe',
      'Écija',
      'La Rinconada',
      'Los Palacios y Villafranca',
      'Carmona',
      'Coria del Río',
      'Osuna',
    ],
  },
  {
    name: 'Soria',
    cities: ['Soria', 'Almazán', 'El Burgo de Osma', 'Ólvega', 'San Leonardo de Yagüe'],
  },
  {
    name: 'Tarragona',
    cities: [
      'Tarragona',
      'Reus',
      'Tortosa',
      'El Vendrell',
      'Cambrils',
      'Salou',
      'Valls',
      'Amposta',
      'Calafell',
    ],
  },
  {
    name: 'Teruel',
    cities: ['Teruel', 'Alcañiz', 'Andorra', 'Calamocha', 'Utrillas', 'Albarracín'],
  },
  {
    name: 'Toledo',
    cities: [
      'Toledo',
      'Talavera de la Reina',
      'Illescas',
      'Seseña',
      'Torrijos',
      'Sonseca',
      'Consuegra',
      'Quintanar de la Orden',
    ],
  },
  {
    name: 'Valencia',
    cities: [
      'Valencia',
      'Torrent',
      'Gandia',
      'Paterna',
      'Sagunto',
      'Mislata',
      'Burjassot',
      'Alzira',
      'Xàtiva',
      'Ontinyent',
      'Sueca',
      'Cullera',
    ],
  },
  {
    name: 'Valladolid',
    cities: [
      'Valladolid',
      'Medina del Campo',
      'Laguna de Duero',
      'Arroyo de la Encomienda',
      'Tordesillas',
      'Íscar',
    ],
  },
  {
    name: 'Zamora',
    cities: ['Zamora', 'Benavente', 'Toro', 'Puebla de Sanabria', 'Fuentesaúco'],
  },
  {
    name: 'Zaragoza',
    cities: [
      'Zaragoza',
      'Calatayud',
      'Utebo',
      'Ejea de los Caballeros',
      'Tarazona',
      'Caspe',
      'La Almunia de Doña Godina',
      'Cuarte de Huerva',
    ],
  },
];

/** Provincias ordenadas alfabéticamente, cada una con sus ciudades también ordenadas. */
export const SPAIN_PROVINCES: readonly SpainProvince[] = [...RAW_PROVINCES]
  .sort((a, b) => a.name.localeCompare(b.name, 'es'))
  .map((province) => ({ name: province.name, cities: sortEs(province.cities) }));

export function getProvinceCities(provinceName: string): readonly string[] {
  return SPAIN_PROVINCES.find((province) => province.name === provinceName)?.cities ?? [];
}

/** Valor del campo `location`: `"Ciudad, Provincia"`. */
export function formatSpainLocation(city: string, provinceName: string): string {
  return `${city}${LOCATION_SEPARATOR}${provinceName}`;
}

/**
 * Descompone un `location` guardado como `"Ciudad, Provincia"`. Devuelve `null` si no
 * corresponde a una ciudad del catálogo (p. ej. un borrador antiguo con texto libre).
 */
export function parseSpainLocation(
  location: string | null | undefined,
): { city: string; province: string } | null {
  if (!location) return null;
  const separatorIndex = location.lastIndexOf(LOCATION_SEPARATOR);
  if (separatorIndex <= 0) return null;
  const city = location.slice(0, separatorIndex).trim();
  const province = location.slice(separatorIndex + LOCATION_SEPARATOR.length).trim();
  return getProvinceCities(province).includes(city) ? { city, province } : null;
}
