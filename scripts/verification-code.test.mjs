import test from 'node:test';
import assert from 'node:assert/strict';
import {updateVerificationDigit} from '../src/verification-code.ts';
test('replacing a cell does not append to or shift the existing code',()=>{
 assert.equal(updateVerificationDigit('123456',2,'9').value,'129456');
 assert.equal(updateVerificationDigit('123456',5,'67').value,'123457');
});
test('deleting and refilling a cell preserves every other position',()=>{
 const deleted=updateVerificationDigit('123456',2,'');
 assert.equal(deleted.value,'12 456');
 assert.equal(updateVerificationDigit(deleted.value,2,'3').value,'123456');
});
test('one-time-code autofill replaces the entire code from any focused cell, retaining zeros',()=>{
 for(let index=0;index<6;index++) assert.equal(updateVerificationDigit('987654',index,'012345').value,'012345');
});
