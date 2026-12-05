'use strict';

var assert = require('node:assert/strict');
var test = require('node:test');

var dates = require('../lib/dates');
var ledger = require('../lib/ledger');
var orders = require('../lib/orders');

function sampleOrders() {
  return {
    orders: [
      { id: 1, date: '15/03/2022' },
      { id: 2, date: '30/01/2022' },
      { id: 3, date: '28/12/2021' }
    ]
  };
}

function meeraDb() {
  return {
    nextSettlementId: 501,
    settlements: [],
    customers: [{
      id: 7,
      name: 'Meera',
      openingBalance: 0,
      totalBilled: 2432.01,
      totalSettled: 1200,
      balance: 1232.01
    }]
  };
}

test('FIXED BEHAVIOUR: orders.list sorts mixed DD/MM/YYYY dates newest first', function () {
  var result = orders.list(sampleOrders(), {});
  assert.deepEqual(result.map(function (o) { return o.date; }), [
    '15/03/2022',
    '30/01/2022',
    '28/12/2021'
  ]);
});

test('FIXED BEHAVIOUR: YYYY-MM-DD from filter keeps only dates on or after the bound', function () {
  var result = orders.list(sampleOrders(), { from: '2022-01-01' });
  assert.deepEqual(result.map(function (o) { return o.date; }), [
    '15/03/2022',
    '30/01/2022'
  ]);
});

test('FIXED BEHAVIOUR: YYYY-MM-DD to filter keeps only dates on or before the bound', function () {
  var result = orders.list(sampleOrders(), { to: '2022-02-01' });
  assert.deepEqual(result.map(function (o) { return o.date; }), [
    '30/01/2022',
    '28/12/2021'
  ]);
});

test('CURRENT BEHAVIOUR: dates.normalizeDateKey converts ISO input to DD/MM/YYYY', function () {
  assert.equal(dates.normalizeDateKey('2022-03-15'), '15/03/2022');
  assert.equal(dates.normalizeDateKey('15/03/2022'), '15/03/2022');
  assert.equal(dates.normalizeDateKey(''), '');
});

test('CURRENT BEHAVIOUR: numeric Khata settlement subtracts 500 from Meera balance', function () {
  var db = meeraDb();
  var result = ledger.recordSettlement(db, 7, 500);

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('FIXED BEHAVIOUR: string Khata settlement is converted before updating totalSettled', function () {
  var db = meeraDb();
  var result = ledger.recordSettlement(db, 7, '500');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('CURRENT BEHAVIOUR: zero Khata settlement is rejected without changing balance', function () {
  var db = meeraDb();
  var result = ledger.recordSettlement(db, 7, 0);

  assert.equal(result.ok, false);
  assert.equal(result.customer, undefined);
  assert.equal(db.customers[0].totalSettled, 1200);
  assert.equal(db.customers[0].balance, 1232.01);
});

test('CURRENT BEHAVIOUR: negative Khata settlement is rejected without changing balance', function () {
  var db = meeraDb();
  var result = ledger.recordSettlement(db, 7, -10);

  assert.equal(result.ok, false);
  assert.equal(db.customers[0].totalSettled, 1200);
  assert.equal(db.customers[0].balance, 1232.01);
});

test('FIXED BEHAVIOUR: non-numeric Khata settlement is rejected without changing totals', function () {
  var db = meeraDb();
  var result = ledger.recordSettlement(db, 7, 'not-a-number');

  assert.equal(result.ok, false);
  assert.equal(db.customers[0].totalSettled, 1200);
  assert.equal(db.customers[0].balance, 1232.01);
  assert.equal(db.settlements.length, 0);
});

test('FIXED BEHAVIOUR: orders.list sorts newest first by real date', function () {
  var result = orders.list(sampleOrders(), {});
  assert.deepEqual(result.map(function (o) { return o.date; }), [
    '15/03/2022',
    '30/01/2022',
    '28/12/2021'
  ]);
});

test('FIXED BEHAVIOUR: YYYY-MM-DD from filter includes dates on or after the bound', function () {
  var result = orders.list(sampleOrders(), { from: '2022-01-01' });
  assert.deepEqual(result.map(function (o) { return o.date; }), [
    '15/03/2022',
    '30/01/2022'
  ]);
});

test('FIXED BEHAVIOUR: YYYY-MM-DD to filter includes dates on or before the bound', function () {
  var result = orders.list(sampleOrders(), { to: '2022-02-01' });
  assert.deepEqual(result.map(function (o) { return o.date; }), [
    '30/01/2022',
    '28/12/2021'
  ]);
});

test('FIXED BEHAVIOUR: string settlement is converted before updating Meera balance', function () {
  var db = meeraDb();
  var result = ledger.recordSettlement(db, 7, '500');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('FIXED BEHAVIOUR: zero, negative and non-numeric settlements are rejected', function () {
  [0, -10, 'not-a-number'].forEach(function (amount) {
    var db = meeraDb();
    var result = ledger.recordSettlement(db, 7, amount);

    assert.equal(result.ok, false, 'amount ' + String(amount) + ' should be rejected');
    assert.equal(db.customers[0].totalSettled, 1200);
    assert.equal(db.customers[0].balance, 1232.01);
    assert.equal(db.settlements.length, 0);
  });
});
