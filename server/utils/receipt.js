import PDFDocument from 'pdfkit';
import { format } from 'date-fns';

/**
 * Generate booking receipt PDF
 * @param {Object} booking - Booking document with populated hostel and student
 * @returns {Promise<Buffer>} PDF buffer
 */
export const generateBookingReceipt = (booking) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const buffers = [];

      // Collect PDF data into buffer
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        resolve(pdfData);
      });
      doc.on('error', reject);

      // Header
      doc
        .fontSize(24)
        .font('Helvetica-Bold')
        .text('BOOKING RECEIPT', { align: 'center' })
        .moveDown(0.5);

      doc
        .fontSize(10)
        .font('Helvetica')
        .text('University Hostel Finder', { align: 'center' })
        .text('www.hostelfinder.com', { align: 'center' })
        .moveDown(1.5);

      // Receipt details box
      doc
        .fontSize(11)
        .font('Helvetica-Bold')
        .text(`Receipt #: ${booking._id.toString().slice(-12).toUpperCase()}`, { align: 'right' })
        .font('Helvetica')
        .text(`Date: ${format(booking.paymentDate || booking.createdAt, 'PPP')}`, { align: 'right' })
        .moveDown(1);

      // Divider line
      doc
        .moveTo(50, doc.y)
        .lineTo(545, doc.y)
        .stroke()
        .moveDown(1);

      // Student Information
      doc
        .fontSize(14)
        .font('Helvetica-Bold')
        .text('STUDENT INFORMATION')
        .moveDown(0.5);

      doc
        .fontSize(11)
        .font('Helvetica')
        .text(`Name: ${booking.student.name}`)
        .text(`Email: ${booking.student.email}`)
        .text(`Phone: ${booking.student.phone}`)
        .text(`University: ${booking.student.university || 'N/A'}`)
        .moveDown(1.5);

      // Hostel Information
      doc
        .fontSize(14)
        .font('Helvetica-Bold')
        .text('HOSTEL INFORMATION')
        .moveDown(0.5);

      doc
        .fontSize(11)
        .font('Helvetica')
        .text(`Hostel Name: ${booking.hostel.name}`)
        .text(`Address: ${booking.hostel.address.street}, ${booking.hostel.address.city}`)
        .text(`         ${booking.hostel.address.state} - ${booking.hostel.address.pincode}`)
        .text(`Contact: ${booking.hostel.contact.primary}`)
        .moveDown(1.5);

      // Booking Details
      doc
        .fontSize(14)
        .font('Helvetica-Bold')
        .text('BOOKING DETAILS')
        .moveDown(0.5);

      doc
        .fontSize(11)
        .font('Helvetica')
        .text(`Booking ID: ${booking._id}`)
        .text(`Room Type: ${booking.roomType.charAt(0).toUpperCase() + booking.roomType.slice(1)} Occupancy`)
        .text(`Move-in Date: ${format(new Date(booking.moveInDate), 'PPP')}`)
        .text(`Duration: ${booking.duration} month(s)`)
        .text(`Status: ${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}`)
        .moveDown(1.5);

      // Divider line
      doc
        .moveTo(50, doc.y)
        .lineTo(545, doc.y)
        .stroke()
        .moveDown(1);

      // Payment Details Table
      doc
        .fontSize(14)
        .font('Helvetica-Bold')
        .text('PAYMENT DETAILS')
        .moveDown(0.5);

      const tableTop = doc.y;
      const descriptionX = 50;
      const amountX = 450;

      // Table header
      doc
        .fontSize(11)
        .font('Helvetica-Bold');

      doc.text('Description', descriptionX, tableTop);
      doc.text('Amount', amountX, tableTop, { width: 95, align: 'right' });

      // Line under header
      doc
        .moveTo(50, tableTop + 15)
        .lineTo(545, tableTop + 15)
        .stroke();

      doc.moveDown(0.8);

      // Payment rows
      doc.font('Helvetica');
      
      const monthlyRent = booking.totalAmount / booking.duration;
      
      doc.text(`Monthly Rent (${booking.roomType})`, descriptionX, doc.y);
      doc.text(`₹${monthlyRent.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, amountX, doc.y, { width: 95, align: 'right' });
      doc.moveDown(0.5);

      doc.text(`Duration`, descriptionX, doc.y);
      doc.text(`${booking.duration} month(s)`, amountX, doc.y, { width: 95, align: 'right' });
      doc.moveDown(0.5);

      // Subtotal line
      doc
        .moveTo(350, doc.y)
        .lineTo(545, doc.y)
        .stroke();
      doc.moveDown(0.5);

      doc.font('Helvetica-Bold');
      doc.text('Total Amount', descriptionX, doc.y);
      doc.text(`₹${booking.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, amountX, doc.y, { width: 95, align: 'right' });
      doc.moveDown(1);

      // Payment Status
      if (booking.paymentStatus === 'paid') {
        doc
          .fontSize(11)
          .font('Helvetica-Bold')
          .text('Payment Status: ', descriptionX, doc.y, { continued: true })
          .fillColor('#10b981')
          .text('PAID', { continued: false })
          .fillColor('#000000');

        if (booking.paymentId) {
          doc
            .fontSize(10)
            .font('Helvetica')
            .text(`Payment ID: ${booking.paymentId}`, descriptionX, doc.y + 5);
        }

        if (booking.paymentDate) {
          doc.text(`Payment Date: ${format(new Date(booking.paymentDate), 'PPP p')}`, descriptionX, doc.y + 5);
        }

        if (booking.paymentMethod) {
          doc.text(`Payment Method: ${booking.paymentMethod}`, descriptionX, doc.y + 5);
        }
      } else {
        doc
          .fontSize(11)
          .font('Helvetica-Bold')
          .text('Payment Status: ', descriptionX, doc.y, { continued: true })
          .fillColor('#ef4444')
          .text(booking.paymentStatus.toUpperCase(), { continued: false })
          .fillColor('#000000');
      }

      doc.moveDown(2);

      // Footer
      doc
        .moveTo(50, doc.y)
        .lineTo(545, doc.y)
        .stroke()
        .moveDown(1);

      doc
        .fontSize(9)
        .font('Helvetica')
        .fillColor('#666666')
        .text('Thank you for using University Hostel Finder!', { align: 'center' })
        .text('For any queries, please contact support@hostelfinder.com', { align: 'center' })
        .moveDown(0.5)
        .text('This is a computer-generated receipt and does not require a signature.', { align: 'center', italic: true });

      // Important notes
      doc.moveDown(1);
      doc
        .fontSize(8)
        .font('Helvetica-Bold')
        .text('Important Notes:', 50, doc.y)
        .font('Helvetica')
        .text('• Please carry this receipt during move-in.', 60, doc.y + 12)
        .text('• Contact the hostel owner for any queries regarding your booking.', 60, doc.y + 10)
        .text('• Cancellation policy applies as per the terms and conditions.', 60, doc.y + 10);

      // Finalize PDF
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};
