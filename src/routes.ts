/* Route metadata for the trace-a-route wall.
   Hold positions live in the SVG markup (single source of truth);
   this file carries the beta. */

export interface Problem {
  id: string;
  name: string;
  grade: string;
  setter: string;
  beta: string;
}

export const PROBLEMS: Problem[] = [
  {
    id: 'sundial',
    name: 'Sundial',
    grade: 'V0',
    setter: 'Priya',
    beta: 'Big friendly jugs the whole way up. Your first-ever problem probably lives here.',
  },
  {
    id: 'chalkline',
    name: 'Chalk Line',
    grade: 'V2',
    setter: 'Moss',
    beta: 'The traverse at half-height teaches you feet. The holds are better than they look.',
  },
  {
    id: 'ember',
    name: 'Ember',
    grade: 'V4',
    setter: 'Priya',
    beta: 'One committing dyno mid-wall. Miss it, laugh, chalk up, pull back on.',
  },
  {
    id: 'arete',
    name: 'Basalt Arête',
    grade: 'V5',
    setter: 'Deniz',
    beta: 'Squeeze the seam and climb the edge. Body tension from mat to top-out.',
  },
  {
    id: 'crux',
    name: 'The Crux',
    grade: 'V7',
    setter: 'Moss',
    beta: 'Crimps the width of a two-pence piece. The gym’s name, earned one pad at a time.',
  },
];

export const byId = (id: string): Problem | undefined => PROBLEMS.find((p) => p.id === id);
