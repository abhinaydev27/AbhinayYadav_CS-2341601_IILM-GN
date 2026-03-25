const PDFDocument = require('pdfkit');

/**
 * Generate a completion certificate as a PDF buffer.
 * @param {Object} data - { username, quizTitle, score, percentage, completedAt }
 * @returns {Promise<Buffer>}
 */
const generateCertificate = (data) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 50 });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // border
    doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).stroke('#4f46e5');

    // title
    doc.fontSize(36).fillColor('#4f46e5').text('Certificate of Completion', { align: 'center' });
    doc.moveDown();

    // body
    doc.fontSize(18).fillColor('#111827').text('This certifies that', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(28).fillColor('#4f46e5').text(data.username, { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(18).fillColor('#111827').text('has successfully completed', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(22).fillColor('#111827').text(`"${data.quizTitle}"`, { align: 'center' });
    doc.moveDown(0.5);
    doc
      .fontSize(16)
      .text(`Score: ${data.score} (${data.percentage.toFixed(1)}%)`, { align: 'center' });
    doc.moveDown(0.5);
    doc
      .fontSize(14)
      .fillColor('#6b7280')
      .text(`Completed on: ${new Date(data.completedAt).toDateString()}`, { align: 'center' });

    doc.end();
  });
};

module.exports = { generateCertificate };
