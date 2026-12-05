'use strict';

var assert = require('node:assert/strict');
var test = require('node:test');

var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

function product(stock, reserved) {
  return {
    id: 41,
    sku: 'STK-041',
    name: 'Test Product',
    hsn: '1006',
    price: 25,
    stock: stock,
    reserved: reserved
  };
}

// These line items match routes/orders.js: id, sku, name, hsn, price, qty.
function orderItems(qty) {
  return [{
    id: 41,
    sku: 'STK-041',
    name: 'Test Product',
    hsn: '1006',
    price: 25,
    qty: qty
  }];
}

test('FIXED BEHAVIOUR: inventory.check accepts qty 1 when sellable stock is 1', function () {
  var result = inventory.check([product(1, 0)], orderItems(1));
  assert.equal(inventory.getSellableStock(product(1, 0)), 1);
  assert.deepEqual(result, { ok: true });
});

test('CURRENT BEHAVIOUR: inventory.check rejects qty 2 when sellable stock is 1', function () {
  var result = inventory.check([product(1, 0)], orderItems(2));
  assert.equal(result.ok, false);
});

test('CURRENT BEHAVIOUR: inventory.check accepts qty 0 when sellable stock is 1', function () {
  var result = inventory.check([product(1, 0)], orderItems(0));
  assert.deepEqual(result, { ok: true });
});

test('FIXED BEHAVIOUR: inventory.check accepts the last unreserved unit', function () {
  var p = product(4, 3);
  var result = inventory.check([p], orderItems(1));
  assert.equal(inventory.getSellableStock(p), 1);
  assert.deepEqual(result, { ok: true });
});

test('FIXED BEHAVIOUR: cancelling a pending route-shaped order restores physical stock', function () {
  var p = product(5, 2);
  var items = orderItems(1);
  var db = {
    products: [p],
    orders: [{
      id: 1001,
      date: '15/03/2022',
      customer: 'Walk-in',
      customerId: null,
      paymentMode: 'cash',
      status: 'pending',
      items: items,
      coupon: '',
      subtotal: 25,
      discount: 0,
      tax: 1.25,
      total: 26.25
    }]
  };

  var before = { stock: p.stock, reserved: p.reserved };
  inventory.reserve(db.products, items);
  var afterReserve = { stock: p.stock, reserved: p.reserved };
  var cancelled = orders.cancel(db, 1001, 'test cancellation');
  var afterCancel = { stock: p.stock, reserved: p.reserved };

  assert.deepEqual(before, { stock: 5, reserved: 2 });
  assert.deepEqual(afterReserve, { stock: 4, reserved: 2 });
  assert.equal(cancelled.ok, true);
  assert.deepEqual(afterCancel, { stock: 5, reserved: 2 });
});

test('FIXED BEHAVIOUR: inventory.check allows exactly the remaining sellable quantity', function () {
  var lastPhysicalUnit = product(1, 0);
  var oneLeftAfterWholesaleReservation = product(4, 3);

  assert.deepEqual(inventory.check([lastPhysicalUnit], orderItems(1)), { ok: true });
  assert.deepEqual(inventory.check([oneLeftAfterWholesaleReservation], orderItems(1)), { ok: true });
  assert.equal(inventory.check([oneLeftAfterWholesaleReservation], orderItems(2)).ok, false);
});

test('FIXED BEHAVIOUR: cancelling a pending order restores stock exactly once', function () {
  var p = product(5, 2);
  var items = orderItems(1);
  var db = {
    products: [p],
    orders: [{
      id: 1001,
      date: '15/03/2022',
      customer: 'Walk-in',
      customerId: null,
      paymentMode: 'cash',
      status: 'pending',
      items: items,
      coupon: '',
      subtotal: 25,
      discount: 0,
      tax: 1.25,
      total: 26.25
    }]
  };

  inventory.reserve(db.products, items);
  assert.deepEqual({ stock: p.stock, reserved: p.reserved }, { stock: 4, reserved: 2 });

  var cancelled = orders.cancel(db, 1001, 'test cancellation');
  assert.equal(cancelled.ok, true);
  assert.deepEqual({ stock: p.stock, reserved: p.reserved }, { stock: 5, reserved: 2 });

  var secondCancel = orders.cancel(db, 1001, 'duplicate cancellation');
  assert.equal(secondCancel.ok, false);
  assert.deepEqual({ stock: p.stock, reserved: p.reserved }, { stock: 5, reserved: 2 });
});
