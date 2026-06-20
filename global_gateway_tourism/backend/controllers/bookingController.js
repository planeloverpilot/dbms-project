const { Booking, Tour, User } = require('../models');
const { Op } = require('sequelize');

exports.getBookings = async (req, res) => {
  try {
    let query = {};
    let tourQuery = {};
    // If Customer, only show their bookings
    if (req.user.role === 'Customer') {
      query.UserID = req.user.id;
    } else if (req.user.role === 'Admin') {
      tourQuery.HostID = req.user.id;
    }

    const bookings = await Booking.findAll({
      where: query,
      include: [
        { 
          model: Tour, 
          attributes: ['TourTitle', 'PricePerPerson'],
          where: Object.keys(tourQuery).length > 0 ? tourQuery : undefined
        },
        { model: User, attributes: ['FullName', 'EmailAddress'] }
      ]
    });
    res.status(200).json({ success: true, data: bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createBooking = async (req, res) => {
  try {
    const { TourID, TravelDate, NumberOfPeople } = req.body;
    
    if (req.user.role === 'Admin') {
      return res.status(403).json({ success: false, message: 'Admins cannot book tours' });
    }
    
    const tour = await Tour.findByPk(TourID);
    if (!tour) return res.status(404).json({ success: false, message: 'Tour not found' });
    
    const existingBookingsOnDate = await Booking.count({
      where: {
        TourID,
        TravelDate,
        BookingStatus: { [Op.in]: ['Pending', 'Confirmed'] }
      }
    });

    if (existingBookingsOnDate > 0) {
      return res.status(400).json({ success: false, message: 'This date is already fully booked by another user.' });
    }

    if (NumberOfPeople > tour.MaxCapacity) {
      return res.status(400).json({ success: false, message: `Maximum capacity per day is ${tour.MaxCapacity}` });
    }

    const TotalAmount = tour.PricePerPerson * NumberOfPeople;

    const booking = await Booking.create({
      UserID: req.user.id,
      TourID,
      TravelDate,
      NumberOfPeople,
      TotalAmount,
      BookingStatus: 'Pending'
    });

    res.status(201).json({ success: true, data: booking });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id, { include: [Tour] });
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    if (req.user.role === 'Admin' && booking.Tour && booking.Tour.HostID !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to update bookings for this tour' });
    }

    booking.BookingStatus = req.body.BookingStatus;
    await booking.save();

    res.status(200).json({ success: true, data: booking });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
