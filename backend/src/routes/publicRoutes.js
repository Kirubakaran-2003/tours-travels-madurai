import express from 'express';
import { VEHICLES, ROUTES, PACKAGES, REVIEWS } from '../data/catalogData.js';

const router = express.Router();

const BUSINESS_INFO = {
  brandName: 'Tours and Travels in Madurai',
  tagline: 'Travel with Trust',
  phone: process.env.BUSINESS_PHONE || '+91 80721 22591',
  whatsapp: process.env.BUSINESS_WHATSAPP || '918072122591',
  email: process.env.BUSINESS_EMAIL || 'toursandtravelsinmadurai0@gmail.com',
  address: '295/2, Santhosh Nagar, Nethaji Street, Vallananthapuram, Avaniapuram, Madurai, Tamil Nadu - 625012',
  cities: [
    'Madurai', 'Chennai', 'Bangalore', 'Coimbatore', 'Rameswaram',
    'Kanyakumari', 'Pondicherry', 'Salem', 'Trichy', 'Trivandrum',
    'Kodaikanal', 'Munnar', 'Palani', 'Thiruchendur', 'Thekkady', 'Ooty'
  ],
  airportPackages: [
    {
      id: 'sedan_4',
      name: 'Sedan Airport / Local (20 Km)',
      carType: 'Swift Dzire / Etios AC',
      hours: 4,
      allowedKm: 20,
      baseFare: 800,
      extraKm: '₹15/km',
      extraHour: '₹300/hr',
      features: ['Pickup from Madurai Airport (IXM) or City', 'Up to 4 passengers', 'AC enabled', 'Doorstep drop']
    },
    {
      id: 'suv_4',
      name: 'SUV Airport / Local (20 Km)',
      carType: 'Ertiga / Innova AC',
      hours: 4,
      allowedKm: 20,
      baseFare: 1500,
      extraKm: '₹20/km',
      extraHour: '₹600/hr',
      features: ['Madurai Airport to City Transfer', 'Up to 6-7 passengers', 'Spacious luggage room', 'Direct chauffeur pickup']
    }
  ]
};

const getSortedVehicles = () =>
  VEHICLES.filter((v) => v.active).sort((a, b) => a.sortOrder - b.sortOrder);

const getSortedRoutes = () =>
  [...ROUTES].sort((a, b) => Number(b.popular) - Number(a.popular) || a.distanceKm - b.distanceKm);

const getActivePackages = () => [...PACKAGES];

function computeFareEstimate({ tripType, vehicle, distanceKm, days }) {
  const numDays = Math.max(1, Number(days) || 1);
  const rawKm = Math.max(0, Number(distanceKm) || 0);

  if (tripType === 'local') {
    const isLarge = ['suv', 'innova', 'innova-crysta', 'tempo-12', 'tempo-18'].includes(vehicle.id);
    const base = isLarge ? 2600 : 1800;
    return {
      tripType,
      billableKm: 80,
      days: 1,
      kmCharge: base,
      driverBatta: 0,
      estimatedTotal: base,
      breakdown: `8 Hrs / 80 Km Local Madurai Sightseeing (${vehicle.name})`,
      extraNotes: 'Extra km and extra hour billed as per tariff. Parking & temple entry fees extra.'
    };
  }

  if (tripType === 'airport') {
    const isLarge = ['suv', 'innova', 'innova-crysta', 'tempo-12', 'tempo-18'].includes(vehicle.id);
    const base = isLarge ? 1500 : 800;
    return {
      tripType,
      billableKm: 20,
      days: 1,
      kmCharge: base,
      driverBatta: 0,
      estimatedTotal: base,
      breakdown: 'Madurai Airport (IXM) / Railway Junction Transfer up to 20 Km',
      extraNotes: 'Airport parking / toll charges actuals apply if applicable.'
    };
  }

  if (tripType === 'day_rental') {
    const dayRentTotal = vehicle.dayRent * numDays;
    const kmTotal = rawKm * vehicle.runningKmRate;
    return {
      tripType,
      billableKm: rawKm,
      days: numDays,
      kmCharge: dayRentTotal + kmTotal,
      driverBatta: 0,
      estimatedTotal: dayRentTotal + kmTotal,
      breakdown: `${numDays} day(s) × ₹${vehicle.dayRent}/day + ${rawKm} km × ₹${vehicle.runningKmRate}/km`,
      extraNotes: 'Tollgate, parking, driver allowance, hills & state permit extra as actuals.'
    };
  }

  if (tripType === 'outstation_oneway') {
    const effectiveKm = Math.max(rawKm || 150, 150);
    const kmCharge = effectiveKm * vehicle.oneWayRate;
    const batta = vehicle.driverBatta;
    return {
      tripType,
      billableKm: effectiveKm,
      days: 1,
      kmCharge,
      driverBatta: batta,
      estimatedTotal: kmCharge + batta,
      breakdown: `${effectiveKm} km (min 150 km) × ₹${vehicle.oneWayRate}/km + ₹${batta} driver batta`,
      extraNotes: 'One-way toll & state permit charges actuals extra.'
    };
  }

  // Default: outstation_round
  const tripDistance = rawKm > 0 ? rawKm * 2 : vehicle.minKmPerDay * numDays;
  const minBillableKm = vehicle.minKmPerDay * numDays;
  const billableKm = Math.max(tripDistance, minBillableKm);
  const kmCharge = billableKm * vehicle.ratePerKm;
  const batta = vehicle.driverBatta * numDays;

  return {
    tripType: 'outstation_round',
    billableKm,
    days: numDays,
    kmCharge,
    driverBatta: batta,
    estimatedTotal: kmCharge + batta,
    breakdown: `${billableKm} billable km (min ${vehicle.minKmPerDay} km/day × ${numDays}d) × ₹${vehicle.ratePerKm}/km + ₹${batta} driver batta`,
    extraNotes: 'Tollgate, parking, hills & state permit charges borne by customer.'
  };
}

router.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'Tours and Travels in Madurai API', timestamp: new Date().toISOString() });
});

router.get('/catalog', (_req, res) => {
  res.json({
    business: BUSINESS_INFO,
    vehicles: getSortedVehicles(),
    routes: getSortedRoutes(),
    packages: getActivePackages(),
    reviews: [...REVIEWS].sort((a, b) => b.id - a.id).slice(0, 12)
  });
});

router.get('/vehicles', (_req, res) => {
  res.json({ vehicles: getSortedVehicles() });
});

router.get('/routes', (req, res) => {
  const search = (req.query.q || '').toString().trim().toLowerCase();
  let rows = getSortedRoutes();
  if (search) {
    rows = rows.filter((r) => r.to.toLowerCase().includes(search) || r.from.toLowerCase().includes(search));
  }
  res.json({ routes: rows });
});

router.get('/packages', (req, res) => {
  const category = (req.query.category || '').toString().trim();
  let rows = getActivePackages();
  if (category && category !== 'All') {
    rows = rows.filter((p) => p.category === category);
  }
  res.json({ packages: rows });
});

router.post('/estimate-fare', (req, res) => {
  const { tripType = 'outstation_round', vehicleId = 'dzire', fromCity, toCity, customKm, days = 1 } = req.body || {};

  const vehicle =
    VEHICLES.find((v) => v.id === vehicleId) ||
    VEHICLES.find((v) => v.id === 'dzire');

  if (!vehicle) {
    return res.status(404).json({ error: 'Vehicle not found' });
  }

  let distanceKm = Number(customKm) || 0;
  let matchedRoute = null;
  if (!distanceKm && toCity) {
    const cleanTo = toCity.trim().toLowerCase();
    matchedRoute = ROUTES.find((r) => r.to.toLowerCase() === cleanTo) || null;
    if (matchedRoute) {
      distanceKm = matchedRoute.distanceKm;
    }
  }
  if (!distanceKm) {
    distanceKm = 250;
  }

  const estimate = computeFareEstimate({ tripType, vehicle, distanceKm, days });
  res.json({
    vehicle,
    route: matchedRoute,
    fromCity: fromCity || 'Madurai',
    toCity: toCity || 'Custom Destination',
    oneWayDistanceKm: distanceKm,
    ...estimate
  });
});

router.post('/bookings', (req, res) => {
  const {
    tripType = 'outstation_round',
    pickupLocation = 'Madurai',
    dropDestination = 'Rameswaram',
    doorstepAddress = '',
    pickupDate,
    returnDate = '',
    pickupTime = '06:00',
    vehicleId = 'dzire',
    passengers = 2,
    passengerName,
    phone,
    email = '',
    days = 1,
    customKm = 0,
    notes = ''
  } = req.body || {};

  if (!passengerName || !passengerName.trim()) {
    return res.status(400).json({ error: 'Passenger name is required.' });
  }
  const cleanPhone = (phone || '').toString().replace(/\s+/g, '');
  if (!cleanPhone || cleanPhone.length < 8) {
    return res.status(400).json({ error: 'Valid contact phone number is required.' });
  }
  if (!pickupDate) {
    return res.status(400).json({ error: 'Pickup date is required.' });
  }

  const cleanVeh = (vehicleId || '').toString().trim().toLowerCase();
  const vehicle =
    VEHICLES.find((v) => v.id === vehicleId || v.name.toLowerCase() === cleanVeh) ||
    VEHICLES.find((v) => v.id === 'dzire');

  const routeRow = dropDestination
    ? ROUTES.find((r) => r.to.toLowerCase() === dropDestination.trim().toLowerCase()) || null
    : null;
  const distKm = Number(customKm) || (routeRow ? routeRow.distanceKm : 0);
  const estimate = computeFareEstimate({ tripType, vehicle, distanceKm: distKm, days });

  const bookingCode = `MBT-${Math.floor(1000 + Math.random() * 9000)}`;
  const finalDrop = tripType === 'local' ? 'Local Madurai Sightseeing (8 Hr / 80 Km)' : dropDestination;

  const created = {
    booking_code: bookingCode,
    trip_type: tripType,
    pickup_location: pickupLocation.trim(),
    drop_destination: finalDrop.trim(),
    doorstep_address: doorstepAddress.trim(),
    pickup_date: pickupDate,
    return_date: returnDate || '',
    pickup_time: pickupTime,
    vehicle_id: vehicle.id,
    vehicle_name: vehicle.name,
    passengers: Math.max(1, Number(passengers) || 2),
    passenger_name: passengerName.trim(),
    phone: cleanPhone,
    email: email.trim(),
    estimated_km: estimate.billableKm,
    estimated_fare: estimate.estimatedTotal,
    notes: notes.trim(),
    status: 'pending',
    created_at: new Date().toISOString()
  };

  const tripTypeLabels = {
    outstation_round: 'Outstation Round Trip',
    outstation_oneway: 'Outstation One-Way Drop',
    local: 'Local Madurai Sightseeing (8 Hr / 80 Km)',
    airport: 'Madurai Airport / Station Transfer',
    day_rental: 'Multi-Day Outstation Rental'
  };

  const waMessage = [
    '*NEW CAB BOOKING - TOURS AND TRAVELS IN MADURAI*',
    '━━━━━━━━━━━━━━━━━━━━━━━━',
    `🎫 *Booking ID:* #${bookingCode}`,
    `🚖 *Trip Type:* ${tripTypeLabels[tripType] || tripType}`,
    `📍 *Pickup:* ${pickupLocation}`,
    `🎯 *Drop:* ${finalDrop}`,
    `🏠 *Address:* ${doorstepAddress || 'To be shared on call'}`,
    `📅 *Pickup Date:* ${pickupDate}${tripType === 'outstation_round' && returnDate ? ` (Return: ${returnDate})` : ''}`,
    `⏰ *Pickup Time:* ${pickupTime}`,
    `🚗 *Vehicle:* ${vehicle.name} (${vehicle.price})`,
    `💰 *Est. Fare:* ₹${estimate.estimatedTotal.toLocaleString('en-IN')}`,
    `👥 *Passengers:* ${passengers}`,
    `👤 *Name:* ${passengerName}`,
    `📞 *Phone:* ${cleanPhone}`,
    `📝 *Notes:* ${notes || 'None'}`,
    '━━━━━━━━━━━━━━━━━━━━━━━━',
    'Please confirm cab availability & driver details.'
  ].join('\n');

  res.status(201).json({
    booking: created,
    estimate,
    whatsappUrl: `https://wa.me/${BUSINESS_INFO.whatsapp}?text=${encodeURIComponent(waMessage)}`
  });
});

router.get('/bookings/track', (req, res) => {
  const code = (req.query.code || '').toString().trim().toUpperCase().replace(/^#/, '');
  if (!code) {
    return res.status(400).json({ error: 'Booking ID (e.g., MBT-1234) is required.' });
  }
  return res.status(404).json({
    error: `Booking history lookup is disabled. Please confirm #${code} via WhatsApp (${BUSINESS_INFO.phone}).`
  });
});

router.post('/enquiries', (req, res) => {
  const { name, phone, email = '', travelDetails = '', message = '' } = req.body || {};

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Name is required.' });
  }
  if (!phone || phone.toString().trim().length < 8) {
    return res.status(400).json({ error: 'Valid phone number is required.' });
  }

  const created = {
    id: Math.floor(100 + Math.random() * 900),
    name: name.trim(),
    phone: phone.toString().trim(),
    email: email.trim(),
    travel_details: travelDetails.trim(),
    message: message.trim(),
    status: 'new',
    created_at: new Date().toISOString()
  };

  const waText = [
    '*Customer Enquiry - Tours and Travels in Madurai*',
    `👤 *Name:* ${name}`,
    `📞 *Phone:* ${phone}`,
    `🚖 *Travel Details:* ${travelDetails || 'General Enquiry'}`,
    `💬 *Message:* ${message || 'No additional note'}`
  ].join('\n');

  res.status(201).json({
    enquiry: created,
    whatsappUrl: `https://wa.me/${BUSINESS_INFO.whatsapp}?text=${encodeURIComponent(waText)}`
  });
});

router.get('/reviews', (_req, res) => {
  const reviews = [...REVIEWS].sort((a, b) => b.id - a.id).slice(0, 20);
  res.json({ reviews });
});

router.post('/reviews', (req, res) => {
  const { customerName, city = 'Madurai', tripRoute, rating = 5, comment } = req.body || {};
  if (!customerName || !tripRoute || !comment) {
    return res.status(400).json({ error: 'Name, trip route, and review comment are required.' });
  }
  const safeRating = Math.min(5, Math.max(1, Number(rating) || 5));
  res.status(201).json({
    review: {
      id: REVIEWS.length + 1,
      customer_name: customerName.trim(),
      city: city.trim(),
      trip_route: tripRoute.trim(),
      rating: safeRating,
      comment: comment.trim(),
      verified: 1,
      created_at: new Date().toISOString()
    }
  });
});

export default router;
