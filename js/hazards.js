import { levels } from './scenes.js';

export function parseCSV(source) {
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
  if (quoted) throw new Error('Unclosed quoted field in hazards.csv.');
  if (row.length || field) rows.push([...row, field]);
  return rows.filter(cells => cells.some(cell => cell.trim()));
}

export function readHazards(source) {
  const [header, ...records] = parseCSV(source.replace(/^\uFEFF/, ''));
  if (header?.join(',') !== 'id,scene,label,is_hazard,category,explanation,mitigation,points') {
    throw new Error('Unexpected columns in hazards.csv.');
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
      throw new Error('Invalid object in hazards.csv on record ' + (index + 2) + '.');
    }
    const object = { id, scene, label, isHazard: flag === '1', category, explanation, mitigation, points };
    byId.set(id, object);
    byScene.get(scene).push(object);
  }
  const mitigations = [...new Set([...byId.values()].filter(item => item.isHazard).map(item => item.mitigation))];
  if (mitigations.length < 3 || [...byScene.values()].some(items => !items.some(item => item.isHazard))) {
    throw new Error('Each scene needs hazards and the CSV needs at least three distinct mitigations.');
  }
  return { byScene, byId, mitigations };
}

export async function loadHazards() {
  const response = await fetch(new URL('../hazards.csv', import.meta.url));
  if (!response.ok) throw new Error('Could not load hazards.csv.');
  return readHazards(await response.text());
}
