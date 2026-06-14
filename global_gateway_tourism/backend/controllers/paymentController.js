const { Payment, Booking } = require('../models');

exports.getPayments = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'Customer') {
      // Find all bookings for this user to get their payments
      const userBookings = await Booking.findAll({ where: { UserID: req.user.id }, attributes: ['BookingID'] });
      const bookingIds = userBookings.map(b => b.BookingID);
      query.BookingID = bookingIds;
    }

    const payments = await Payment.findAll({
      where: query,
      include: [
        { model: Booking, attributes: ['TotalAmount', 'BookingStatus'] }
      ],
      order: [['PaymentDate', 'DESC']]
    });
    res.status(200).json({ success: true, data: payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createPayment = async (req, res) => {
  try {
    const { BookingID, PaymentMethod } = req.body;
    
    const booking = await Booking.findByPk(BookingID);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    // Ensure customer owns the booking
    if (req.user.role === 'Customer' && booking.UserID !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to pay for this booking' });
    }

    if (booking.BookingStatus === 'Confirmed' || booking.BookingStatus === 'Cancelled') {
      return res.status(400).json({ success: false, message: 'Payment rejected: Booking is already ' + booking.BookingStatus });
    }

    const payment = await Payment.create({
      BookingID,
      PaymentAmount: booking.TotalAmount,
      PaymentMethod,
      TransactionStatus: 'Successful' // Mocking a successful payment
    });

    // Update booking status
    booking.BookingStatus = 'Confirmed';
    await booking.save();

    res.status(201).json({ success: true, data: payment });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
