import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { KNF, DNF, PRAENEX, SKOLEM, MGU, MASTER_THEOREM, STAGE_3, baum } from './loesungen.js';

process.env.DB_PATH = ':memory:';
const { createApp } = await import('../src/app.js');

const alice = {
  username: 'alice', email: 'alice@example.org', password: 'geheim:ä123', semester: 3, schwierigkeitsgrad: 'mittel',
};
const basic = (name, passwort) => `Basic ${Buffer.from(`${name}:${passwort}`).toString('base64')}`;
const login = basic(alice.username, alice.password);

let server;
let base;
before(async () => {
  server = createApp().listen(0);
  await new Promise((bereit) => server.once('listening', bereit));
  base = `http://localhost:${server.address().port}/api`;
});
after(() => server.close());

async function anfrage(method, pfad, { body, auth = login } = {}) {
  const res = await fetch(base + pfad, {
    method,
    headers: { 'Content-Type': 'application/json', ...(auth && { Authorization: auth }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, headers: res.headers, body: await res.json() };
}
const post = (pfad, body, auth) => anfrage('POST', pfad, { body, auth });

test('Registrierung', async () => {
  const ungueltig = [
    { username: 'al' }, { email: 'alice' }, { password: 'kurz' }, { password: 'ä'.repeat(40) },
    { semester: '3' }, { semester: 0 }, { schwierigkeitsgrad: 'egal' },
  ];
  for (const feld of ungueltig) {
    assert.equal((await post('/users', { ...alice, ...feld }, null)).status, 400, JSON.stringify(feld));
  }
  const neu = await post('/users', alice, null);
  assert.equal(neu.status, 201);
  assert.equal(neu.body.spielstand.user.username, 'alice');
  assert.doesNotMatch(JSON.stringify(neu.body), /password|\$2/);

  const gleicherName = await post('/users', { ...alice, username: 'ALICE', email: 'b@example.org' }, null);
  assert.equal(gleicherName.status, 409);
  assert.match(gleicherName.body.error, /Benutzername/);
  const gleicheMail = await post('/users', { ...alice, username: 'bob' }, null);
  assert.equal(gleicheMail.status, 409);
  assert.match(gleicheMail.body.error, /E-Mail/);
});

test('Basic-Auth', async () => {
  for (const auth of [null, 'Bearer x', 'Basic !!!', basic('alice', 'falsch'), basic('niemand', 'geheim123')]) {
    const res = await anfrage('GET', '/users/me', { auth });
    assert.equal(res.status, 401);
    assert.match(res.headers.get('www-authenticate'), /^Basic/);
  }
  assert.equal((await anfrage('GET', '/users/me')).status, 200);
  for (const pfad of ['aussagenlogik', 'praedikatenlogik', 'unifizierung', 'master-theorem', 'trees']) {
    assert.equal((await post(`/puzzles/${pfad}`, {}, null)).status, 401);
  }
  assert.equal((await post('/scores', {}, null)).status, 401);
});

test('Ungültige Anfragen', async () => {
  assert.equal((await post('/puzzles/aussagenlogik', { part: 'toString', value: 'A' })).status, 400);
  assert.equal((await post('/puzzles/aussagenlogik', { part: 'knf' })).status, 400);
  assert.equal((await post('/puzzles/aussagenlogik', { part: 'knf', value: '('.repeat(501) })).status, 400);
  assert.equal((await post('/puzzles/master-theorem', { formelIndex: 4, answer: '' })).status, 400);
  assert.equal((await post('/puzzles/trees', { puzzle: 'rbt', knoten: [], stageIndex: 0 })).status, 400);
  assert.equal((await post('/puzzles/trees', { puzzle: 'rbt', knoten: baum({}), stageIndex: 3 })).status, 400);
  assert.equal((await post('/puzzles/trees', { puzzle: 'heapsort' })).status, 400);
  assert.equal((await post('/puzzles/trees', { puzzle: 'avl' })).status, 400);
  assert.equal((await anfrage('GET', '/gibtsnicht')).status, 404);
});

test('Kompletter Durchlauf', async () => {
  const loesen = async (pfad, body) => {
    const res = await post(`/puzzles/${pfad}`, body);
    assert.equal(res.status, 200);
    assert.equal(res.body.valid, true, res.body.message);
    return res.body.spielstand.fortschritt;
  };

  const gesperrt = await post('/puzzles/praedikatenlogik', { part: 'praenex', value: PRAENEX });
  assert.equal(gesperrt.status, 403);
  assert.equal((await post('/puzzles/unifizierung', { input: MGU })).status, 403);

  const daneben = await post('/puzzles/aussagenlogik', { part: 'knf', value: DNF });
  assert.equal(daneben.status, 200);
  assert.deepEqual(daneben.body.spielstand.fortschritt.aussagenlogik.teile, []);

  await loesen('aussagenlogik', { part: 'knf', value: KNF });
  await loesen('aussagenlogik', { part: 'knf', value: KNF });
  let stand = await loesen('aussagenlogik', { part: 'dnf', value: DNF });
  assert.equal(stand.praedikatenlogik.gesperrt, true);
  stand = await loesen('aussagenlogik', { part: 'tautologie', value: 'Nein' });
  assert.equal(stand.aussagenlogik.geloest, true);
  assert.equal(stand.praedikatenlogik.gesperrt, false);

  await loesen('praedikatenlogik', { part: 'praenex', value: PRAENEX });
  await loesen('praedikatenlogik', { part: 'skolem', value: SKOLEM });
  assert.equal((await post('/puzzles/unifizierung')).status, 400);
  await loesen('unifizierung', { input: MGU });
  for (const [i, answer] of MASTER_THEOREM.entries()) await loesen('master-theorem', { formelIndex: i + 1, answer });

  const stage1 = { 0: 48, 1: 34, 2: 67, 3: 25, 4: 44, 5: 59, 6: 80, 13: 72 };
  const knoten = baum(stage1).map((k) => ({ ...k, istRot: k.wert === 72 }));
  stand = await loesen('trees', { puzzle: 'rbt', knoten, stageIndex: 0 });
  assert.equal(stand['rot-schwarz-baum'].geloest, false);
  stand = await loesen('trees', { puzzle: 'rbt', knoten: baum(STAGE_3), stageIndex: 2 });
  assert.equal(stand['rot-schwarz-baum'].geloest, true);

  assert.equal((await post('/scores')).status, 403);
  await loesen('trees', { puzzle: 'heapsort', tree: [], sortedList: [1, 2, 3, 4, 5, 6, 7, 8] });

  const me = await anfrage('GET', '/users/me');
  assert.ok(me.body.spielstand.finishedAt);
  assert.equal((await post('/scores')).status, 201);
  assert.equal((await post('/scores')).status, 409);

  const liste = await anfrage('GET', '/scores', { auth: null });
  assert.equal(liste.body.scores.length, 1);
  assert.equal(liste.body.scores[0].username, 'alice');
  assert.equal(liste.body.scores[0].email, undefined);
});

test('Schwer begründet falsche Antworten nicht', async () => {
  const bob = { ...alice, username: 'bob', email: 'bob@example.org', schwierigkeitsgrad: 'schwer' };
  assert.equal((await post('/users', bob, null)).status, 201);

  const antwort = { part: 'knf', value: DNF };
  const schwer = await post('/puzzles/aussagenlogik', antwort, basic(bob.username, bob.password));
  const mittel = await post('/puzzles/aussagenlogik', antwort);
  assert.equal(schwer.body.message, 'Das ist nicht richtig.');
  assert.match(mittel.body.message, /keine KNF/);
});
