export const levels = [
  { id: 'house_slab', title: 'Slab-on-ground house', description: 'Survey a single-storey home built directly on a concrete slab.', icon: 'house' },
  { id: 'house_basement', title: 'House with basement and crawl space', description: 'Inspect the spaces below a family home and trace how air moves between floors.', icon: 'basement' },
  { id: 'office_ground', title: 'Ground-floor office in an old apartment building', description: 'Follow shared services from the basement into a renovated office.', icon: 'office' },
];

const windowFrame = '<rect class="glass" x="-29" y="-25" width="58" height="50" rx="2"/><path class="detail" d="M0-24v48M-28 0h56"/>';
const vent = '<rect class="fixture" x="-26" y="-14" width="52" height="28" rx="3"/><path class="detail" d="M-17-6h34m-34 6h34m-34 6h34"/>';
const plant = '<path class="furnish" d="M-11 0h22l-4 23H-7ZM0 0c0-16-3-24-14-26C-15-14-7-8 0-5c4-13 13-16 19-16C17-10 10-4 0 0Z"/>';
const room = (x, y, label) => `<text class="room-label" x="${x}" y="${y}" text-anchor="middle">${label}</text>`;
const soil = y => `
  <path class="soil-fill" d="M0 ${y}H800V480H0Z"/>
  <path fill="url(#soil-grid)" d="M0 ${y}H800V480H0Z"/>
  <path class="earth-line" d="M0 ${y}H800"/>
  <path class="soil-layer" d="M0 416q88-16 195 0t195 0 205 0 205 0M0 454q90 10 174-2t200-1 206 4 220-3"/>
  ${room(103, 446, 'SOIL')}`;
const tree = (x, y, size = 1) => `<g transform="translate(${x} ${y}) scale(${size})" class="landscape"><path d="M0 0v-70m0 22-13-15m13 26 12-15"/><path d="M-20-26q-18-7-10-25-3-16 12-23 3-17 19-17 18 2 19 18 17 10 13 27 1 17-17 21"/><path d="M-24 0h48"/></g>`;
const dimension = (x1, x2, y) => `<path class="dimension" d="M${x1} ${y - 7}v14m0-7H${x2}m0-7v14"/>`;

const drawings = {
  house_slab: {
    structure: `
      ${soil(356)}
      ${tree(698, 356)}${tree(746, 356, .65)}
      <path class="room-fill" d="M147 167 370 55l223 112v169H147Z"/>
      <path class="attic" d="M147 167 370 55l223 112Z"/>
      <path class="structure" d="M121 177 370 51l249 126M146 166v169m448-169v169M146 182h448M327 182v154"/>
      <path class="fine" d="M155 164 370 58l214 106M154 173h433M156 191v136m429-136v136M335 191v136"/>
      <path class="foundation" d="M138 333h465v26H138zM145 359h28v29h-46v-11h18zm423 0h28v18h18v11h-46z"/>
      <path class="gravel" d="M173 359h395v20H173Z"/>
      <path fill="url(#soil-grid)" d="M174 359h393v20H174Z"/>
      <path class="furnish" d="M169 306h118v20H169zM169 277h27v29h-27zm34 14h72v15h-72zM184 326v7m91-7v7M354 288h95v45h-95zM354 294h95m-63 2v37m32-37v37M492 289h71v44h-71zM492 294h71"/>
      <path class="fine" d="M404 288v-10q0-9 10-9t10 10h-8m102 33v10m18-10v10M454 215h87"/>
      <path class="landscape" d="M91 356h47m465 0h73M89 355l-5-8m10 8 6-7m556 8 6-8"/>
      ${room(357, 151, 'ATTIC')}${room(234, 217, 'BEDROOM')}${room(424, 217, 'KITCHEN')}
      ${dimension(146, 595, 408)}${room(372, 431, 'CONCRETE SLAB / GROUND CONTACT')}`,
    objects: [
      ['s1_slab_crack', 274, 345, 'Slab detail', '<path class="accent-line" d="m-23-8 12 4 2 5 12-4 6 8 14 2"/><path class="detail" d="m-9 1-3 10m21-6 2 6"/>'],
      ['s1_wall_floor_joint', 151, 335, 'Foundation edge', '<path class="accent-line" d="M-3-20v17h19m-13-8v3h13"/><path class="detail" d="M-8-20V4h21"/>'],
      ['s1_sewer_pipe', 402, 348, 'Waste pipe', '<path class="pipe-outer" d="M0-20v44l22 10h23"/><path class="pipe-inner" d="M0-20v44l22 10h23"/><path class="accent-line" d="M-11-14h22m-23 8H12"/>'],
      ['s1_floor_drain', 488, 345, 'Floor drain', '<path class="pipe-outer" d="M-7 0v20q0 11 10 11t10-11v-2h10"/><path class="pipe-inner" d="M-7 0v20q0 11 10 11t10-11v-2h10"/><rect class="fixture" x="-16" y="-12" width="32" height="10" rx="2"/><path class="detail" d="M-8-9v4m8-4v4m8-4v4"/>'],
      ['s1_cable_duct', 561, 345, 'Cable conduit', '<path class="pipe-outer" d="M0-36v59l-15 12"/><path class="pipe-inner" d="M0-36v59l-15 12"/><path class="accent-line" d="M-10-11h20M0-38l-8-9m8 9 10-8"/>'],
      ['s1_exhaust_fan', 507, 247, 'Kitchen hood', '<path class="fixture" d="M-7-35H7v25l20 12v8h-54V2l20-12Z"/><path class="detail" d="M-19 4h38m-27 14v9m8-9v11m8-11v9"/>'],
      ['s1_roof_window', 447, 97, 'Roof window', '<g transform="rotate(27)"><rect class="glass" x="-26" y="-8" width="52" height="16" rx="2"/><path class="detail" d="M-19-3h38m-19-4v14"/></g>'],
      ['s1_window_condensation', 216, 250, 'Bedroom window', windowFrame + '<path class="accent-line" d="M-19 12q-4 5 0 6t0-6m8-4q-4 5 0 6t0-6m27 6q-4 5 0 6t0-6"/>'],
      ['s1_wifi_router', 302, 260, 'Shelf device', '<path class="fine" d="M-23 14h46"/><rect class="fixture" x="-15" y="-1" width="30" height="12" rx="3"/><path class="detail" d="M-12-1v-10m24 10v-10m-15 16h1m5 0h1m5 0h1"/>'],
    ],
  },
  house_basement: {
    structure: `
      ${soil(253)}${tree(66, 253, .65)}${tree(737, 253, .75)}
      <path class="room-fill" d="M161 128 400 39l239 89v274H377v-50H161Z"/>
      <path class="attic" d="M161 128 400 39l239 89Z"/>
      <path class="subroom" d="M162 259h210v87H162zm217 0h257v140H379z"/>
      <path class="structure" d="M133 138 400 34l267 104m-506-10v128m478-128v128M161 146h478M391 146v106"/>
      <path class="foundation" d="M153 246h495v17H153zm0 17h17v91h-17zm213 0h17v144h-17zm265 0h17v144h-17zM372 396h270v13H372z"/>
      <path class="furnish" d="M201 215h88v30h-88zm0-18h22v18h-22zm28 7h56v11h-56zM459 228h62v17h-62zm49-32h13v32h-13z"/>
      <path class="fine" d="M174 152h452m-446 17h24m-12-12v24m220-10h35v34h-35zm11 0v34m-11-17h35M493 149v28m-10 0h20M447 385h60m-50 0v-13h50v-13h-37v-13h37v-13h-23v-13h23"/>
      <path class="earth-line" d="M173 346h193"/>
      ${room(273, 188, 'LIVING ROOM')}${room(487, 190, 'UTILITY ROOM')}
      ${room(265, 300, 'CRAWL SPACE')}${room(501, 308, 'BASEMENT')}`,
    objects: [
      ['s2_earth_floor', 274, 345, 'Crawl-space floor', '<path class="soil-fill" d="M-42 2-30-4-20 1-7-7 8-2 17-6 30 1l14-4v15h-86z"/><path class="accent-line" d="m-40 2 10-6 10 5 13-8 15 5 9-4 13 7 11-4"/><path class="detail" d="m-24 7 4 1m17 0 4 1m14-2 3 2"/>'],
      ['s2_blocked_vents', 161, 283, 'Crawl-space vent', '<g transform="scale(.68)">' + vent + '</g><path class="accent-line" d="m-15-8 30 16m0-16-30 16"/>'],
      ['s2_hollow_block_wall', 375, 352, 'Block partition', '<rect class="fixture" x="-12" y="-23" width="25" height="50"/><path class="detail" d="M-12-11h25m-25 13h25m-25 13h25M0-23v12m0 13v13"/><rect class="subroom" x="-7" y="-8" width="5" height="6"/><rect class="subroom" x="3" y="-8" width="5" height="6"/>'],
      ['s2_wall_crack', 640, 323, 'Basement wall detail', '<path class="accent-line" d="m-8-24 5 12-4 8 10 7-5 10 7 11"/>'],
      ['s2_hatch', 321, 249, 'Floor hatch', '<path class="fixture" d="M-26 1h52v10h-52zM-26 0l48-10 2 5-49 10Z"/><path class="accent-line" d="M-6-4v-5l10-2 2 4"/>'],
      ['s2_sump_pit', 549, 397, 'Drainage pit', '<path class="fixture" d="M-25-2h50l-5 25h-40z"/><ellipse class="subroom" cy="-2" rx="25" ry="7"/><path class="accent-line" d="M-16 13q8-5 16 0t16 0"/>'],
      ['s2_fireplace', 354, 205, 'Fireplace', '<path class="fixture" d="M-19 23V-2l9-10v-29h20v29L19-2v25z"/><path class="subroom" d="M-11 21V5q0-7 11-7t11 7v16z"/><path class="accent-line" d="M0 18q-12-3-4-10l3 4 4-8q10 10-3 14Z"/>'],
      ['s2_drilled_well', 714, 222, 'Well head', '<path class="pipe-outer" d="M0 12v142H-68"/><path class="pipe-inner" d="M0 12v142H-68"/><path class="fixture" d="M-12 9h24v22h-24zM-18 9 0-7 18 9Z"/><path class="detail" d="M-5 15h10m-10 7h10"/>'],
      ['s2_roof_stain', 470, 139, 'Ceiling patch', '<path class="furnish" d="M-26 6q0-8 9-8l6 1q8-9 19-3l6 3q10-2 13 5l-8 4h-42z"/><path class="accent-line" d="m-15 5 7-2m6 2 9-3m3 4 8-2"/>'],
      ['s2_old_fusebox', 581, 184, 'Electrical panel', '<rect class="fixture" x="-17" y="-20" width="34" height="40" rx="3"/><path class="detail" d="M-10-12h20m-20 5h20m-20 5h20m-20 5h20m-20 5h20"/><path class="accent-line" d="m2 11-5 5h5l-3 4"/>'],
      ['s2_bookshelf', 206, 164, 'Bookshelf', '<path class="fixture" d="M-26-14h52v26h-52Z"/><path class="detail" d="M-26 5h52m-43-15V5m7-15V5m17-13V5m7-13V5m4-12 4 12"/>'],
    ],
  },
  office_ground: {
    structure: `
      ${soil(321)}${tree(704, 321, .88)}
      <path class="room-fill" d="M152 70h487v347H152z"/>
      <path class="subroom" d="M154 326h483v89H154z"/>
      <path class="attic" d="M156 72h480v88H156z"/>
      <path class="structure" d="M135 71h520m-502 3v248m486-248v248M153 166h486M521 168v152M153 321h486"/>
      <path class="foundation" d="M144 325h18v91h-18zm486 0h18v91h-18zM144 415h504v16H144z"/>
      <path class="fine" d="M146 62h496m-479 21h465M163 174h464M162 312h470M165 343h465m-465 62h465"/>
      <path class="furnish" d="M210 258h99v8h-99zm9 8v46m77-46v46m-65-58v-22h30v22zm14 0v4M329 295h105v17H329zm12-11h36v11h-36z"/>
      <g transform="translate(472 289)">${plant}</g>
      <path class="fine" d="M543 246h72m-72 0v-10h10v-9h10v-10h10v-10h10v-10h10v-10h10m-45 117h57m-66 0v-10h10v-9h10v-10h10v-10h10v-10h10v-9"/>
      <path class="fine" d="M187 95h61v43h-61zm30 0v43m-30-22h61M294 95h61v43h-61zm30 0v43m-30-22h61"/>
      ${room(292, 153, 'UPPER FLOOR')}${room(286, 208, 'GROUND-FLOOR OFFICE')}
      ${room(583, 274, 'STAIRWELL')}${room(291, 366, 'SHARED BASEMENT')}`,
    objects: [
      ['s3_riser_gaps', 199, 321, 'Heating risers', '<path class="pipe-outer" d="M-7-35v80m14-80v80"/><path class="pipe-inner" d="M-7-35v80m14-80v80"/><path class="accent-line" d="M-17-5h34m-34 10h34"/>'],
      ['s3_basement_door', 541, 375, 'Basement stair door', '<path class="fixture" d="M-21 34v-69h42v69z"/><path class="subroom" d="M-15 31v-60h29v60z"/><path class="glass" d="m-14-29 36 10v61l-36-11Z"/><path class="accent-line" d="M13 11h5"/>'],
      ['s3_sealed_vents', 466, 238, 'Office grille', vent + '<path class="accent-line" d="m-22-10 44 20m0-20-44 20"/>'],
      ['s3_basement_floor', 306, 417, 'Basement floor detail', '<path class="accent-line" d="m-31-9 13 2 7 5 10-4 8 9 10-3 14 6m-42-9-5 12m23-6-4 9"/>'],
      ['s3_cleanout', 434, 389, 'Sewer cleanout', '<path class="pipe-outer" d="M-46 12h92M0 12V-9"/><path class="pipe-inner" d="M-46 12h92M0 12V-9"/><ellipse class="fixture" cy="-13" rx="12" ry="5"/><path class="accent-line" d="m8-25 19 7-3 6-19-7Z"/>'],
      ['s3_printer', 391, 275, 'Office printer', '<path class="fixture" d="M-21-9h42v19h-42zm8-1v-11h25v11z"/><path class="glass" d="M-12 7h23v10h-23z"/><path class="detail" d="M-13 0h26m2-4h2"/>'],
      ['s3_air_conditioner', 453, 184, 'Wall unit', '<rect class="fixture" x="-31" y="-9" width="62" height="18" rx="5"/><path class="detail" d="M-24 4h48m-6-9h4m-30 17 2 7m10-7 2 7"/>'],
      ['s3_top_floor_window', 557, 113, 'Upper-floor window', windowFrame + '<path class="glass" d="M0-24 21-16v47L0 24Z"/><path class="detail" d="M9 2h7"/>'],
    ],
  },
};

export function sceneMarkup(level, objects, preview = false) {
  const drawing = drawings[level.id];
  const ids = new Set(objects.map(object => object.id));
  if (drawing.objects.length !== ids.size || new Set(drawing.objects.map(([id]) => id)).size !== ids.size
      || drawing.objects.some(([id]) => !ids.has(id))) {
    throw new Error('CSV objects do not match the drawing for ' + level.id + '.');
  }
  return `<svg class="scene-svg${preview ? ' preview-svg' : ''}" viewBox="0 0 800 480" xmlns="http://www.w3.org/2000/svg"
    role="${preview ? 'img' : 'group'}" aria-label="${level.title} cross-section" data-scene="${level.id}">
    <defs>
      <pattern id="blueprint-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#38506a" stroke-width="1" opacity=".42"/></pattern>
      <pattern id="soil-grid" width="24" height="17" patternUnits="userSpaceOnUse"><path d="m4 5 3 1m9 6 2-1" stroke="#886e57" stroke-width="1.25" opacity=".56"/></pattern>
    </defs>
    <rect width="800" height="480" class="diagram-bg"/><rect width="800" height="480" fill="url(#blueprint-grid)"/>
    ${drawing.structure}
    ${drawing.objects.map(([id, x, y, name, graphic]) => `
      <g id="${id}" class="scene-object" transform="translate(${x} ${y})"${preview ? '' : ` role="button" tabindex="0" aria-label="${name}"`}>
        ${graphic}
        <circle class="target-hit" r="28"/>
        <circle class="target-ring" r="26"/>
        <circle class="target-dot" cx="19" cy="-19" r="8"/>
        <path class="target-plus" d="M15-19h8m-4-4v8"/>
      </g>`).join('')}
  </svg>`;
}
