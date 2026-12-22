/**
 * Maakt van het vrije veld "Place bought" een nette aankoopplek.
 *   place  nette naam ("Discogs: RecordHustler", "Marktplaats Nijmegen", "Rataplan Berkel")
 *   type   soort: Discogs, Marktplaats, Kringloop, Platenzaak, Online winkel, Markt of beurs,
 *          Digitaal, Gekregen, Eigen collectie, Overig
 * Persoonlijke notities en namen van gevers of verkopers komen niet in de openbare uitvoer;
 * de volledige tekst blijft gewoon in Discogs staan. Uitzondering: "Collectie <naam>".
 */
const key = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

// Zelfde plek, andere schrijfwijze (sleutel -> nette naam)
const SAME = {
  recordhustler: 'RecordHustler', falconvinyl: 'Falcon-Vinyl', remyrecords: 'Remy-Records',
  opnieuwco: 'Opnieuw & Co', opnieuwencorotterdam: 'Opnieuw & Co', opnieuwenco: 'Opnieuw & Co',
  jongensvanhemmesgroningen: 'Jongens van Hemmes', platogroningen: 'Plato Groningen',
  platenbeursxxllaurenskerk: 'Platenbeurs XXL Rotterdam',
};
// Bij Marktplaats alleen plaatsnamen bewaren, geen namen van verkopers
const TOWNS = ['Nijmegen', 'Pijnacker', 'Berkel', 'Schiebroek', 'Rotterdam', 'Zoetermeer', 'Delft', 'Bleiswijk', 'Bergschenhoek', 'Den Haag', 'Gouda', 'Groningen', 'Capelle', 'Schiedam', 'Vlaardingen'];

const TYPES = [
  ['Kringloop', /rataplan|springplank|opnieuw|het goed|kringloop|mamamini|happy cash|keigoed/i],
  ['Markt of beurs', /beurs|\bmarkt\b|brocante|vide.?grenier/i],
  ['Digitaal', /bandcamp|qobuz|beatport/i],
  ['Online winkel', /bol\.com|amazon|imusic|prestomusic|sellaband/i],
  ['Platenzaak', /plato\b|elpee|swingmaster|jongens van hemmes|plaatboef|cup of vinyl|demonfuzz|soundz|all records|bookidisk/i],
];

export function tidyPlace(raw, price) {
  let t = String(raw ?? '').replace(/\s+/g, ' ').replace(/\s*-->.*$/, '').trim();
  if (!t) return null;
  if (/legacy|\b(oude|eigen) collectie\b|^(collectie eric|eric'?s? collectie)$/i.test(t)) return { place: 'Eigen oude collectie', type: 'Eigen collectie' };
  if (/^collectie /i.test(t)) return { place: t.split(/[.,;(]/)[0].trim().slice(0, 40), type: 'Gekregen' };
  if (/gekregen|\bgehad\b|\b[ck]ado\b|cadeau|koorgenoot|^(van|from) |^erik$/i.test(t)) return { place: 'Gekregen', type: 'Gekregen' };
  if (/discogs/i.test(t)) {
    const seller = t.replace(/discogs(\.com)?/i, '').replace(/^[\s\-–:/()]+|[\s\-–:/()]+$/g, '').split(' - ')[0].trim();
    const nice = SAME[key(seller)] ?? seller;
    return { place: nice ? `Discogs: ${nice}` : 'Discogs', type: 'Discogs' };
  }
  if (/mark(t)?plaats/i.test(t)) {
    const town = TOWNS.find((x) => new RegExp(`\\b${x}\\b`, 'i').test(t));
    return { place: town ? `Marktplaats ${town}` : 'Marktplaats', type: 'Marktplaats' };
  }
  t = SAME[key(t)] ?? t.replace(/^bandcamp\.com$/i, 'Bandcamp');
  const type = TYPES.find(([, re]) => re.test(t))?.[0] ?? (price === 0 ? 'Gekregen' : 'Overig');
  // Een lange tekst is een notitie, geen winkelnaam
  return { place: t.length > 45 ? type : t, type };
}

/** gekocht / gekregen / eigen; null als er niets is ingevuld. */
export function howAcquired(place, price) {
  if (place?.type === 'Eigen collectie') return 'eigen';
  if (price > 0) return 'gekocht';
  if (place?.type === 'Gekregen' || price === 0) return 'gekregen';
  return place ? 'gekocht' : null;
}
