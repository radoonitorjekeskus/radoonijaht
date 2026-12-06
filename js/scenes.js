import { translate } from './i18n.js';

export const levels = [
  { id: 'house_slab', icon: 'house' },
  { id: 'house_crawl', icon: 'layers' },
  { id: 'house_basement', icon: 'basement' },
  { id: 'workplace_basement', icon: 'office' },
];

const windowFrame = '<rect class="glass" x="-29" y="-25" width="58" height="50" rx="2"/><path class="detail" d="M0-24v48M-28 0h56"/>';
const vent = '<rect class="fixture" x="-26" y="-14" width="52" height="28" rx="3"/><path class="detail" d="M-17-6h34m-34 6h34m-34 6h34"/>';
const room = (x, y, label) => `<text class="room-label" x="${x}" y="${y}" text-anchor="middle">${label}</text>`;
const soil = (y, t) => `
  <path class="soil-fill" d="M0 ${y}H800V480H0Z"/>
  <path fill="url(#soil-grid)" d="M0 ${y}H800V480H0Z"/>
  <path class="earth-line" d="M0 ${y}H800"/>
  <path class="soil-layer" d="M0 416q88-16 195 0t195 0 205 0 205 0M0 454q90 10 174-2t200-1 206 4 220-3"/>
  ${room(103, 446, t('room_soil'))}`;
const tree = (x, y, size = 1) => `<g transform="translate(${x} ${y}) scale(${size})" class="landscape"><path d="M0 0v-70m0 22-13-15m13 26 12-15"/><path d="M-20-26q-18-7-10-25-3-16 12-23 3-17 19-17 18 2 19 18 17 10 13 27 1 17-17 21"/><path d="M-24 0h48"/></g>`;
const dimension = (x1, x2, y) => `<path class="dimension" d="M${x1} ${y - 7}v14m0-7H${x2}m0-7v14"/>`;
const stairs = (x, y, steps, tread, rise) =>
  `<path class="stair-flight" d="M${x} ${y}${`v-${rise}h${tread}`.repeat(steps)}"/>`;

const drawings = {
  house_slab: {
    structure: t => `
      ${soil(356, t)}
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
      ${room(357, 151, t('room_attic'))}${room(234, 217, t('room_bedroom'))}${room(424, 217, t('room_kitchen'))}
      ${dimension(146, 595, 408)}${room(372, 431, t('room_slab'))}`,
    objects: [
      ['s1_slab_crack', 274, 345, '<path class="accent-line" d="m-23-8 12 4 2 5 12-4 6 8 14 2"/><path class="detail" d="m-9 1-3 10m21-6 2 6"/>'],
      ['s1_wall_floor_joint', 151, 335, '<path class="accent-line" d="M-3-20v17h19m-13-8v3h13"/><path class="detail" d="M-8-20V4h21"/>'],
      ['s1_sewer_pipe', 402, 348, '<path class="pipe-outer" d="M0-20v44l22 10h23"/><path class="pipe-inner" d="M0-20v44l22 10h23"/><path class="accent-line" d="M-11-14h22m-23 8H12"/>'],
      ['s1_floor_drain', 488, 345, '<path class="pipe-outer" d="M-7 0v20q0 11 10 11t10-11v-2h10"/><path class="pipe-inner" d="M-7 0v20q0 11 10 11t10-11v-2h10"/><rect class="fixture" x="-16" y="-12" width="32" height="10" rx="2"/><path class="detail" d="M-8-9v4m8-4v4m8-4v4"/>'],
      ['s1_cable_duct', 561, 345, '<path class="pipe-outer" d="M0-36v59l-15 12"/><path class="pipe-inner" d="M0-36v59l-15 12"/><path class="accent-line" d="M-10-11h20M0-38l-8-9m8 9 10-8"/>'],
      ['s1_exhaust_fan', 507, 247, '<path class="fixture" d="M-7-35H7v25l20 12v8h-54V2l20-12Z"/><path class="detail" d="M-19 4h38m-27 14v9m8-9v11m8-11v9"/>'],
      ['s1_expansion_joint', 339, 348, '<path class="subroom" d="M-3-14h6v26H-3Z"/><path class="accent-line" d="M0-14v25"/>'],
      ['s1_roof_window', 447, 97, '<g transform="rotate(27)"><rect class="glass" x="-26" y="-8" width="52" height="16" rx="2"/><path class="detail" d="M-19-3h38m-19-4v14"/></g>'],
      ['s1_window_condensation', 216, 250, windowFrame + '<path class="accent-line" d="M-19 12q-4 5 0 6t0-6m8-4q-4 5 0 6t0-6m27 6q-4 5 0 6t0-6"/>'],
      ['s1_wifi_router', 302, 260, '<path class="fine" d="M-23 14h46"/><rect class="fixture" x="-15" y="-1" width="30" height="12" rx="3"/><path class="detail" d="M-12-1v-10m24 10v-10m-15 16h1m5 0h1m5 0h1"/>'],
    ],
  },
  house_crawl: {
    structure: t => `
      ${soil(333, t)}${tree(723, 333, .67)}
      <path class="subroom" d="M151 273H617V333H151Z"/>
      <path class="earth-line" d="M158 333H609"/>
      <path class="foundation" d="M128 255h27v38h-27zm0 52h27v55h-27zm-10 55h47v14h-47zM610 255h27v38h-27zm0 52h27v55h-27zm-10 55h47v14h-47z"/>
      <path class="room-fill" d="M137 133 628 85V256H137Z"/>
      <path class="attic" d="M137 133 628 85v65H137Z"/>
      <path class="timber" d="M126 251H637V260H126ZM137 260h482v16H137z"/>
      <path class="insulation" d="M163 270q8-11 16 0t16 0h15m14 0q8-11 16 0t16 0t16 0h15m75 0q8-11 16 0t16 0h11m46 0q8-11 16 0t16 0t16 0h17m50 0q8-11 16 0t16 0h9"/>
      <path class="timber-joists" d="M155 260v16m59-16v16m76-16v16m66-16v16m61-16v16m104-16v16m88-16v16"/>
      <path class="detail" d="M133 255h184m38 0h59m23 0h112m19 0h62"/>
      <path class="structure" d="M111 138 653 82M137 136v114m491-162v162M137 150h491M380 151v100"/>
      <path class="fine" d="M145 145 619 96M145 159h474m-464 6v81m463-81v81M155 169h78m-78 13h78m-78 13h55m-55 13h55m-55 13h55m-55 13h55M582 171h35m-35 13h35m-35 13h35m-35 13h35m-35 13h35m-35 13h35"/>
      <g transform="translate(565 192) scale(.8)">${windowFrame}</g>
      <path class="fixture" d="M484 200V76h18v124zM481 76h24v-7h-24z"/>
      <path class="fine" d="M488 81v114m8-114v114"/>
      <path class="airflow" d="M40 300h67m-8-5 8 5-8 5M163 300h82q13 0 23 8h86m-8-5 8 5-8 5M413 307h153q14 0 24-7h18m38 0h63m-8-5 8 5-8 5"/>
      ${room(277, 182, t('room_living'))}${room(420, 183, t('room_hall'))}
      ${room(379, 293, t('room_crawl'))}
      <rect class="diagram-bg detail-box" x="474" y="362" width="270" height="102" rx="4"/>
      <path class="detail" d="M499 393H719V428m0 10v13H499v-11m0-14v-20m0-9v-4m0 25h220"/>
      <path class="detail" d="M499 438h-9m9-10h-9m229 0h9m-9 10h9"/>
      <path class="airflow" d="M483 402h79m-8-5 8 5-8 5m-68 30h68m66 0h100m-8-5 8 5-8 5"/>
      ${room(608, 382, t('crawl_plan'))}
      ${room(607, 413, t('crawl_rear'))}${room(607, 449, t('crawl_front'))}`,
    objects: [
      ['s2_blocked_vents', 139, 301, '<path class="fixture" d="M-12-8h29V7h-29Z"/><path class="detail" d="M-10-4h25m-25 4h25m-25 4h25"/><path class="snow" d="M-54 32q11-10 18-11 10-19 20-16 9-11 16-6 10-3 15 13l9 20Z"/><path class="fine" d="M-12 9q8-7 16-4"/>', -19],
      ['s2c_one_side_vents', 716, 400, '<path class="accent-line" d="M3-7V17"/><path class="fine" d="M-7-7v24"/>'],
      ['s2_hatch', 334, 251, '<path class="subroom" d="M-22 2h44V9h-44Z"/><path class="fixture" d="m-23 1 43-12 2 5-45 12Z"/><path class="accent-line" d="M-4-7v-4l8-2 2 3"/>'],
      ['s2c_floor_penetration', 557, 265, '<path class="subroom" d="M-10-11h20v22h-20Z"/><path class="pipe-outer" d="M0-27v56"/><path class="pipe-inner" d="M0-27v56"/><path class="accent-line" d="M-12-12h5m14 0h5"/>'],
      ['s2_earth_floor', 286, 333, '<path class="soil-fill" d="M-34 1-24-4-11-1 0-5 11 0 23-3 35 1v9h-69Z"/><path class="earth-line" d="m-34 1 10-5 13 3 11-4 11 5 12-3 12 4"/>'],
      ['s2c_room_vent', 427, 263, '<path class="subroom" d="M-10-9h20v22h-20Z"/><path class="fixture" d="M-17-10h34v5h-34Z"/><path class="fine" d="M-12-8h24"/><path class="airflow" d="M0 24V1m-4 5 4-5 4 5"/>'],
      ['s2_fireplace', 493, 224, '<path class="fixture" d="M-24 29V-1l10-13v-11h28v11L24-1v30Z"/><path class="subroom" d="M-14 26V9q0-9 14-9t14 9v17Z"/><path class="accent-line" d="M0 23q-12-3-4-11l3 4 4-9q10 10-3 16Z"/>'],
      ['s2c_open_vent', 625, 301, '<path class="fixture" d="M-16-8h30V7h-30Z"/><path class="detail" d="M-14-4h27m-27 4h27m-27 4h27"/>'],
      ['s2c_smoke_detector', 315, 155, '<path class="fixture" d="M-14-5h28v5l-4 5h-20l-4-5Z"/><path class="detail" d="M-5 1h2m4 0h2m4 0h2"/>'],
      ['s2_bookshelf', 237, 226, '<path class="furnish" d="M-24-31h48v59h-48Z"/><path class="detail" d="M-24-12h48m-48 18h48m-41-33v15m7-15v15m8-14v14m8 2v16m8-16v16m-28 2v14m7-14v14m7-14v14"/>'],
    ],
  },
  house_basement: {
    structure: t => `
      ${soil(254, t)}${tree(69, 254, .71)}
      <path class="room-fill" d="M153 118 347 42l276 76v121H153Z"/>
      <path class="attic" d="M153 118 347 42l276 76Z"/>
      <path class="structure" d="M129 124 347 39l301 85M153 116v118m470-118v118M153 120h470"/>
      <path class="fine" d="M166 114 347 47l261 67M163 129h448m-447 7v93m449-92v91"/>
      <path class="subroom" d="M164 237h453v187H164Z"/>
      <path class="gravel" d="M165 437h450v18H165Z"/>
      <path fill="url(#soil-grid)" d="M165 437h450v18H165Z"/>
      <path class="foundation" d="M143 233h250v15H143zm424 0h75v15h-75zM143 248h25v205h-25zm473 0h25v103h-25zm0 117h25v88h-25zm-450 59h121v13H166zm156 0h295v13H322zM132 453h47v15h-47zm473 0h47v15h-47z"/>
      <path class="detail" d="M170 416v8h24M145 269h22m-22 13h22m-22 13h22m-22 51h22m-22 13h22m-22 13h22m-22 13h22m-22 13h22m-22 13h22"/>
      <path class="furnish" d="M180 203h86v24h-86zm0-13h20v13h-20zm9 37v6m68-6v6M288 184h34v49h-34z"/>
      <path class="detail" d="M289 198h32m-32 15h32m-24-25v10m8 1v14m8 0v15"/>
      <g transform="translate(212 159) scale(.68)">${windowFrame}</g>
      <g transform="translate(423 157) scale(.63)">${windowFrame}</g>
      ${stairs(385, 424, 14, 13, 13.6)}
      <path class="fine" d="M389 383 560 207m-117 121v32m56-93v32"/>
      <path class="airflow" d="M367 377q36-29 70-68l87-92q16-14 30-24m-10 1 10-1-3 9"/>
      <path class="pipe-outer" d="M724 238V479m0-121H584v-31"/><path class="pipe-inner" d="M724 238V479m0-121H584v-31"/>
      ${room(360, 92, t('room_attic'))}${room(254, 179, t('room_living'))}
      ${room(468, 181, t('room_hall'))}${room(558, 151, t('room_utility'))}
      ${room(301, 277, t('room_basement'))}`,
    objects: [
      ['s2_hollow_block_wall', 153, 318, '<path class="fixture" d="M-10-23h26v48h-26Z"/><path class="detail" d="M-10-11h26m-26 13h26m-26 13h26M2-23v12m0 13v13"/><path class="subroom" d="M-6-8h6v7h-6Zm11 0h6v7H5Z"/>'],
      ['s2_wall_crack', 627, 302, '<path class="accent-line" d="m-6-23 6 12-5 7 11 7-5 10 5 11"/>'],
      ['s2b_wall_floor_joint', 169, 417, '<path class="accent-line" d="M-6-13v18h23m-23 4h23"/>'],
      ['s2_sump_pit', 305, 424, '<path class="fixture" d="M-19-2h38l-4 29h-30z"/><ellipse class="subroom" cy="-2" rx="19" ry="6"/><path class="detail" d="M-12 17q6-4 12 0t12 0m-5-14v-17h11"/>'],
      ['s2b_pipe_entry', 628, 358, '<path class="accent-line" d="M-12-9h25m-25 18h25"/><path class="detail" d="M-13-7v14m29-14v14"/>'],
      ['s2b_stair_door', 566, 200, '<path class="fixture" d="M-11 34v-70h22v70h-6v-64H-5v64Z"/><path class="glass" d="m5-30 27 9v62l-27-7Z"/><path class="detail" d="M24 10h4"/>'],
      ['s2_drilled_well', 724, 243, '<path class="fixture" d="M-12-3h24v15h-24Z M-18-3 0-19 18-3Z"/><path class="detail" d="M-5 3h10m-10 5h10"/>'],
      ['s2_roof_stain', 492, 124, '<path class="furnish" d="M-26-2q3-6 14-3 8-7 19-1 9-2 18 5l-8 6q-18 6-43-1Z"/><path class="accent-line" d="m-15 2 7-2m6 2 9-3m3 4 8-2"/>'],
      ['s2_old_fusebox', 235, 308, '<rect class="fixture" x="-17" y="-20" width="34" height="40" rx="3"/><path class="detail" d="M-10-12h20m-20 5h20m-20 5h20m-20 5h20"/><path class="accent-line" d="m2 8-5 5h5l-3 4"/>'],
      ['s2b_preserves', 241, 391, '<path class="furnish" d="M-26-27h52v61h-52Z"/><path class="detail" d="M-25-3h50m-50 24h50M-19-6v-12h8v12zm13 0v-12h8v12zm13 0v-12h8v12zm7 24V6h8v12zm-17 0V6h8v12z"/>'],
    ],
  },
  workplace_basement: {
    structure: t => `
      ${soil(258, t)}${tree(719, 258, .83)}
      <path class="room-fill" d="M147 66h502v351H147Z"/>
      <path class="subroom" d="M152 249h493v169H152Z"/>
      <path class="gravel" d="M154 435h489v17H154Z"/><path fill="url(#soil-grid)" d="M154 435h489v17H154Z"/>
      <path class="structure" d="M129 66h537m-519 0v174m502-174v174M147 154h377m84 0h41M147 238h373m115 0h14"/>
      <path class="fine" d="M132 57h529m-504 20h482M157 164h353M157 231h367"/>
      <path class="foundation" d="M138 242h382v12H138zm497 0h23v12h-23zM138 254h17v197h-17zm503 0h17v197h-17zM142 418h511v17H142zm-15 33h39v13h-39zm502 0h39v13h-39z"/>
      <path class="detail" d="M155 259h350m-350 147h69m244 0h42m0-150v79"/>
      <path class="furnish" d="M218 391h108v8H218zm7 8v19m94-19v19M320 202h81v9h-81zm7 9v20m67-20v20"/>
      <path class="pipe-outer" d="M111 216h51v59h157v5"/><path class="pipe-inner" d="M111 216h51v59h157v5"/>
      <path class="detail" d="M106 207v20m-5-17h4m-4 7h4m-4 7h4"/>
      ${stairs(510, 418, 14, 9.5, 12.5)}${stairs(643, 243, 10, -12, 8.9)}
      <path class="fine" d="M521 389 641 228m-63 85v13m34-60v13"/>
      <path class="airflow" d="M504 385h23q14 0 23-16l69-91q7-10 7-20v-35m-5 8 5-8 5 8"/>
      <path class="fixture" d="M433 255h37v13h-37Z"/><path class="detail" d="M438 261h27"/>
      <path class="airflow" d="M452 289v-16m-4 5 4-5 4 5"/>
      <g transform="translate(224 112) scale(.82)">${windowFrame}</g>
      <g transform="translate(324 112) scale(.82)">${windowFrame}</g>
      <g transform="translate(226 192) scale(.68)">${windowFrame}</g>
      <path class="fine" d="M432 176h40v52h-40zM437 228v-45h30v45m-26-22h5"/>
      ${room(437, 111, t('room_upper'))}${room(330, 186, t('room_ground'))}
      ${room(292, 333, t('room_office'))}${room(585, 375, t('room_stairs'))}`,
    objects: [
      ['s3_riser_gaps', 202, 242, '<path class="subroom" d="M-19-7h38v19h-38Z"/><path class="pipe-outer" d="M-8-38v99m16-99v99"/><path class="pipe-inner" d="M-8-38v99m16-99v99"/><path class="accent-line" d="M-19-5h38m-38 15h38"/>'],
      ['s3_basement_door', 509, 380, '<path class="fixture" d="M-19 38v-80h37v80h-6v-73h-25v73Z"/><path class="glass" d="m-12-35 32 12v67l-32-9Z"/><path class="accent-line" d="M12 12h4"/>'],
      ['s3_sealed_vents', 319, 287, vent + '<path class="accent-line" d="m-22-10 44 20m0-20-44 20"/>'],
      ['s3_basement_floor', 341, 423, '<path class="accent-line" d="m-30-6 13 2 6 5 10-4 8 9 10-3 13 6m-42-9-5 12m23-6-4 9"/>'],
      ['s3_cleanout', 421, 386, '<path class="pipe-outer" d="M-34 19h76m-42 0v-24m-34 24v44"/><path class="pipe-inner" d="M-34 19h76m-42 0v-24m-34 24v44"/><ellipse class="subroom" cy="-6" rx="12" ry="5"/><path class="accent-line" d="m8-23 19 7-3 6-19-7Z"/>'],
      ['s3_printer', 262, 374, '<path class="fixture" d="M-21-9h42v19h-42zm8-1v-11h25v11z"/><path class="glass" d="M-12 7h23v10h-23z"/><path class="detail" d="M-13 0h26m2-4h2"/>'],
      ['s3_air_conditioner', 403, 322, '<rect class="fixture" x="-31" y="-9" width="62" height="18" rx="5"/><path class="detail" d="M-24 4h48m-6-9h4m-30 17 2 7m10-7 2 7"/>'],
      ['s3_top_floor_window', 564, 108, windowFrame + '<path class="glass" d="M0-24 21-16v47L0 24Z"/><path class="detail" d="M9 2h7"/>'],
    ],
  },
};

export function sceneMarkup(level, objects, language, preview = false) {
  const t = (key, values) => translate(language, key, values);
  const site = t('level_' + level.id);
  const drawing = drawings[level.id];
  const ids = new Set(objects.map(object => object.id));
  if (drawing.objects.length !== ids.size || new Set(drawing.objects.map(([id]) => id)).size !== ids.size
      || drawing.objects.some(([id]) => !ids.has(id))) {
    throw new Error(t('csvDrawing', { site }));
  }
  return `<svg class="scene-svg${preview ? ' preview-svg' : ''}" viewBox="0 0 800 480" xmlns="http://www.w3.org/2000/svg"
    role="${preview ? 'img' : 'group'}" aria-label="${t('crossSection', { site })}" data-scene="${level.id}">
    <defs>
      <pattern id="blueprint-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#38506a" stroke-width="1" opacity=".42"/></pattern>
      <pattern id="soil-grid" width="24" height="17" patternUnits="userSpaceOnUse"><path d="m4 5 3 1m9 6 2-1" stroke="#886e57" stroke-width="1.25" opacity=".56"/></pattern>
    </defs>
    <g pointer-events="none">
      <rect width="800" height="480" class="diagram-bg"/><rect width="800" height="480" fill="url(#blueprint-grid)"/>
      ${drawing.structure(t)}
    </g>
    ${drawing.objects.map(([id, x, y, graphic, badgeX = 19]) => `
      <g id="${id}" class="scene-object" transform="translate(${x} ${y})"${preview ? '' : ` role="button" tabindex="0" aria-label="${t(id)}"`}>
        ${graphic}
        <circle class="target-hit" r="27.5"/>
        <circle class="target-ring" r="26"/>
        <g transform="translate(${badgeX} -19)">
          <circle class="target-dot" r="8"/>
          <path class="target-plus" d="M-4 0h8M0-4v8"/>
        </g>
      </g>`).join('')}
  </svg>`;
}
