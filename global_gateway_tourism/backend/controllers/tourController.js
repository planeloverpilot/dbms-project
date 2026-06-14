const { Tour, Destination, Review } = require('../models');

const { Op } = require('sequelize');

exports.getTours = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, sort, destinationId } = req.query;
    
    // Pagination
    const offset = (page - 1) * limit;

    // Filtering & Searching
    let whereClause = {};
    if (destinationId) whereClause.DestinationID = destinationId;
    if (search) {
      whereClause.TourTitle = { [Op.like]: `%${search}%` };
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
        { model: Destination, attributes: ['CityName', 'Country'] },
        { model: Review, attributes: ['StarRating'] }
      ]
    });

    res.status(200).json({ 
      success: true, 
      data: tours,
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
        { model: Review }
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
    const tour = await Tour.create(req.body);
    res.status(201).json({ success: true, data: tour });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateTour = async (req, res) => {
  try {
    const tour = await Tour.findByPk(req.params.id);
    if (!tour) return res.status(404).json({ success: false, message: 'Tour not found' });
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
    await tour.destroy();
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
