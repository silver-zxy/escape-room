export const KNF = '(¬A∨B∨¬C)∧(A∨¬B∨C)';
export const DNF = '(¬A∧¬B∧¬C)∨(¬A∧¬B∧C)∨(¬A∧B∧C)∨(A∧¬B∧¬C)∨(A∧B∧¬C)∨(A∧B∧C)';
export const PRAENEX = '∀x∀z∃y∀w(¬P(x,a)∨((Q(x,y,z)∧R(z,b))∨¬S(w,y)))';
export const SKOLEM = '∀x∀z∀w(¬P(x,a)∨((Q(x,f(x,z),z)∧R(z,b))∨¬S(w,f(x,z))))';
export const MGU = '{x/g(h(u)), t/a, z/k(c,u), v/h(u), w/m(u,a), y/f(g(h(u)),k(c,u))}';
export const MASTER_THEOREM = [
  'Fall 2: T(n) = Θ(n^(log_3 9) log n)',
  'Fall 2: T(n) = Θ(n^(log_2 4) log n)',
  'Fall 3: T(n) = Θ(n^2*log n)',
];

const ROTE_KNOTEN = [25, 36, 67];
export const STAGE_3 = { 0: 48, 1: 34, 2: 72, 3: 14, 4: 44, 5: 59, 6: 80, 8: 25, 9: 36, 12: 67 };

export const baum = (werte) => Array.from({ length: 31 }, (_, i) => (werte[i] === undefined
  ? { belegt: false, wert: 0, istRot: false }
  : { belegt: true, wert: werte[i], istRot: ROTE_KNOTEN.includes(werte[i]) }));
