import test from 'node:test';
import assert from 'node:assert/strict';
import { replay } from '../js/features/verify/logic.js';
import { stageCost, spiritCap, realmById } from '../js/data/game.js';

test('T12 밸런스 기준 ±5%', () => {
  const r = replay();
  assert.equal(r.within5, true);
  assert.ok(Math.abs(r.to9.actual - 19703) / 19703 <= 0.05);
});

test('영력 상한은 승급 비용보다 크다', () => {
  for (const realmId of ['yeongi', 'chugi', 'gyeoldan', 'wonyeong', 'hwashin']) {
    const realm = realmById(realmId);
    for (let stage = 1; stage <= 12; stage++) {
      const cost = stageCost(realm, stage);
      const cap = spiritCap(realmId, stage);
      assert.ok(cap >= cost, `${realmId} ${stage}성: cap ${cap} < cost ${cost}`);
    }
  }
});

test('전 경지 타임라인은 단조 증가', () => {
  const rows = replay().timeline;
  for (let i = 1; i < rows.length; i++) {
    assert.ok(rows[i].hours > rows[i - 1].hours);
  }
});
