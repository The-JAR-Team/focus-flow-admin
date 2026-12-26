import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatTime, isNumeric, isTrue, permissionName, toClipboardText, toRecords,
} from '../src/lib/table.js';

test('rows become objects', () => {
  assert.deepEqual(toRecords({ columns: ['id', 'name'], rows: [['1', 'Dana'], ['2', '']] }), [{ id: '1', name: 'Dana' }, { id: '2', name: '' }]);
  assert.deepEqual(toRecords({ columns: [], rows: [] }), []);
});

test('columns of numbers are recognised', () => {
  assert.equal(isNumeric(['1', '', '-2.5']), true);
  assert.equal(isNumeric(['1', 'two']), false);
  assert.equal(isNumeric(['', '']), false);
  assert.equal(isNumeric(['2025-06-20']), false);
});

test('copied rows paste as a table, and never as formulas', () => {
  const table = { columns: ['id', 'name'], rows: [['-1', '=HYPERLINK("x")'], ['2', 'two\n\tlines'], ['3', '@me']] };
  assert.equal(toClipboardText(table), 'id\tname\n-1\t\'=HYPERLINK("x")\n2\ttwo lines\n3\t\'@me');
});

test('values from the database are made readable', () => {
  assert.equal(formatTime('2025-06-20 10:04:05.123456'), '2025-06-20 10:04');
  assert.equal(formatTime('2025-06-20T10:00:00Z'), '2025-06-20 10:00');
  assert.equal(formatTime(''), '');
  assert.equal(formatTime('not set'), 'not set');
  assert.equal(permissionName('2'), 'Admin');
  assert.equal(permissionName('7'), '7');
  assert.equal(isTrue('True'), true);
  assert.equal(isTrue('False'), false);
  assert.equal(isTrue(''), false);
});
