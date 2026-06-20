const { Tour, Destination, Review, User, Booking } = require('../models');

const { Op } = require('sequelize');

exports.getTours = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, sort, destinationId, hostId, maxPrice, climateType } = req.query;
    
    // Pagination
    const offset = (page - 1) * limit;

    // Filtering & Searching
    let whereClause = {};
    if (destinationId) whereClause.DestinationID = destinationId;
    if (hostId) whereClause.HostID = hostId;
    if (search) {
      whereClause.TourTitle = { [Op.like]: `%${search}%` };
    }
    if (maxPrice) {
      whereClause.PricePerPerson = { [Op.lte]: maxPrice };
    }

    let destinationWhere = {};
    if (climateType) {
      destinationWhere.ClimateType = { [Op.like]: `%${climateType}%` };
    }

    // Filter out past tours for public view
    if (req.query.includePast !== 'true') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      whereClause.StartDate = {
        [Op.or]: [
          { [Op.gte]: today },
          { [Op.is]: null }
        ]
      };
    }

    // Sorting
    let orderClause = [];
    if (sort === 'price_asc') orderClause.push(['PricePerPerson', 'ASC']);
    else if (sort === 'price_desc') orderClause.push(['PricePerPerson', 'DESC']);
    else if (sort === 'duration_desc') orderClause.push(['DurationInDays', 'DESC']);
    else orderClause.push(['TourID', 'DESC']);

    const { count, rows: tours } = await Tour.findAndCountAll({
      where: whereClause,
      order: orderClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      include: [
        { 
          model: Destination, 
          attributes: ['CityName', 'Country', 'ClimateType'],
          where: Object.keys(destinationWhere).length > 0 ? destinationWhere : undefined
        },
        { model: Review, attributes: ['StarRating'] },
        { model: User, as: 'Host', attributes: ['FullName'] }
      ]
    });

    const toursWithCapacity = tours.map((tour) => {
      return {
        ...tour.toJSON(),
        remainingCapacity: tour.MaxCapacity // Indicates capacity per available date
      };
    });

    res.status(200).json({ 
      success: true, 
      data: toursWithCapacity,
      pagination: {
        totalItems: count,
        totalPages: Math.ceil(count / limit),
        currentPage: parseInt(page),
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getTour = async (req, res) => {
  try {
    const tour = await Tour.findByPk(req.params.id, {
      include: [
        { model: Destination },
        { model: Review },
        { model: User, as: 'Host', attributes: ['FullName'] }
      ]
    });
    if (!tour) return res.status(404).json({ success: false, message: 'Tour not found' });
    res.status(200).json({ success: true, data: tour });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createTour = async (req, res) => {
  try {
    const tour = await Tour.create({
      ...req.body,
      HostID: req.user.id
    });
    res.status(201).json({ success: true, data: tour });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateTour = async (req, res) => {
  try {
    const tour = await Tour.findByPk(req.params.id);
    if (!tour) return res.status(404).json({ success: false, message: 'Tour not found' });
    if (tour.HostID && tour.HostID !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this tour' });
    }
    await tour.update(req.body);
    res.status(200).json({ success: true, data: tour });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteTour = async (req, res) => {
  try {
    const tour = await Tour.findByPk(req.params.id);
    if (!tour) return res.status(404).json({ success: false, message: 'Tour not found' });
    if (tour.HostID && tour.HostID !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this tour' });
    }
    await tour.destroy();
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getTourAvailability = async (req, res) => {
  try {
    const tour = await Tour.findByPk(req.params.id);
    if (!tour) return res.status(404).json({ success: false, message: 'Tour not found' });

    const bookings = await Booking.findAll({
      where: {
        TourID: req.params.id,
        BookingStatus: { [Op.in]: ['Pending', 'Confirmed'] }
      },
      attributes: ['TravelDate']
    });

    // ANY booking blocks that specific date
    const bookedDates = [...new Set(bookings.map(b => b.TravelDate))];

    res.status(200).json({
      success: true,
      data: {
        remainingCapacity: tour.MaxCapacity,
        bookedDates
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
