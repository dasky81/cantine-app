import test from 'node:test'
import assert from 'node:assert/strict'
import { authNext } from '../lib/auth-next.ts'
test('only supported local return routes survive the email callback',()=>{
  for(const path of ['https://evil.invalid','//evil.invalid','/\\evil.invalid','/admin','/profilo?next=https://evil.invalid','/rivendica-scheda?cantina=invalid']) {
    assert.ok(!authNext(path).includes('evil'))
  }
  assert.equal(authNext('/admin'),'/rivendica-scheda')
  assert.equal(authNext(null,'/profilo'),'/profilo')
  assert.equal(authNext('/profilo?next=ignored'),'/profilo')
  const claim='/rivendica-scheda?cantina=00000000-0000-4000-8000-000000000001'
  assert.equal(authNext(claim+'&next=ignored'),claim)
})

import { authSuccessPath, authFailurePath } from '../lib/auth-next.ts'
test('enrolment is optional and preserves only safe claim targets', () => {
  const claim='/rivendica-scheda?cantina=00000000-0000-4000-8000-000000000001'
  assert.equal(authSuccessPath(claim), '/configura-passkey?next='+encodeURIComponent(claim))
  assert.equal(authSuccessPath('/profilo'), '/profilo')
  assert.equal(authSuccessPath('//evil.invalid'), '/profilo')
  assert.equal(authFailurePath(claim), '/login?error=link&next='+encodeURIComponent(claim))
  assert.equal(authFailurePath('//evil.invalid'), '/login?error=link&next=%2Fprofilo')
})
