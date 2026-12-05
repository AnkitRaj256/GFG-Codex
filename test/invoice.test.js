'use strict';

var assert = require('node:assert/strict');
var test = require('node:test');

var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function order(id, items, coupon) {
  return {
    id: id,
    items: items,
    coupon: coupon || ''
  };
}

function checkFixedBehavior(orderData, expectedInvoice, expectedCheckout) {
  var invoiceFigures = invoice.computeInvoiceFigures(orderData);
  var checkoutFigures = pricing.computeTotals(orderData.items, orderData.coupon);

  assert.deepEqual(invoiceFigures, expectedInvoice);
  assert.equal(checkoutFigures.subtotal, expectedCheckout.subtotal);
  assert.equal(checkoutFigures.discount, expectedCheckout.discount);
  assert.equal(checkoutFigures.tax, expectedCheckout.tax);
  assert.equal(checkoutFigures.cgst, expectedCheckout.cgst);
  assert.equal(checkoutFigures.sgst, expectedCheckout.sgst);
  assert.equal(checkoutFigures.total, expectedCheckout.total);
}

test('FIXED BEHAVIOUR: order #1001 invoices mixed 5% and 12% GST without a coupon', function () {
  var currentOrder = order(1001, [
    { name: 'Rice', sku: 'GRN-001', price: 640, qty: 1, hsn: '1006', gstRate: 5 },
    { name: 'Ghee', sku: 'DRY-001', price: 450, qty: 1, hsn: '0405', gstRate: 12 }
  ]);

  checkFixedBehavior(currentOrder, {
    subtotal: 1090,
    discount: 0,
    tax: 86,
    cgst: 43,
    sgst: 43,
    total: 1176,
    rows: [
      { name: 'Rice', sku: 'GRN-001', hsn: '1006', qty: 1, price: 640, gstPercent: 5, line: 640, discount: 0, taxable: 640, lineTax: 32 },
      { name: 'Ghee', sku: 'DRY-001', hsn: '0405', qty: 1, price: 450, gstPercent: 12, line: 450, discount: 0, taxable: 450, lineTax: 54 }
    ]
  }, { subtotal: 1090, discount: 0, tax: 86, cgst: 43, sgst: 43, total: 1176 });
});

test('FIXED BEHAVIOUR: order #1002 applies SAVE10 before mixed-slab GST', function () {
  var currentOrder = order(1002, [
    { name: 'Rice', sku: 'GRN-001', price: 600, qty: 1, hsn: '1006', gstRate: 5 },
    { name: 'Ghee', sku: 'DRY-001', price: 400, qty: 1, hsn: '0405', gstRate: 12 }
  ], 'SAVE10');

  checkFixedBehavior(currentOrder, {
    subtotal: 1000,
    discount: 100,
    tax: 70.2,
    cgst: 35.1,
    sgst: 35.1,
    total: 970.2,
    rows: [
      { name: 'Rice', sku: 'GRN-001', hsn: '1006', qty: 1, price: 600, gstPercent: 5, line: 600, discount: 60, taxable: 540, lineTax: 27 },
      { name: 'Ghee', sku: 'DRY-001', hsn: '0405', qty: 1, price: 400, gstPercent: 12, line: 400, discount: 40, taxable: 360, lineTax: 43.2 }
    ]
  }, { subtotal: 1000, discount: 100, tax: 70.2, cgst: 35.1, sgst: 35.1, total: 970.2 });
});

test('FIXED BEHAVIOUR: order #1004 applies the SAVE10 cap before GST', function () {
  var currentOrder = order(1004, [
    { name: 'Sunflower Oil', sku: 'OIL-001', price: 2240, qty: 1, hsn: '1512', gstRate: 5 }
  ], 'SAVE10');

  checkFixedBehavior(currentOrder, {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5,
    rows: [
      { name: 'Sunflower Oil', sku: 'OIL-001', hsn: '1512', qty: 1, price: 2240, gstPercent: 5, line: 2240, discount: 150, taxable: 2090, lineTax: 104.5 }
    ]
  }, { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 });
});

test('FIXED BEHAVIOUR: order #1008 invoices all-18% lines without a coupon', function () {
  var currentOrder = order(1008, [
    { name: 'Tea', sku: 'BEV-001', price: 500, qty: 1, hsn: '0902', gstRate: 18 },
    { name: 'Coffee', sku: 'BEV-002', price: 200, qty: 1, hsn: '0901', gstRate: 18 }
  ]);

  checkFixedBehavior(currentOrder, {
    subtotal: 700,
    discount: 0,
    tax: 126,
    cgst: 63,
    sgst: 63,
    total: 826,
    rows: [
      { name: 'Tea', sku: 'BEV-001', hsn: '0902', qty: 1, price: 500, gstPercent: 18, line: 500, discount: 0, taxable: 500, lineTax: 90 },
      { name: 'Coffee', sku: 'BEV-002', hsn: '0901', qty: 1, price: 200, gstPercent: 18, line: 200, discount: 0, taxable: 200, lineTax: 36 }
    ]
  }, { subtotal: 700, discount: 0, tax: 126, cgst: 63, sgst: 63, total: 826 });
});

test('Invoice matches checkout subtotal, capped discount, GST and total for order #1004', function () {
  var currentOrder = order(1004, [
    { name: 'Sunflower Oil', sku: 'OIL-001', price: 2240, qty: 1, hsn: '1512', gstRate: 5 }
  ], 'SAVE10');
  var invoiceFigures = invoice.computeInvoiceFigures(currentOrder);
  var checkoutFigures = pricing.computeTotals(currentOrder.items, currentOrder.coupon);

  assert.deepEqual({
    subtotal: invoiceFigures.subtotal,
    discount: invoiceFigures.discount,
    tax: invoiceFigures.tax,
    cgst: invoiceFigures.cgst,
    sgst: invoiceFigures.sgst,
    total: invoiceFigures.total
  }, {
    subtotal: checkoutFigures.subtotal,
    discount: checkoutFigures.discount,
    tax: checkoutFigures.tax,
    cgst: checkoutFigures.cgst,
    sgst: checkoutFigures.sgst,
    total: checkoutFigures.total
  });
  assert.equal(invoiceFigures.rows[0].gstPercent, checkoutFigures.lines[0].gstPercent);
  assert.equal(invoiceFigures.rows[0].lineTax, checkoutFigures.lines[0].tax);

  var html = invoice.render(currentOrder);
  assert.match(html, /Coupon Discount<\/th>/);
  assert.match(html, /Taxable Value<\/th>/);
  assert.match(html, /-150\.00/);
  assert.match(html, /2090\.00/);
  assert.match(html, /CGST<\/td><td class="r">[^<]*52\.25/);
  assert.match(html, /SGST<\/td><td class="r">[^<]*52\.25/);
});
