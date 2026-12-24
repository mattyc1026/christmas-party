import {MGS} from './list.js';import {F} from './ffa.js';import {A} from './arenas.js';import {T} from './team.js';import {S} from './solos.js';import {granny} from './chase.js';import {X} from './more.js';
const M={...F,...A,...T,...S,granny,...X};export const DEF=Object.fromEntries(MGS.map(m=>[m.id,{...m,make:M[m.id]}]));
export {MGS};
