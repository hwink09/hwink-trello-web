import assert from 'node:assert/strict';
import { test } from 'node:test';

import { safeAppPath } from '../src/features/auth/redirects.ts';

test('keeps same-origin application paths and query strings', () => {
  assert.equal(safeAppPath('/boards?filter=due%20soon#today'), '/boards?filter=due%20soon#today');
  assert.equal(safeAppPath('/boards/../workspaces'), '/workspaces');
});

test('falls back to the workspace for unsafe or ambiguous targets', () => {
  for (const value of [
    undefined,
    ['/boards', '/workspaces'],
    'https://external.example/boards',
    '//external.example/boards',
    'javascript:alert(1)',
    '/\\external.example',
    '/%5cexternal.example',
    '/%2fexternal.example',
    '/%252fexternal.example',
    '/a/..//external.example',
    '/%2e%2e//external.example',
    '/%0d%0a',
    '/%E0%A4',
    '/auth/signin',
    '/%61pi/auth/get-session',
  ]) {
    assert.equal(safeAppPath(value), '/');
  }
});
