import { levels } from './scenes.js';
import { translate } from './i18n.js';

export function parseCSV(source, language = 'en') {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
    } else if (char === '"' && field === '') {
      quoted = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n' || char === '\r') {
      rows.push([...row, field]);
      row = [];
      field = '';
      if (char === '\r' && source[i + 1] === '\n') i++;
    } else {
      field += char;
    }
  }
  if (quoted) throw new Error(translate(language, 'csvQuotes'));
  if (row.length || field) rows.push([...row, field]);
  return rows.filter(cells => cells.some(cell => cell.trim()));
}

export function readHazards(source, language = 'en') {
  const [header, ...records] = parseCSV(source.replace(/^\uFEFF/, ''), language);
  if (header?.join(',') !== 'id,scene,label,is_hazard,category,explanation,mitigation,points') {
    throw new Error(translate(language, 'csvColumns'));
  }
  const byScene = new Map(levels.map(({ id }) => [id, []]));
  const byId = new Map();
  for (const [index, record] of records.entries()) {
    const [id, scene, label, flag, category, explanation, mitigation, pointsText] = record.map(cell => cell.trim());
    const points = Number(pointsText);
    if (record.length !== header.length || !/^[\w-]+$/.test(id) || byId.has(id) || !byScene.has(scene)
      || !label || !category || !explanation || !['0', '1'].includes(flag)
      || !/^\d+$/.test(pointsText) || !Number.isSafeInteger(points)
      || (flag === '1' ? !mitigation : points !== 0 || mitigation)) {
      throw new Error(translate(language, 'csvObject', { line: index + 2 }));
    }
    const object = { id, scene, label, isHazard: flag === '1', category, explanation, mitigation, points };
    byId.set(id, object);
    byScene.get(scene).push(object);
  }
  const mitigations = [...new Map([...byId.values()].filter(item => item.isHazard)
    .map(item => [item.mitigation, item])).values()];
  if (mitigations.length < 3 || [...byScene.values()].some(items => !items.some(item => item.isHazard))) {
    throw new Error(translate(language, 'csvMitigations'));
  }
  return { byScene, byId, mitigations };
}

export async function loadHazards(language = 'en') {
  const file = language === 'et' ? 'hazards_et.csv' : 'hazards.csv';
  let source;
  try {
    const response = await fetch(new URL('../' + file, import.meta.url));
    if (response.ok) source = await response.text();
  } catch {
    // Network errors use the same localized message as HTTP errors.
  }
  if (source === undefined) throw new Error(translate(language, 'csvLoad', { file }));
  return readHazards(source, language);
}
