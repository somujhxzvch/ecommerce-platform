const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

/**
 * Generates an invoice PDF for a given order and saves it to the specified path.
 * @param {Object} order - Mongoose Order object
 * @param {string} filePath - Absolute file path to save the PDF
 */
function generateInvoicePDF(order, filePath) {
  // Ensure the directory exists
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const doc = new PDFDocument({ size: 'A4', margin: 50 });

  // Pipe to file
  doc.pipe(fs.createWriteStream(filePath));

  // --- Header ---
  doc
    .fillColor('#111827')
    .fontSize(20)
    .text('MODERN E-COMMERCE PLATFORM', 50, 45)
    .fontSize(10)
    .text('123 Premium Tech Lane', 50, 70)
    .text('Silicon Valley, CA 94025', 50, 85)
    .text('support@modernecommerce.com', 50, 100)
    .fontSize(18)
    .text('INVOICE', 400, 45, { align: 'right' })
    .fontSize(10)
    .text(`Invoice #: INV-${order._id.toString().substring(0, 8).toUpperCase()}`, 400, 70, { align: 'right' })
    .text(`Order Date: ${new Date(order.createdAt).toLocaleDateString()}`, 400, 85, { align: 'right' })
    .text(`Payment: ${order.paymentMethod} (${order.isPaid ? 'Paid' : 'Unpaid'})`, 400, 100, { align: 'right' })
    .moveDown();

  // Draw horizontal rule
  doc.strokeColor('#e5e7eb').lineWidth(1).moveTo(50, 125).lineTo(550, 125).stroke();

  // --- Addresses ---
  const yPos = 145;
  doc
    .fontSize(12)
    .fillColor('#1f2937')
    .text('Ship To:', 50, yPos)
    .fontSize(10)
    .fillColor('#4b5563')
    .text(order.shippingAddress.street, 50, yPos + 20)
    .text(`${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.postalCode}`, 50, yPos + 35)
    .text(order.shippingAddress.country, 50, yPos + 50);

  doc
    .fontSize(12)
    .fillColor('#1f2937')
    .text('Bill To:', 300, yPos)
    .fontSize(10)
    .fillColor('#4b5563')
    .text(order.billingAddress.street, 300, yPos + 20)
    .text(`${order.billingAddress.city}, ${order.billingAddress.state} ${order.billingAddress.postalCode}`, 300, yPos + 35)
    .text(order.billingAddress.country, 300, yPos + 50);

  // Draw another horizontal rule
  doc.strokeColor('#e5e7eb').lineWidth(1).moveTo(50, yPos + 75).lineTo(550, yPos + 75).stroke();

  // --- Items Table ---
  const tableY = yPos + 95;
  doc
    .fontSize(10)
    .fillColor('#111827')
    .text('Item Description', 50, tableY)
    .text('Qty', 300, tableY, { width: 30, align: 'right' })
    .text('Unit Price', 360, tableY, { width: 70, align: 'right' })
    .text('Total', 470, tableY, { width: 80, align: 'right' });

  // Table header underline
  doc.strokeColor('#111827').lineWidth(1).moveTo(50, tableY + 15).lineTo(550, tableY + 15).stroke();

  let itemY = tableY + 25;
  order.orderItems.forEach((item) => {
    // Check page boundaries if long list
    if (itemY > 700) {
      doc.addPage();
      itemY = 50;
    }

    const itemTotal = item.quantity * item.price;
    const variantText = item.selectedVariant && (item.selectedVariant.size || item.selectedVariant.color)
      ? ` (${[item.selectedVariant.color, item.selectedVariant.size].filter(Boolean).join(', ')})`
      : '';

    doc
      .fontSize(9)
      .fillColor('#374151')
      .text(`${item.name}${variantText}`, 50, itemY, { width: 230 })
      .text(item.quantity.toString(), 300, itemY, { width: 30, align: 'right' })
      .text(`$${item.price.toFixed(2)}`, 360, itemY, { width: 70, align: 'right' })
      .text(`$${itemTotal.toFixed(2)}`, 470, itemY, { width: 80, align: 'right' });

    itemY += 25;
  });

  // Table footer underline
  doc.strokeColor('#e5e7eb').lineWidth(1).moveTo(50, itemY).lineTo(550, itemY).stroke();

  // --- Calculations ---
  let calcY = itemY + 15;
  doc
    .fontSize(10)
    .fillColor('#4b5563')
    .text('Subtotal:', 350, calcY)
    .text(`$${order.itemsPrice.toFixed(2)}`, 470, calcY, { align: 'right' });

  calcY += 18;
  doc
    .text('Shipping:', 350, calcY)
    .text(`$${order.shippingPrice.toFixed(2)}`, 470, calcY, { align: 'right' });

  calcY += 18;
  doc
    .text('Tax (15%):', 350, calcY)
    .text(`$${order.taxPrice.toFixed(2)}`, 470, calcY, { align: 'right' });

  if (order.discountPrice > 0) {
    calcY += 18;
    doc
      .text('Discount:', 350, calcY)
      .text(`-$${order.discountPrice.toFixed(2)}`, 470, calcY, { align: 'right' });
  }

  // Draw total separator
  doc.strokeColor('#e5e7eb').lineWidth(1).moveTo(350, calcY + 15).lineTo(550, calcY + 15).stroke();

  calcY += 22;
  doc
    .fontSize(12)
    .fillColor('#111827')
    .text('Grand Total:', 350, calcY)
    .text(`$${order.totalPrice.toFixed(2)}`, 470, calcY, { align: 'right' });

  // --- Footer ---
  const pageHeight = doc.page.height;
  doc
    .fontSize(9)
    .fillColor('#9ca3af')
    .text('Thank you for your business! If you have any questions about this invoice, please contact support.', 50, pageHeight - 70, { align: 'center', width: 495 });

  doc.end();
}

module.exports = generateInvoicePDF;
