const axios = require('axios');
axios.get('http://localhost:5000/api/v1/tours?limit=50').then(res => {
  const japan = res.data.data.find(t => t.TourTitle.toLowerCase().includes('japan'));
  console.log(japan);
}).catch(console.error);
