import assert from 'node:assert/strict';
import { evaluateFocusChoice, reactionScore, mathScore, normalizeWordAnswer } from '../src/lib/brainGames.js';

assert.equal(evaluateFocusChoice('RED', 'blue', 'blue'), true);
assert.equal(evaluateFocusChoice('RED', 'blue', 'red'), false);
assert.equal(reactionScore([420, 500, 380]), 770);
assert.equal(mathScore(8, 10, 22), 980);
assert.equal(normalizeWordAnswer('  Brain! '), 'brain');
console.log('brainGames tests passed');
