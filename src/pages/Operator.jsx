import React, { useState, useEffect, useMemo, useRef } from 'react';

// Mock data for the operator's campground
const MOCK_CAMPGROUND = {
  id: 1,
  name: "Ponderosa Pines RV Resort",
  location: "Flagstaff, Arizona",
  totalSites: 32,
  amenities: ["Full Hookups", "WiFi", "Pool", "Laundry", "Pet Friendly", "Showers"]
};

// Seasonal pricing factors (multipliers)
const SEASONAL_FACTORS = {
  0: 0.85,  // January - low
  1: 0.85,  // February - low
  2: 0.95,  // March - shoulder
  3: 1.1,   // April - spring break
  4: 1.15,  // May - warming up
  5: 1.35,  // June - peak summer
  6: 1.4,   // July - peak summer
  7: 1.35,  // August - peak summer
  8: 1.1,   // September - shoulder
  9: 1.0,   // October - fall
  10: 0.9,  // November - low
  11: 0.95  // December - holidays
};

// Mock weather data for next 10 days (would be API in production)
const generateMockWeather = () => {
  const weather = [];
  const conditions = ['sunny', 'partly_cloudy', 'cloudy', 'rainy'];
  for (let i = 0; i < 10; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    weather.push({
      date: date.toISOString().split('T')[0],
      condition: conditions[Math.floor(Math.random() * 3)], // Bias towards good weather
      highTemp: Math.floor(Math.random() * 20) + 65,
      lowTemp: Math.floor(Math.random() * 15) + 45
    });
  }
  return weather;
};

const MOCK_WEATHER = generateMockWeather();

// Calculate recommended price for a site
const calculateRecommendedPrice = (basePrice, date = new Date()) => {
  const month = date.getMonth();
  const seasonalFactor = SEASONAL_FACTORS[month];
  
  // Day of week factor (weekends cost more)
  const dayOfWeek = date.getDay();
  const weekendFactor = (dayOfWeek === 0 || dayOfWeek === 5 || dayOfWeek === 6) ? 1.15 : 1.0;
  
  // Weather factor (check if date is within weather forecast range)
  const dateStr = date.toISOString().split('T')[0];
  const weatherData = MOCK_WEATHER.find(w => w.date === dateStr);
  let weatherFactor = 1.0;
  if (weatherData) {
    if (weatherData.condition === 'sunny') weatherFactor = 1.1;
    else if (weatherData.condition === 'partly_cloudy') weatherFactor = 1.05;
    else if (weatherData.condition === 'rainy') weatherFactor = 0.9;
  }
  
  const recommended = Math.round(basePrice * seasonalFactor * weekendFactor * weatherFactor);
  return recommended;
};

// Generate mock sites with amenities
const generateMockSites = () => {
  const types = ['rv', 'tent', 'cabin', 'glamping'];
  const typeNames = { rv: 'RV Site', tent: 'Tent Site', cabin: 'Cabin', glamping: 'Glamping' };
  const typePrices = { rv: [45, 75], tent: [25, 40], cabin: [95, 150], glamping: [120, 200] };
  
  const sites = [];
  const rows = ['A', 'B', 'C', 'D', 'E'];
  let id = 1;
  
  rows.forEach((row, rowIndex) => {
    const sitesInRow = rowIndex < 2 ? 8 : rowIndex < 4 ? 6 : 4;
    for (let i = 1; i <= sitesInRow; i++) {
      const type = types[Math.floor(Math.random() * (rowIndex < 2 ? 2 : 4))];
      const [minPrice, maxPrice] = typePrices[type];
      const basePrice = Math.floor(Math.random() * (maxPrice - minPrice) + minPrice);
      
      // Random last maintenance date (0-120 days ago)
      const lastMaintenanceDate = new Date(Date.now() - Math.random() * 120 * 24 * 60 * 60 * 1000);
      
      // Random booking count since last maintenance
      const bookingsSinceLastMaintenance = Math.floor(Math.random() * 25);
      
      sites.push({
        id: id,
        name: `${row}${i}`,
        type,
        typeName: typeNames[type],
        basePrice,
        currentPrice: basePrice,
        // Calendar-based pricing overrides
        calendarPricing: {},
        status: Math.random() > 0.15 ? 'active' : 'maintenance',
        // Amenities
        amenities: {
          waterHookup: type === 'rv' || type === 'glamping' ? Math.random() > 0.1 : false,
          sewerHookup: type === 'rv' ? Math.random() > 0.3 : false,
          power50Amp: type === 'rv' ? Math.random() > 0.5 : false,
          power30Amp: type === 'rv' || type === 'cabin' || type === 'glamping' ? Math.random() > 0.3 : false,
          power20Amp: type === 'tent' ? Math.random() > 0.5 : Math.random() > 0.7
        },
        // For RV sites
        maxLength: type === 'rv' ? [30, 35, 40, 45][Math.floor(Math.random() * 4)] : null,
        // For non-RV
        capacity: type === 'tent' ? [4, 6, 8][Math.floor(Math.random() * 3)] : 
                  type === 'cabin' ? [4, 6][Math.floor(Math.random() * 2)] :
                  type === 'glamping' ? 2 : null,
        lastMaintenance: lastMaintenanceDate.toISOString(),
        bookingsSinceLastMaintenance,
        // Extra amenities for cabins/glamping
        extraAmenities: type === 'cabin' ? ['Kitchen', 'Bathroom', 'AC'] : 
                        type === 'glamping' ? ['Queen Bed'] : []
      });
      id++;
    }
  });
  return sites;
};

// Generate mock bookings
const generateMockBookings = (sites) => {
  const bookings = [];
  const names = ['John Smith', 'Sarah Johnson', 'Mike Williams', 'Emily Brown', 'David Lee', 'Lisa Anderson', 'Chris Taylor', 'Amanda White', 'Ryan Martinez', 'Jessica Garcia'];
  
  for (let i = 0; i < 45; i++) {
    const site = sites[Math.floor(Math.random() * sites.length)];
    const checkInOffset = Math.floor(Math.random() * 60) - 30;
    const nights = Math.floor(Math.random() * 5) + 1;
    const checkIn = new Date(Date.now() + checkInOffset * 24 * 60 * 60 * 1000);
    const checkOut = new Date(checkIn.getTime() + nights * 24 * 60 * 60 * 1000);
    
    let status = 'confirmed';
    if (checkIn < new Date() && checkOut > new Date()) status = 'checked-in';
    else if (checkOut < new Date()) status = Math.random() > 0.1 ? 'completed' : 'cancelled';
    
    bookings.push({
      id: `BK${1000 + i}`,
      siteId: site.id,
      siteName: site.name,
      siteType: site.typeName,
      guestName: names[Math.floor(Math.random() * names.length)],
      guestEmail: `guest${i}@email.com`,
      guests: Math.floor(Math.random() * 4) + 1,
      checkIn: checkIn.toISOString().split('T')[0],
      checkOut: checkOut.toISOString().split('T')[0],
      nights,
      pricePerNight: site.currentPrice,
      total: site.currentPrice * nights,
      status,
      bookedAt: new Date(checkIn.getTime() - Math.random() * 14 * 24 * 60 * 60 * 1000).toISOString()
    });
  }
  
  return bookings.sort((a, b) => new Date(a.checkIn) - new Date(b.checkIn));
};

// Check if site needs attention
const checkSiteNeedsAttention = (site) => {
  const reasons = [];
  
  // Check maintenance (90 days = ~3 months)
  const daysSinceLastMaintenance = Math.floor((Date.now() - new Date(site.lastMaintenance)) / (24 * 60 * 60 * 1000));
  if (daysSinceLastMaintenance >= 90) {
    reasons.push({ type: 'maintenance_due', message: `${daysSinceLastMaintenance} days since maintenance` });
  }
  
  // Check consecutive bookings (threshold: 15)
  if (site.bookingsSinceLastMaintenance >= 15) {
    reasons.push({ type: 'heavy_use', message: `${site.bookingsSinceLastMaintenance} bookings since maintenance` });
  }
  
  // Check price deviation
  const recommendedPrice = calculateRecommendedPrice(site.basePrice);
  const priceDiff = Math.abs(site.currentPrice - recommendedPrice);
  const priceDeviation = priceDiff / recommendedPrice;
  if (priceDeviation > 0.15) {
    const direction = site.currentPrice > recommendedPrice ? 'higher' : 'lower';
    reasons.push({ 
      type: 'price_deviation', 
      message: `Price $${site.currentPrice} is ${direction} than recommended $${recommendedPrice}` 
    });
  }
  
  return reasons;
};

// Generate analytics data with occupancy comparison
const generateAnalytics = (bookings, sites) => {
  const today = new Date();
  const thisMonth = today.getMonth();
  const thisYear = today.getFullYear();
  const lastMonth = thisMonth === 0 ? 11 : thisMonth - 1;
  const lastMonthYear = thisMonth === 0 ? thisYear - 1 : thisYear;
  
  // Monthly revenue for the past 6 months
  const monthlyRevenue = [];
  for (let i = 5; i >= 0; i--) {
    const month = new Date(thisYear, thisMonth - i, 1);
    const monthBookings = bookings.filter(b => {
      const bookingMonth = new Date(b.checkIn);
      return bookingMonth.getMonth() === month.getMonth() && 
             bookingMonth.getFullYear() === month.getFullYear() &&
             b.status !== 'cancelled';
    });
    monthlyRevenue.push({
      month: month.toLocaleDateString('en-US', { month: 'short' }),
      revenue: monthBookings.reduce((sum, b) => sum + b.total, 0),
      bookings: monthBookings.length
    });
  }
  
  // Current month stats
  const currentMonthBookings = bookings.filter(b => {
    const d = new Date(b.checkIn);
    return d.getMonth() === thisMonth && d.getFullYear() === thisYear && b.status !== 'cancelled';
  });
  
  // Last month stats for comparison
  const lastMonthBookings = bookings.filter(b => {
    const d = new Date(b.checkIn);
    return d.getMonth() === lastMonth && d.getFullYear() === lastMonthYear && b.status !== 'cancelled';
  });
  
  const totalRevenue = currentMonthBookings.reduce((sum, b) => sum + b.total, 0);
  const lastMonthRevenue = lastMonthBookings.reduce((sum, b) => sum + b.total, 0);
  
  const avgStay = currentMonthBookings.length > 0 
    ? currentMonthBookings.reduce((sum, b) => sum + b.nights, 0) / currentMonthBookings.length 
    : 0;
  const lastMonthAvgStay = lastMonthBookings.length > 0 
    ? lastMonthBookings.reduce((sum, b) => sum + b.nights, 0) / lastMonthBookings.length 
    : 0;
  
  // Calculate occupancy rate for current month
  const daysInCurrentMonth = new Date(thisYear, thisMonth + 1, 0).getDate();
  const totalSiteNights = sites.length * daysInCurrentMonth;
  const bookedNights = currentMonthBookings.reduce((sum, b) => sum + b.nights, 0);
  const occupancyRate = Math.round((bookedNights / totalSiteNights) * 100);
  
  // Last month occupancy
  const daysInLastMonth = new Date(lastMonthYear, lastMonth + 1, 0).getDate();
  const lastMonthTotalSiteNights = sites.length * daysInLastMonth;
  const lastMonthBookedNights = lastMonthBookings.reduce((sum, b) => sum + b.nights, 0);
  const lastMonthOccupancy = Math.round((lastMonthBookedNights / lastMonthTotalSiteNights) * 100);
  
  return {
    monthlyRevenue,
    currentMonth: {
      revenue: totalRevenue,
      bookings: currentMonthBookings.length,
      avgStay: avgStay.toFixed(1),
      occupancyRate
    },
    comparison: {
      revenue: lastMonthRevenue > 0 ? Math.round(((totalRevenue - lastMonthRevenue) / lastMonthRevenue) * 100) : 0,
      bookings: lastMonthBookings.length > 0 ? Math.round(((currentMonthBookings.length - lastMonthBookings.length) / lastMonthBookings.length) * 100) : 0,
      avgStay: lastMonthAvgStay > 0 ? Math.round(((avgStay - lastMonthAvgStay) / lastMonthAvgStay) * 100) : 0,
      occupancyRate: lastMonthOccupancy > 0 ? occupancyRate - lastMonthOccupancy : 0
    }
  };
};

const MOCK_SITES = generateMockSites();
const MOCK_BOOKINGS = generateMockBookings(MOCK_SITES);
const MOCK_ANALYTICS = generateAnalytics(MOCK_BOOKINGS, MOCK_SITES);

// Icon components
const Icons = {
  Dashboard: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>
    </svg>
  ),
  Calendar: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>
    </svg>
  ),
  Sites: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/><path d="M9 9v.01"/><path d="M9 12v.01"/><path d="M9 15v.01"/><path d="M9 18v.01"/>
    </svg>
  ),
  TrendingUp: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>
    </svg>
  ),
  TrendingDown: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/>
    </svg>
  ),
  Users: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
  DollarSign: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
    </svg>
  ),
  Percent: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="19" x2="5" y1="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>
    </svg>
  ),
  Clock: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
    </svg>
  ),
  Plus: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/>
    </svg>
  ),
  Edit: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>
    </svg>
  ),
  Trash: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
    </svg>
  ),
  X: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
    </svg>
  ),
  Check: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  ),
  ChevronLeft: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m15 18-6-6 6-6"/>
    </svg>
  ),
  ChevronRight: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m9 18 6-6-6-6"/>
    </svg>
  ),
  Search: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
    </svg>
  ),
  Filter: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
    </svg>
  ),
  LogOut: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>
    </svg>
  ),
  Bell: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
    </svg>
  ),
  Caravan: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="4" height="4" x="2" y="9" rx="1"/><path d="M10 9h11a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-1"/><circle cx="18" cy="17" r="2"/><path d="M6 17H4"/><circle cx="8" cy="17" r="2"/><path d="M12 17h-2"/>
    </svg>
  ),
  Tent: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 21 14 3"/><path d="M20.5 21 10 3"/><path d="M15.5 21 12 15l-3.5 6"/><path d="M2 21h20"/>
    </svg>
  ),
  Home: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  ),
  Sparkles: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
    </svg>
  ),
  AlertCircle: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>
    </svg>
  ),
  AlertTriangle: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/>
    </svg>
  ),
  CheckCircle: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><polyline points="9 12 12 15 16 10"/>
    </svg>
  ),
  Wrench: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
    </svg>
  ),
  Droplet: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>
    </svg>
  ),
  Zap: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
    </svg>
  ),
  Sun: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>
    </svg>
  ),
  Cloud: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>
    </svg>
  ),
  CloudRain: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 14v6"/><path d="M8 14v6"/><path d="M12 16v6"/>
    </svg>
  ),
  Square: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="18" x="3" y="3" rx="2"/>
    </svg>
  ),
  CheckSquare: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="18" x="3" y="3" rx="2"/><path d="m9 12 2 2 4-4"/>
    </svg>
  ),
  Settings: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>
    </svg>
  ),
  BarChart: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" x2="12" y1="20" y2="10"/><line x1="18" x2="18" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="16"/>
    </svg>
  ),
  Map: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" x2="9" y1="3" y2="18"/><line x1="15" x2="15" y1="6" y2="21"/>
    </svg>
  ),
  Upload: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>
    </svg>
  ),
  Globe: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
    </svg>
  ),
  Move: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="5 9 2 12 5 15"/><polyline points="9 5 12 2 15 5"/><polyline points="15 19 12 22 9 19"/><polyline points="19 9 22 12 19 15"/><line x1="2" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="22"/>
    </svg>
  ),
  Square2: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="18" x="3" y="3" rx="2"/>
    </svg>
  ),
  Layers: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>
    </svg>
  ),
  MousePointer: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 3 7.07 16.97 2.51-7.39 7.39-2.51L3 3z"/><path d="m13 13 6 6"/>
    </svg>
  ),
  Save: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>
    </svg>
  ),
  Image: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>
    </svg>
  ),
  ZoomIn: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="11" x2="11" y1="8" y2="14"/><line x1="8" x2="14" y1="11" y2="11"/>
    </svg>
  ),
  ZoomOut: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="8" x2="14" y1="11" y2="11"/>
    </svg>
  ),
  RotateCcw: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>
    </svg>
  )
};

// Main Operator Dashboard
export default function OperatorDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sites, setSites] = useState(MOCK_SITES);
  const [bookings, setBookings] = useState(MOCK_BOOKINGS);
  const [analytics, setAnalytics] = useState(MOCK_ANALYTICS);
  const [showSiteModal, setShowSiteModal] = useState(false);
  const [editingSite, setEditingSite] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showBulkPriceModal, setShowBulkPriceModal] = useState(false);
  const [showBulkMaintenanceModal, setShowBulkMaintenanceModal] = useState(false);
  const [showNeedsAttentionModal, setShowNeedsAttentionModal] = useState(false);
  const [selectedSites, setSelectedSites] = useState([]);
  
  // Map editor state
  const [mapData, setMapData] = useState({
    backgroundImage: null,
    backgroundType: null, // 'upload' or 'satellite'
    drawnSites: [],
    zoom: 1,
    pan: { x: 0, y: 0 }
  });
  
  // Calendar state
  const [calendarDate, setCalendarDate] = useState(new Date());
  
  // Sites needing attention
  const sitesNeedingAttention = useMemo(() => {
    return sites.map(site => ({
      ...site,
      attentionReasons: checkSiteNeedsAttention(site)
    })).filter(site => site.attentionReasons.length > 0);
  }, [sites]);
  
  const handleAddSite = () => {
    setEditingSite(null);
    setShowSiteModal(true);
  };
  
  const handleEditSite = (site) => {
    setEditingSite(site);
    setShowSiteModal(true);
  };
  
  const handleSaveSite = (siteData) => {
    if (editingSite) {
      setSites(sites.map(s => s.id === editingSite.id ? { ...s, ...siteData } : s));
    } else {
      const newSite = {
        ...siteData,
        id: Math.max(...sites.map(s => s.id)) + 1,
        status: 'active',
        lastMaintenance: new Date().toISOString(),
        bookingsSinceLastMaintenance: 0,
        calendarPricing: {}
      };
      setSites([...sites, newSite]);
    }
    setShowSiteModal(false);
  };
  
  const handleDeleteSite = (siteId) => {
    if (confirm('Are you sure you want to delete this site?')) {
      setSites(sites.filter(s => s.id !== siteId));
    }
  };
  
  const handleToggleSiteStatus = (siteId) => {
    setSites(sites.map(s => {
      if (s.id === siteId) {
        const newStatus = s.status === 'active' ? 'maintenance' : 'active';
        return { 
          ...s, 
          status: newStatus,
          // Reset maintenance tracking when returning to active
          ...(newStatus === 'active' ? { 
            lastMaintenance: new Date().toISOString(),
            bookingsSinceLastMaintenance: 0
          } : {})
        };
      }
      return s;
    }));
  };
  
  const handleBulkPriceUpdate = (siteIds, priceChange, isPercentage) => {
    setSites(sites.map(s => {
      if (siteIds.includes(s.id)) {
        const newPrice = isPercentage 
          ? Math.round(s.basePrice * (1 + priceChange / 100))
          : s.basePrice + priceChange;
        return { ...s, basePrice: Math.max(1, newPrice), currentPrice: Math.max(1, newPrice) };
      }
      return s;
    }));
    setShowBulkPriceModal(false);
    setSelectedSites([]);
  };
  
  const handleBulkMaintenanceUpdate = (siteIds, setToMaintenance) => {
    setSites(sites.map(s => {
      if (siteIds.includes(s.id)) {
        return { 
          ...s, 
          status: setToMaintenance ? 'maintenance' : 'active',
          ...(setToMaintenance === false ? {
            lastMaintenance: new Date().toISOString(),
            bookingsSinceLastMaintenance: 0
          } : {})
        };
      }
      return s;
    }));
    setShowBulkMaintenanceModal(false);
    setSelectedSites([]);
  };

  return (
    <div style={styles.app}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600&display=swap');
        
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }
        
        body {
          font-family: 'DM Sans', sans-serif;
          background: #f8fafc;
          color: #1e293b;
          line-height: 1.5;
        }
        
        input, button, select, textarea {
          font-family: inherit;
        }
        
        ::placeholder {
          color: #94a3b8;
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-10px); }
          to { opacity: 1; transform: translateX(0); }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        
        .fade-in {
          animation: fadeIn 0.3s ease-out forwards;
        }
        
        .slide-in {
          animation: slideIn 0.3s ease-out forwards;
        }
        
        ::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        
        ::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 3px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
      
      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <div style={styles.sidebarHeader}>
          <div style={styles.logo}>
            <span style={styles.logoIcon}>⛺</span>
            <span style={styles.logoText}>CampSite</span>
          </div>
          <span style={styles.operatorBadge}>Operator</span>
        </div>
        
        <nav style={styles.nav}>
          <NavItem 
            icon={<Icons.Dashboard />} 
            label="Dashboard" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <NavItem 
            icon={<Icons.BarChart />} 
            label="Occupancy" 
            active={activeTab === 'occupancy'} 
            onClick={() => setActiveTab('occupancy')} 
          />
          <NavItem 
            icon={<Icons.Calendar />} 
            label="Bookings" 
            active={activeTab === 'bookings'} 
            onClick={() => setActiveTab('bookings')} 
          />
          <NavItem 
            icon={<Icons.Sites />} 
            label="Sites" 
            active={activeTab === 'sites'} 
            onClick={() => setActiveTab('sites')} 
            badge={sitesNeedingAttention.length > 0 ? sitesNeedingAttention.length : null}
          />
          <NavItem 
            icon={<Icons.Map />} 
            label="Map Editor" 
            active={activeTab === 'map'} 
            onClick={() => setActiveTab('map')} 
          />
        </nav>
        
        <div style={styles.sidebarFooter}>
          <div style={styles.userInfo}>
            <div style={styles.userAvatar}>PP</div>
            <div style={styles.userDetails}>
              <span style={styles.userName}>Ponderosa Pines</span>
              <span style={styles.userRole}>Admin</span>
            </div>
          </div>
          <button style={styles.logoutBtn}>
            <Icons.LogOut />
          </button>
        </div>
      </aside>
      
      {/* Main Content */}
      <main style={styles.main}>
        {/* Header */}
        <header style={styles.header}>
          <div style={styles.headerLeft}>
            <h1 style={styles.pageTitle}>
              {activeTab === 'dashboard' && 'Dashboard'}
              {activeTab === 'occupancy' && 'Occupancy Analytics'}
              {activeTab === 'bookings' && 'Bookings'}
              {activeTab === 'sites' && 'Site Management'}
              {activeTab === 'map' && 'Map Editor'}
            </h1>
            <span style={styles.campgroundName}>{MOCK_CAMPGROUND.name}</span>
          </div>
          <div style={styles.headerRight}>
            {sitesNeedingAttention.length > 0 && (
              <button 
                style={styles.attentionBtn}
                onClick={() => setShowNeedsAttentionModal(true)}
              >
                <Icons.AlertTriangle />
                {sitesNeedingAttention.length} sites need attention
              </button>
            )}
            <button style={styles.notificationBtn}>
              <Icons.Bell />
              <span style={styles.notificationDot} />
            </button>
          </div>
        </header>
        
        {/* Content */}
        <div style={styles.content}>
          {activeTab === 'dashboard' && (
            <DashboardView 
              analytics={analytics} 
              bookings={bookings} 
              sites={sites} 
            />
          )}
          {activeTab === 'occupancy' && (
            <OccupancyView 
              bookings={bookings}
              sites={sites}
            />
          )}
          {activeTab === 'bookings' && (
            <BookingsView 
              bookings={bookings}
              sites={sites}
              calendarDate={calendarDate}
              setCalendarDate={setCalendarDate}
              selectedBooking={selectedBooking}
              setSelectedBooking={setSelectedBooking}
            />
          )}
          {activeTab === 'sites' && (
            <SitesView 
              sites={sites}
              sitesNeedingAttention={sitesNeedingAttention}
              selectedSites={selectedSites}
              setSelectedSites={setSelectedSites}
              onAdd={handleAddSite}
              onEdit={handleEditSite}
              onDelete={handleDeleteSite}
              onToggleStatus={handleToggleSiteStatus}
              onBulkPrice={() => setShowBulkPriceModal(true)}
              onBulkMaintenance={() => setShowBulkMaintenanceModal(true)}
              onShowNeedsAttention={() => setShowNeedsAttentionModal(true)}
            />
          )}
          {activeTab === 'map' && (
            <MapEditorView 
              sites={sites}
              mapData={mapData}
              setMapData={setMapData}
            />
          )}
        </div>
      </main>
      
      {/* Site Modal */}
      {showSiteModal && (
        <SiteModal 
          site={editingSite}
          onSave={handleSaveSite}
          onClose={() => setShowSiteModal(false)}
        />
      )}
      
      {/* Bulk Price Modal */}
      {showBulkPriceModal && (
        <BulkPriceModal
          sites={sites}
          selectedSites={selectedSites}
          onApply={handleBulkPriceUpdate}
          onClose={() => setShowBulkPriceModal(false)}
        />
      )}
      
      {/* Bulk Maintenance Modal */}
      {showBulkMaintenanceModal && (
        <BulkMaintenanceModal
          sites={sites}
          selectedSites={selectedSites}
          onApply={handleBulkMaintenanceUpdate}
          onClose={() => setShowBulkMaintenanceModal(false)}
        />
      )}
      
      {/* Needs Attention Modal */}
      {showNeedsAttentionModal && (
        <NeedsAttentionModal
          sites={sitesNeedingAttention}
          onEdit={handleEditSite}
          onToggleStatus={handleToggleSiteStatus}
          onClose={() => setShowNeedsAttentionModal(false)}
        />
      )}
    </div>
  );
}

// Navigation Item
function NavItem({ icon, label, active, onClick, badge }) {
  return (
    <button 
      style={{
        ...styles.navItem,
        ...(active ? styles.navItemActive : {})
      }}
      onClick={onClick}
    >
      {icon}
      <span>{label}</span>
      {badge && <span style={styles.navBadge}>{badge}</span>}
    </button>
  );
}

// Dashboard View
function DashboardView({ analytics, bookings, sites }) {
  const upcomingBookings = bookings
    .filter(b => new Date(b.checkIn) >= new Date() && b.status === 'confirmed')
    .slice(0, 5);
  
  const checkedInToday = bookings.filter(b => 
    b.checkIn === new Date().toISOString().split('T')[0] && b.status === 'checked-in'
  ).length;
  
  const sitesInMaintenance = sites.filter(s => s.status === 'maintenance').length;
  
  return (
    <div style={styles.dashboard} className="fade-in">
      {/* Stats Grid */}
      <div style={styles.statsGrid}>
        <StatCard 
          label="Revenue (This Month)"
          value={`$${analytics.currentMonth.revenue.toLocaleString()}`}
          change={analytics.comparison.revenue}
          icon={<Icons.DollarSign />}
          color="#10b981"
        />
        <StatCard 
          label="Bookings"
          value={analytics.currentMonth.bookings}
          change={analytics.comparison.bookings}
          icon={<Icons.Calendar />}
          color="#6366f1"
        />
        <StatCard 
          label="Occupancy Rate"
          value={`${analytics.currentMonth.occupancyRate}%`}
          change={analytics.comparison.occupancyRate}
          changeLabel="pts"
          icon={<Icons.Percent />}
          color="#f59e0b"
        />
        <StatCard 
          label="Avg. Stay"
          value={`${analytics.currentMonth.avgStay} nights`}
          change={analytics.comparison.avgStay}
          icon={<Icons.Clock />}
          color="#8b5cf6"
        />
      </div>
      
      {/* Charts & Activity */}
      <div style={styles.dashboardGrid}>
        {/* Revenue Chart */}
        <div style={styles.chartCard}>
          <h3 style={styles.cardTitle}>Revenue Overview</h3>
          <div style={styles.chart}>
            <div style={styles.chartBars}>
              {analytics.monthlyRevenue.map((month, i) => {
                const maxRevenue = Math.max(...analytics.monthlyRevenue.map(m => m.revenue));
                const height = maxRevenue > 0 ? (month.revenue / maxRevenue) * 100 : 0;
                return (
                  <div key={i} style={styles.chartBarContainer}>
                    <div 
                      style={{
                        ...styles.chartBar,
                        height: `${height}%`
                      }}
                    />
                    <span style={styles.chartLabel}>{month.month}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        
        {/* Quick Stats */}
        <div style={styles.quickStatsCard}>
          <h3 style={styles.cardTitle}>Today's Snapshot</h3>
          <div style={styles.quickStatsList}>
            <div style={styles.quickStat}>
              <div style={{...styles.quickStatIcon, background: '#dbeafe'}}>
                <Icons.Users />
              </div>
              <div style={styles.quickStatInfo}>
                <span style={styles.quickStatValue}>{checkedInToday}</span>
                <span style={styles.quickStatLabel}>Check-ins today</span>
              </div>
            </div>
            <div style={styles.quickStat}>
              <div style={{...styles.quickStatIcon, background: '#fef3c7'}}>
                <Icons.AlertCircle />
              </div>
              <div style={styles.quickStatInfo}>
                <span style={styles.quickStatValue}>{sitesInMaintenance}</span>
                <span style={styles.quickStatLabel}>Sites in maintenance</span>
              </div>
            </div>
            <div style={styles.quickStat}>
              <div style={{...styles.quickStatIcon, background: '#d1fae5'}}>
                <Icons.CheckCircle />
              </div>
              <div style={styles.quickStatInfo}>
                <span style={styles.quickStatValue}>{sites.filter(s => s.status === 'active').length}</span>
                <span style={styles.quickStatLabel}>Active sites</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Upcoming Bookings */}
      <div style={styles.upcomingCard}>
        <div style={styles.cardHeader}>
          <h3 style={styles.cardTitle}>Upcoming Arrivals</h3>
          <span style={styles.cardSubtitle}>Next 7 days</span>
        </div>
        <div style={styles.bookingsList}>
          {upcomingBookings.length > 0 ? (
            upcomingBookings.map(booking => (
              <div key={booking.id} style={styles.bookingRow}>
                <div style={styles.bookingInfo}>
                  <span style={styles.bookingGuest}>{booking.guestName}</span>
                  <span style={styles.bookingSite}>Site {booking.siteName} • {booking.siteType}</span>
                </div>
                <div style={styles.bookingDates}>
                  <span style={styles.bookingDate}>
                    {new Date(booking.checkIn).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                  <span style={styles.bookingNights}>{booking.nights} nights</span>
                </div>
                <div style={styles.bookingAmount}>${booking.total}</div>
              </div>
            ))
          ) : (
            <div style={styles.emptyState}>No upcoming arrivals</div>
          )}
        </div>
      </div>
    </div>
  );
}

// Stat Card Component
function StatCard({ label, value, change, changeLabel = '%', icon, color }) {
  const isPositive = change > 0;
  
  return (
    <div style={styles.statCard}>
      <div style={styles.statHeader}>
        <div style={{...styles.statIcon, background: `${color}15`, color}}>{icon}</div>
        {change !== undefined && (
          <div style={{
            ...styles.statChange,
            color: isPositive ? '#10b981' : change < 0 ? '#ef4444' : '#64748b'
          }}>
            {change !== 0 && (isPositive ? <Icons.TrendingUp /> : <Icons.TrendingDown />)}
            <span>{change > 0 ? '+' : ''}{change}{changeLabel}</span>
          </div>
        )}
      </div>
      <div style={styles.statValue}>{value}</div>
      <div style={styles.statLabel}>{label}</div>
    </div>
  );
}

// Occupancy Analytics View
function OccupancyView({ bookings, sites }) {
  const [period, setPeriod] = useState('week'); // week, month, year
  const [viewMode, setViewMode] = useState('daily'); // daily, weekly
  const [selectedSite, setSelectedSite] = useState(null);
  
  const activeSites = sites.filter(s => s.status === 'active');
  const today = new Date();
  
  // Generate date ranges based on period
  const getDateRange = () => {
    const ranges = [];
    if (period === 'week') {
      for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() + i);
        ranges.push(date);
      }
    } else if (period === 'month') {
      for (let i = 0; i < 30; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() + i);
        ranges.push(date);
      }
    } else {
      // Year - show weekly summaries
      for (let i = 0; i < 52; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() + (i * 7));
        ranges.push(date);
      }
    }
    return ranges;
  };
  
  const dateRange = getDateRange();
  
  // Calculate occupancy for a date
  const getOccupancyForDate = (date, siteFilter = null) => {
    const dateStr = date.toISOString().split('T')[0];
    const sitesToCheck = siteFilter ? [siteFilter] : activeSites;
    
    const bookedCount = sitesToCheck.filter(site => {
      return bookings.some(b => {
        const checkIn = new Date(b.checkIn);
        const checkOut = new Date(b.checkOut);
        const current = new Date(dateStr);
        return b.siteId === site.id && 
               current >= checkIn && 
               current < checkOut && 
               b.status !== 'cancelled';
      });
    }).length;
    
    return {
      rate: sitesToCheck.length > 0 ? Math.round((bookedCount / sitesToCheck.length) * 100) : 0,
      booked: bookedCount,
      total: sitesToCheck.length
    };
  };
  
  // Calculate weekly averages
  const getWeeklyData = () => {
    const weeks = [];
    for (let w = 0; w < (period === 'year' ? 52 : period === 'month' ? 4 : 1); w++) {
      let totalRate = 0;
      for (let d = 0; d < 7; d++) {
        const date = new Date(today);
        date.setDate(date.getDate() + (w * 7) + d);
        totalRate += getOccupancyForDate(date, selectedSite ? sites.find(s => s.id === selectedSite) : null).rate;
      }
      const weekStart = new Date(today);
      weekStart.setDate(weekStart.getDate() + (w * 7));
      weeks.push({
        weekStart,
        avgRate: Math.round(totalRate / 7)
      });
    }
    return weeks;
  };
  
  // Calculate site-level occupancy for period
  const getSiteOccupancy = () => {
    return sites.map(site => {
      let totalRate = 0;
      const daysToCheck = period === 'week' ? 7 : period === 'month' ? 30 : 365;
      for (let d = 0; d < daysToCheck; d++) {
        const date = new Date(today);
        date.setDate(date.getDate() + d);
        const occ = getOccupancyForDate(date, site);
        totalRate += occ.rate;
      }
      return {
        ...site,
        avgOccupancy: Math.round(totalRate / daysToCheck),
        trend: Math.round((Math.random() - 0.3) * 20) // Mock trend
      };
    }).sort((a, b) => b.avgOccupancy - a.avgOccupancy);
  };
  
  const weeklyData = getWeeklyData();
  const siteOccupancy = getSiteOccupancy();
  
  // Calculate summary stats
  const summaryStats = {
    week: { current: 0, previous: 0 },
    month: { current: 0, previous: 0 },
    year: { current: 0, previous: 0 }
  };
  
  [7, 30, 365].forEach((days, idx) => {
    let current = 0, previous = 0;
    for (let d = 0; d < days; d++) {
      const currentDate = new Date(today);
      currentDate.setDate(currentDate.getDate() + d);
      current += getOccupancyForDate(currentDate).rate;
      
      const prevDate = new Date(today);
      prevDate.setDate(prevDate.getDate() - days + d);
      previous += getOccupancyForDate(prevDate).rate;
    }
    const key = idx === 0 ? 'week' : idx === 1 ? 'month' : 'year';
    summaryStats[key] = {
      current: Math.round(current / days),
      previous: Math.round(previous / days)
    };
  });
  
  const getOccupancyColor = (rate) => {
    if (rate >= 90) return '#22c55e';
    if (rate >= 70) return '#3b82f6';
    if (rate >= 50) return '#f59e0b';
    if (rate >= 25) return '#f97316';
    return '#ef4444';
  };
  
  const typeColors = {
    rv: '#0d9488',
    tent: '#059669',
    cabin: '#b45309',
    glamping: '#7c3aed'
  };

  return (
    <div style={styles.occupancyView} className="fade-in">
      {/* Summary Cards */}
      <div style={styles.occupancySummary}>
        <div style={styles.occupancySummaryCard}>
          <div style={styles.summaryIcon}>📅</div>
          <div style={styles.summaryContent}>
            <span style={styles.summaryLabel}>Next 7 Days</span>
            <span style={styles.summaryValue}>{summaryStats.week.current}%</span>
            <span style={{
              ...styles.summaryChange,
              color: summaryStats.week.current >= summaryStats.week.previous ? '#10b981' : '#ef4444'
            }}>
              {summaryStats.week.current >= summaryStats.week.previous ? '↑' : '↓'} 
              {Math.abs(summaryStats.week.current - summaryStats.week.previous)}pts vs last week
            </span>
          </div>
        </div>
        <div style={styles.occupancySummaryCard}>
          <div style={styles.summaryIcon}>📆</div>
          <div style={styles.summaryContent}>
            <span style={styles.summaryLabel}>Next 30 Days</span>
            <span style={styles.summaryValue}>{summaryStats.month.current}%</span>
            <span style={{
              ...styles.summaryChange,
              color: summaryStats.month.current >= summaryStats.month.previous ? '#10b981' : '#ef4444'
            }}>
              {summaryStats.month.current >= summaryStats.month.previous ? '↑' : '↓'} 
              {Math.abs(summaryStats.month.current - summaryStats.month.previous)}pts vs last month
            </span>
          </div>
        </div>
        <div style={styles.occupancySummaryCard}>
          <div style={styles.summaryIcon}>🗓️</div>
          <div style={styles.summaryContent}>
            <span style={styles.summaryLabel}>Next 12 Months</span>
            <span style={styles.summaryValue}>{summaryStats.year.current}%</span>
            <span style={{
              ...styles.summaryChange,
              color: summaryStats.year.current >= summaryStats.year.previous ? '#10b981' : '#ef4444'
            }}>
              {summaryStats.year.current >= summaryStats.year.previous ? '↑' : '↓'} 
              {Math.abs(summaryStats.year.current - summaryStats.year.previous)}pts vs last year
            </span>
          </div>
        </div>
      </div>
      
      {/* Controls */}
      <div style={styles.occupancyControls}>
        <div style={styles.periodSelector}>
          {['week', 'month', 'year'].map(p => (
            <button
              key={p}
              style={{
                ...styles.periodBtn,
                ...(period === p ? styles.periodBtnActive : {})
              }}
              onClick={() => setPeriod(p)}
            >
              {p === 'week' ? 'Next 7 Days' : p === 'month' ? 'Next 30 Days' : 'Next 12 Months'}
            </button>
          ))}
        </div>
        <div style={styles.viewModeSelector}>
          <button
            style={{...styles.viewModeBtn, ...(viewMode === 'daily' ? styles.viewModeBtnActive : {})}}
            onClick={() => setViewMode('daily')}
          >
            Daily
          </button>
          <button
            style={{...styles.viewModeBtn, ...(viewMode === 'weekly' ? styles.viewModeBtnActive : {})}}
            onClick={() => setViewMode('weekly')}
          >
            Weekly
          </button>
        </div>
      </div>
      
      {/* Trend Chart */}
      <div style={styles.occupancyChartCard}>
        <div style={styles.chartHeader}>
          <h3 style={styles.cardTitle}>Occupancy Trend</h3>
          <select
            style={styles.siteSelector}
            value={selectedSite || ''}
            onChange={(e) => setSelectedSite(e.target.value ? parseInt(e.target.value) : null)}
          >
            <option value="">All Sites</option>
            {sites.map(site => (
              <option key={site.id} value={site.id}>Site {site.name}</option>
            ))}
          </select>
        </div>
        
        {viewMode === 'daily' ? (
          <div style={styles.dailyChart}>
            <div style={styles.chartYAxis}>
              <span>100%</span>
              <span>75%</span>
              <span>50%</span>
              <span>25%</span>
              <span>0%</span>
            </div>
            <div style={styles.chartArea}>
              <div style={styles.chartGridLines}>
                {[0, 25, 50, 75, 100].map(line => (
                  <div key={line} style={styles.chartGridLine} />
                ))}
              </div>
              <div style={styles.chartBarsContainer}>
                {dateRange.slice(0, period === 'week' ? 7 : period === 'month' ? 30 : 12).map((date, i) => {
                  const occ = getOccupancyForDate(date, selectedSite ? sites.find(s => s.id === selectedSite) : null);
                  return (
                    <div key={i} style={styles.chartBarWrapper}>
                      <div 
                        style={{
                          ...styles.occupancyChartBar,
                          height: `${occ.rate}%`,
                          background: getOccupancyColor(occ.rate)
                        }}
                        title={`${date.toLocaleDateString()}: ${occ.rate}%`}
                      />
                      <span style={styles.chartBarLabel}>
                        {period === 'year' 
                          ? date.toLocaleDateString('en-US', { month: 'short' })
                          : date.getDate()}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div style={styles.weeklyChart}>
            <div style={styles.chartYAxis}>
              <span>100%</span>
              <span>75%</span>
              <span>50%</span>
              <span>25%</span>
              <span>0%</span>
            </div>
            <div style={styles.chartArea}>
              <div style={styles.chartGridLines}>
                {[0, 25, 50, 75, 100].map(line => (
                  <div key={line} style={styles.chartGridLine} />
                ))}
              </div>
              <div style={styles.chartBarsContainer}>
                {weeklyData.map((week, i) => (
                  <div key={i} style={styles.chartBarWrapper}>
                    <div 
                      style={{
                        ...styles.occupancyChartBar,
                        height: `${week.avgRate}%`,
                        background: getOccupancyColor(week.avgRate)
                      }}
                      title={`Week of ${week.weekStart.toLocaleDateString()}: ${week.avgRate}%`}
                    />
                    <span style={styles.chartBarLabel}>
                      W{i + 1}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Site-Level Occupancy Table */}
      <div style={styles.siteOccupancyCard}>
        <h3 style={styles.cardTitle}>Site-Level Occupancy</h3>
        <div style={styles.siteOccupancyTable}>
          <div style={styles.siteOccTableHeader}>
            <span style={styles.siteOccCol}>Site</span>
            <span style={styles.siteOccCol}>Type</span>
            <span style={styles.siteOccCol}>Avg. Occupancy</span>
            <span style={styles.siteOccCol}>Trend</span>
            <span style={styles.siteOccCol}>Status</span>
          </div>
          {siteOccupancy.map(site => (
            <div key={site.id} style={styles.siteOccRow}>
              <span style={styles.siteOccCol}>
                <strong>Site {site.name}</strong>
              </span>
              <span style={{...styles.siteOccCol, color: typeColors[site.type]}}>
                {site.typeName}
              </span>
              <span style={styles.siteOccCol}>
                <div style={styles.miniOccupancyBar}>
                  <div 
                    style={{
                      ...styles.miniOccupancyFill,
                      width: `${site.avgOccupancy}%`,
                      background: getOccupancyColor(site.avgOccupancy)
                    }} 
                  />
                </div>
                <span style={styles.occPercent}>{site.avgOccupancy}%</span>
              </span>
              <span style={{
                ...styles.siteOccCol,
                color: site.trend >= 0 ? '#10b981' : '#ef4444'
              }}>
                {site.trend >= 0 ? '↑' : '↓'} {Math.abs(site.trend)}%
              </span>
              <span style={styles.siteOccCol}>
                <span style={{
                  ...styles.statusPill,
                  background: site.status === 'active' ? '#d1fae5' : '#fef3c7',
                  color: site.status === 'active' ? '#059669' : '#b45309'
                }}>
                  {site.status}
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Map Editor View
function MapEditorView({ sites, mapData, setMapData }) {
  const [mode, setMode] = useState('select'); // select, draw, pan
  const [mapSource, setMapSource] = useState(mapData.backgroundType || null); // null, 'upload', 'satellite'
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawStart, setDrawStart] = useState(null);
  const [currentRect, setCurrentRect] = useState(null);
  const [selectedDrawnSite, setSelectedDrawnSite] = useState(null);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [satelliteAddress, setSatelliteAddress] = useState('');
  const canvasRef = useRef(null);
  
  const typeColors = {
    rv: '#0d9488',
    tent: '#059669',
    cabin: '#b45309',
    glamping: '#7c3aed'
  };
  
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setMapData({
          ...mapData,
          backgroundImage: event.target.result,
          backgroundType: 'upload'
        });
        setMapSource('upload');
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleLoadSatellite = () => {
    // Mock satellite image - in production would use Google Maps Static API
    const mockSatelliteUrl = `https://maps.googleapis.com/maps/api/staticmap?center=${encodeURIComponent(satelliteAddress || 'Flagstaff, Arizona')}&zoom=18&size=800x600&maptype=satellite&key=DEMO`;
    // For demo, use a placeholder
    setMapData({
      ...mapData,
      backgroundImage: 'satellite',
      backgroundType: 'satellite',
      satelliteAddress: satelliteAddress
    });
    setMapSource('satellite');
  };
  
  const handleCanvasMouseDown = (e) => {
    if (mode !== 'draw' || !mapData.backgroundImage) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setIsDrawing(true);
    setDrawStart({ x, y });
    setCurrentRect({ x, y, width: 0, height: 0 });
  };
  
  const handleCanvasMouseMove = (e) => {
    if (!isDrawing || mode !== 'draw') return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setCurrentRect({
      x: Math.min(drawStart.x, x),
      y: Math.min(drawStart.y, y),
      width: Math.abs(x - drawStart.x),
      height: Math.abs(y - drawStart.y)
    });
  };
  
  const handleCanvasMouseUp = () => {
    if (!isDrawing || !currentRect || currentRect.width < 20 || currentRect.height < 20) {
      setIsDrawing(false);
      setCurrentRect(null);
      return;
    }
    
    const newSite = {
      id: Date.now(),
      rect: currentRect,
      linkedSiteId: null,
      label: `Site ${mapData.drawnSites.length + 1}`
    };
    
    setMapData({
      ...mapData,
      drawnSites: [...mapData.drawnSites, newSite]
    });
    
    setIsDrawing(false);
    setCurrentRect(null);
    setSelectedDrawnSite(newSite.id);
    setShowLinkModal(true);
  };
  
  const handleLinkSite = (drawnSiteId, inventorySiteId) => {
    const inventorySite = sites.find(s => s.id === inventorySiteId);
    setMapData({
      ...mapData,
      drawnSites: mapData.drawnSites.map(ds => 
        ds.id === drawnSiteId 
          ? { ...ds, linkedSiteId: inventorySiteId, label: `Site ${inventorySite?.name}` }
          : ds
      )
    });
    setShowLinkModal(false);
  };
  
  const handleDeleteDrawnSite = (id) => {
    setMapData({
      ...mapData,
      drawnSites: mapData.drawnSites.filter(ds => ds.id !== id)
    });
    setSelectedDrawnSite(null);
  };
  
  const handleClearAll = () => {
    if (confirm('Are you sure you want to clear all drawn sites?')) {
      setMapData({
        ...mapData,
        drawnSites: []
      });
    }
  };
  
  const getLinkedSite = (drawnSite) => {
    return sites.find(s => s.id === drawnSite.linkedSiteId);
  };

  return (
    <div style={styles.mapEditorView} className="fade-in">
      {/* Toolbar */}
      <div style={styles.mapToolbar}>
        <div style={styles.mapToolsLeft}>
          <button
            style={{...styles.mapToolBtn, ...(mode === 'select' ? styles.mapToolBtnActive : {})}}
            onClick={() => setMode('select')}
            title="Select"
          >
            <Icons.MousePointer />
          </button>
          <button
            style={{...styles.mapToolBtn, ...(mode === 'draw' ? styles.mapToolBtnActive : {})}}
            onClick={() => setMode('draw')}
            title="Draw Site"
            disabled={!mapData.backgroundImage}
          >
            <Icons.Square2 />
          </button>
          <button
            style={{...styles.mapToolBtn, ...(mode === 'pan' ? styles.mapToolBtnActive : {})}}
            onClick={() => setMode('pan')}
            title="Pan"
          >
            <Icons.Move />
          </button>
          <div style={styles.toolDivider} />
          <button style={styles.mapToolBtn} onClick={() => setMapData({...mapData, zoom: Math.min(2, mapData.zoom + 0.1)})} title="Zoom In">
            <Icons.ZoomIn />
          </button>
          <button style={styles.mapToolBtn} onClick={() => setMapData({...mapData, zoom: Math.max(0.5, mapData.zoom - 0.1)})} title="Zoom Out">
            <Icons.ZoomOut />
          </button>
          <button style={styles.mapToolBtn} onClick={() => setMapData({...mapData, zoom: 1, pan: {x: 0, y: 0}})} title="Reset View">
            <Icons.RotateCcw />
          </button>
        </div>
        <div style={styles.mapToolsRight}>
          <span style={styles.drawnCount}>{mapData.drawnSites.length} sites mapped</span>
          <button style={styles.clearBtn} onClick={handleClearAll} disabled={mapData.drawnSites.length === 0}>
            Clear All
          </button>
          <button style={styles.saveMapBtn}>
            <Icons.Save />
            Save Map
          </button>
        </div>
      </div>
      
      <div style={styles.mapContent}>
        {/* Map Canvas */}
        <div style={styles.mapCanvasContainer}>
          {!mapData.backgroundImage ? (
            <div style={styles.mapPlaceholder}>
              <div style={styles.mapSourceOptions}>
                <h3 style={styles.mapSourceTitle}>Choose Map Source</h3>
                <p style={styles.mapSourceDesc}>Upload your own site map or use satellite imagery</p>
                
                <div style={styles.sourceCards}>
                  <label style={styles.sourceCard}>
                    <input 
                      type="file" 
                      accept="image/*" 
                      style={{display: 'none'}}
                      onChange={handleFileUpload}
                    />
                    <div style={styles.sourceCardIcon}>
                      <Icons.Upload />
                    </div>
                    <span style={styles.sourceCardTitle}>Upload Image</span>
                    <span style={styles.sourceCardDesc}>PNG, JPG, or PDF of your site map</span>
                  </label>
                  
                  <div style={styles.sourceCard} onClick={() => setMapSource('satellite-input')}>
                    <div style={styles.sourceCardIcon}>
                      <Icons.Globe />
                    </div>
                    <span style={styles.sourceCardTitle}>Satellite View</span>
                    <span style={styles.sourceCardDesc}>Load from Google Earth imagery</span>
                  </div>
                </div>
                
                {mapSource === 'satellite-input' && (
                  <div style={styles.satelliteInput}>
                    <input
                      type="text"
                      placeholder="Enter address or coordinates..."
                      value={satelliteAddress}
                      onChange={(e) => setSatelliteAddress(e.target.value)}
                      style={styles.addressInput}
                    />
                    <button style={styles.loadSatelliteBtn} onClick={handleLoadSatellite}>
                      Load Satellite View
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div 
              style={{
                ...styles.mapCanvas,
                transform: `scale(${mapData.zoom})`,
                cursor: mode === 'draw' ? 'crosshair' : mode === 'pan' ? 'grab' : 'default'
              }}
              onMouseDown={handleCanvasMouseDown}
              onMouseMove={handleCanvasMouseMove}
              onMouseUp={handleCanvasMouseUp}
              onMouseLeave={() => { setIsDrawing(false); setCurrentRect(null); }}
              ref={canvasRef}
            >
              {/* Background Image or Satellite Placeholder */}
              {mapData.backgroundType === 'satellite' ? (
                <div style={styles.satellitePlaceholder}>
                  <div style={styles.satelliteGrid}>
                    {Array.from({length: 20}).map((_, i) => (
                      <div key={i} style={styles.satelliteCell} />
                    ))}
                  </div>
                  <span style={styles.satelliteLabel}>
                    Satellite View: {mapData.satelliteAddress || 'Ponderosa Pines RV Resort'}
                  </span>
                </div>
              ) : (
                <img 
                  src={mapData.backgroundImage} 
                  alt="Site Map" 
                  style={styles.mapImage}
                  draggable={false}
                />
              )}
              
              {/* Drawn Sites */}
              {mapData.drawnSites.map(drawnSite => {
                const linkedSite = getLinkedSite(drawnSite);
                const siteColor = linkedSite ? typeColors[linkedSite.type] : '#6366f1';
                return (
                  <div
                    key={drawnSite.id}
                    style={{
                      ...styles.drawnSite,
                      left: drawnSite.rect.x,
                      top: drawnSite.rect.y,
                      width: drawnSite.rect.width,
                      height: drawnSite.rect.height,
                      borderColor: siteColor,
                      background: `${siteColor}20`,
                      ...(selectedDrawnSite === drawnSite.id ? {
                        borderWidth: '3px',
                        boxShadow: `0 0 0 3px ${siteColor}40`
                      } : {})
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedDrawnSite(drawnSite.id);
                    }}
                  >
                    <span style={{...styles.drawnSiteLabel, background: siteColor}}>
                      {drawnSite.label}
                    </span>
                  </div>
                );
              })}
              
              {/* Current Drawing */}
              {currentRect && (
                <div
                  style={{
                    ...styles.drawingRect,
                    left: currentRect.x,
                    top: currentRect.y,
                    width: currentRect.width,
                    height: currentRect.height
                  }}
                />
              )}
            </div>
          )}
        </div>
        
        {/* Site List Sidebar */}
        <div style={styles.mapSidebar}>
          <h3 style={styles.sidebarTitle2}>Mapped Sites</h3>
          
          {mapData.drawnSites.length === 0 ? (
            <div style={styles.noSitesMapped}>
              <Icons.Layers />
              <p>No sites mapped yet</p>
              <span>Use the draw tool to map site boundaries</span>
            </div>
          ) : (
            <div style={styles.mappedSitesList}>
              {mapData.drawnSites.map(drawnSite => {
                const linkedSite = getLinkedSite(drawnSite);
                return (
                  <div 
                    key={drawnSite.id} 
                    style={{
                      ...styles.mappedSiteItem,
                      ...(selectedDrawnSite === drawnSite.id ? styles.mappedSiteItemActive : {})
                    }}
                    onClick={() => setSelectedDrawnSite(drawnSite.id)}
                  >
                    <div style={styles.mappedSiteInfo}>
                      <span style={styles.mappedSiteName}>{drawnSite.label}</span>
                      {linkedSite ? (
                        <span style={{...styles.mappedSiteType, color: typeColors[linkedSite.type]}}>
                          {linkedSite.typeName} • ${linkedSite.basePrice}/night
                        </span>
                      ) : (
                        <span style={styles.mappedSiteUnlinked}>Not linked to inventory</span>
                      )}
                    </div>
                    <div style={styles.mappedSiteActions}>
                      <button 
                        style={styles.linkBtn}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDrawnSite(drawnSite.id);
                          setShowLinkModal(true);
                        }}
                      >
                        {linkedSite ? 'Relink' : 'Link'}
                      </button>
                      <button 
                        style={styles.deleteSiteBtn}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteDrawnSite(drawnSite.id);
                        }}
                      >
                        <Icons.Trash />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          
          {/* Inventory Summary */}
          <div style={styles.inventorySummary}>
            <h4 style={styles.inventoryTitle}>Inventory Summary</h4>
            <div style={styles.inventoryStats}>
              <div style={styles.inventoryStat}>
                <span style={styles.inventoryStatValue}>{sites.length}</span>
                <span style={styles.inventoryStatLabel}>Total Sites</span>
              </div>
              <div style={styles.inventoryStat}>
                <span style={styles.inventoryStatValue}>
                  {mapData.drawnSites.filter(ds => ds.linkedSiteId).length}
                </span>
                <span style={styles.inventoryStatLabel}>Mapped</span>
              </div>
              <div style={styles.inventoryStat}>
                <span style={styles.inventoryStatValue}>
                  {sites.length - mapData.drawnSites.filter(ds => ds.linkedSiteId).length}
                </span>
                <span style={styles.inventoryStatLabel}>Unmapped</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Link Site Modal */}
      {showLinkModal && selectedDrawnSite && (
        <div style={styles.modalOverlay} onClick={() => setShowLinkModal(false)}>
          <div style={styles.linkModal} onClick={e => e.stopPropagation()} className="fade-in">
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>Link to Inventory</h3>
              <button style={styles.closeBtn} onClick={() => setShowLinkModal(false)}>
                <Icons.X />
              </button>
            </div>
            <div style={styles.linkModalContent}>
              <p style={styles.linkModalDesc}>Select the site from your inventory to link with this map location.</p>
              <div style={styles.inventorySiteList}>
                {sites.map(site => {
                  const isLinked = mapData.drawnSites.some(ds => ds.linkedSiteId === site.id && ds.id !== selectedDrawnSite);
                  return (
                    <button
                      key={site.id}
                      style={{
                        ...styles.inventorySiteBtn,
                        ...(isLinked ? styles.inventorySiteBtnDisabled : {})
                      }}
                      onClick={() => !isLinked && handleLinkSite(selectedDrawnSite, site.id)}
                      disabled={isLinked}
                    >
                      <div style={{...styles.siteTypeIndicator, background: typeColors[site.type]}} />
                      <div style={styles.inventorySiteInfo}>
                        <span style={styles.inventorySiteName}>Site {site.name}</span>
                        <span style={styles.inventorySiteDetails}>{site.typeName} • ${site.basePrice}/night</span>
                      </div>
                      {isLinked && <span style={styles.alreadyLinked}>Already mapped</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Bookings View with Occupancy Calendar
function BookingsView({ bookings, sites, calendarDate, setCalendarDate, selectedBooking, setSelectedBooking }) {
  const [viewMode, setViewMode] = useState('calendar');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Get days in current month
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();
    
    const days = [];
    for (let i = 0; i < startingDay; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };
  
  const days = getDaysInMonth(calendarDate);
  const activeSites = sites.filter(s => s.status === 'active');
  
  // Calculate occupancy for a specific date
  const getOccupancyForDate = (date) => {
    if (!date) return { rate: 0, booked: 0, total: activeSites.length };
    const dateStr = date.toISOString().split('T')[0];
    
    const bookedSites = bookings.filter(b => {
      const checkIn = new Date(b.checkIn);
      const checkOut = new Date(b.checkOut);
      const current = new Date(dateStr);
      return current >= checkIn && current < checkOut && b.status !== 'cancelled';
    }).length;
    
    const rate = activeSites.length > 0 ? Math.round((bookedSites / activeSites.length) * 100) : 0;
    return { rate, booked: bookedSites, total: activeSites.length };
  };
  
  // Get color based on occupancy rate
  const getOccupancyColor = (rate) => {
    if (rate >= 90) return { bg: '#dcfce7', text: '#166534', bar: '#22c55e' };
    if (rate >= 70) return { bg: '#dbeafe', text: '#1e40af', bar: '#3b82f6' };
    if (rate >= 50) return { bg: '#fef3c7', text: '#92400e', bar: '#f59e0b' };
    if (rate >= 25) return { bg: '#ffedd5', text: '#9a3412', bar: '#f97316' };
    return { bg: '#fee2e2', text: '#991b1b', bar: '#ef4444' };
  };
  
  const filteredBookings = bookings.filter(b => {
    if (statusFilter !== 'all' && b.status !== statusFilter) return false;
    if (searchQuery && !b.guestName.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !b.id.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });
  
  const navigateMonth = (direction) => {
    setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() + direction, 1));
  };
  
  return (
    <div style={styles.bookingsView} className="fade-in">
      {/* Toolbar */}
      <div style={styles.toolbar}>
        <div style={styles.viewToggle}>
          <button 
            style={{...styles.toggleBtn, ...(viewMode === 'calendar' ? styles.toggleBtnActive : {})}}
            onClick={() => setViewMode('calendar')}
          >
            <Icons.Calendar />
            Calendar
          </button>
          <button 
            style={{...styles.toggleBtn, ...(viewMode === 'list' ? styles.toggleBtnActive : {})}}
            onClick={() => setViewMode('list')}
          >
            <Icons.Sites />
            List
          </button>
        </div>
        
        <div style={styles.toolbarRight}>
          <div style={styles.searchBox}>
            <Icons.Search />
            <input 
              type="text"
              placeholder="Search bookings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={styles.searchInput}
            />
          </div>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={styles.filterSelect}
          >
            <option value="all">All Status</option>
            <option value="confirmed">Confirmed</option>
            <option value="checked-in">Checked In</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>
      
      {viewMode === 'calendar' ? (
        <div style={styles.calendarContainer}>
          {/* Calendar Header */}
          <div style={styles.calendarHeader}>
            <button style={styles.calendarNav} onClick={() => navigateMonth(-1)}>
              <Icons.ChevronLeft />
            </button>
            <h2 style={styles.calendarMonth}>
              {calendarDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h2>
            <button style={styles.calendarNav} onClick={() => navigateMonth(1)}>
              <Icons.ChevronRight />
            </button>
          </div>
          
          {/* Occupancy Legend */}
          <div style={styles.occupancyLegend}>
            <span style={styles.legendLabel}>Occupancy:</span>
            <div style={styles.legendItems}>
              <span style={{...styles.legendItem, background: '#fee2e2', color: '#991b1b'}}>0-24%</span>
              <span style={{...styles.legendItem, background: '#ffedd5', color: '#9a3412'}}>25-49%</span>
              <span style={{...styles.legendItem, background: '#fef3c7', color: '#92400e'}}>50-69%</span>
              <span style={{...styles.legendItem, background: '#dbeafe', color: '#1e40af'}}>70-89%</span>
              <span style={{...styles.legendItem, background: '#dcfce7', color: '#166534'}}>90-100%</span>
            </div>
          </div>
          
          {/* Calendar Grid */}
          <div style={styles.calendarGrid}>
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} style={styles.calendarDayHeader}>{day}</div>
            ))}
            {days.map((day, i) => {
              const occupancy = getOccupancyForDate(day);
              const colors = getOccupancyColor(occupancy.rate);
              const isToday = day && day.toDateString() === new Date().toDateString();
              const isPast = day && day < new Date(new Date().setHours(0,0,0,0));
              
              return (
                <div 
                  key={i} 
                  style={{
                    ...styles.calendarDay,
                    ...(day ? {} : styles.calendarDayEmpty),
                    ...(isToday ? styles.calendarDayToday : {}),
                    ...(isPast ? { opacity: 0.6 } : {})
                  }}
                >
                  {day && (
                    <>
                      <span style={styles.dayNumber}>{day.getDate()}</span>
                      <div style={styles.occupancyCell}>
                        <div 
                          style={{
                            ...styles.occupancyRate,
                            background: colors.bg,
                            color: colors.text
                          }}
                        >
                          {occupancy.rate}%
                        </div>
                        <div style={styles.occupancyBar}>
                          <div 
                            style={{
                              ...styles.occupancyBarFill,
                              width: `${occupancy.rate}%`,
                              background: colors.bar
                            }}
                          />
                        </div>
                        <span style={styles.occupancyCount}>{occupancy.booked}/{occupancy.total}</span>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div style={styles.bookingsTable}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Booking ID</th>
                <th style={styles.th}>Guest</th>
                <th style={styles.th}>Site</th>
                <th style={styles.th}>Check-in</th>
                <th style={styles.th}>Check-out</th>
                <th style={styles.th}>Total</th>
                <th style={styles.th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map(booking => (
                <tr key={booking.id} style={styles.tr} onClick={() => setSelectedBooking(booking)}>
                  <td style={styles.td}><span style={styles.bookingId}>{booking.id}</span></td>
                  <td style={styles.td}>
                    <div>
                      <div style={styles.guestName}>{booking.guestName}</div>
                      <div style={styles.guestEmail}>{booking.guestEmail}</div>
                    </div>
                  </td>
                  <td style={styles.td}>
                    <span style={styles.siteBadge}>{booking.siteName}</span>
                    <span style={styles.siteType}>{booking.siteType}</span>
                  </td>
                  <td style={styles.td}>{new Date(booking.checkIn).toLocaleDateString()}</td>
                  <td style={styles.td}>{new Date(booking.checkOut).toLocaleDateString()}</td>
                  <td style={styles.td}><strong>${booking.total}</strong></td>
                  <td style={styles.td}>
                    <span style={{
                      ...styles.statusBadge,
                      background: booking.status === 'confirmed' ? '#dbeafe' :
                                  booking.status === 'checked-in' ? '#d1fae5' :
                                  booking.status === 'completed' ? '#f3f4f6' : '#fee2e2',
                      color: booking.status === 'confirmed' ? '#1d4ed8' :
                             booking.status === 'checked-in' ? '#059669' :
                             booking.status === 'completed' ? '#6b7280' : '#dc2626'
                    }}>
                      {booking.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      {/* Booking Detail Sidebar */}
      {selectedBooking && (
        <BookingDetailSidebar 
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
        />
      )}
    </div>
  );
}

// Booking Detail Sidebar
function BookingDetailSidebar({ booking, onClose }) {
  return (
    <div style={styles.sidebarOverlay} onClick={onClose}>
      <div style={styles.detailSidebar} onClick={e => e.stopPropagation()} className="slide-in">
        <div style={styles.sidebarHeader2}>
          <h3 style={styles.sidebarTitle}>Booking Details</h3>
          <button style={styles.closeBtn} onClick={onClose}>
            <Icons.X />
          </button>
        </div>
        
        <div style={styles.sidebarContent}>
          <div style={styles.detailSection}>
            <span style={styles.detailId}>{booking.id}</span>
            <span style={{
              ...styles.statusBadge,
              background: booking.status === 'confirmed' ? '#dbeafe' :
                          booking.status === 'checked-in' ? '#d1fae5' :
                          booking.status === 'completed' ? '#f3f4f6' : '#fee2e2',
              color: booking.status === 'confirmed' ? '#1d4ed8' :
                     booking.status === 'checked-in' ? '#059669' :
                     booking.status === 'completed' ? '#6b7280' : '#dc2626'
            }}>
              {booking.status}
            </span>
          </div>
          
          <div style={styles.detailSection}>
            <h4 style={styles.sectionLabel}>Guest</h4>
            <p style={styles.sectionValue}>{booking.guestName}</p>
            <p style={styles.sectionSubvalue}>{booking.guestEmail}</p>
            <p style={styles.sectionSubvalue}>{booking.guests} guest{booking.guests > 1 ? 's' : ''}</p>
          </div>
          
          <div style={styles.detailSection}>
            <h4 style={styles.sectionLabel}>Site</h4>
            <p style={styles.sectionValue}>Site {booking.siteName}</p>
            <p style={styles.sectionSubvalue}>{booking.siteType}</p>
          </div>
          
          <div style={styles.detailRow}>
            <div style={styles.detailCol}>
              <h4 style={styles.sectionLabel}>Check-in</h4>
              <p style={styles.sectionValue}>{new Date(booking.checkIn).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
            </div>
            <div style={styles.detailCol}>
              <h4 style={styles.sectionLabel}>Check-out</h4>
              <p style={styles.sectionValue}>{new Date(booking.checkOut).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
            </div>
          </div>
          
          <div style={styles.detailSection}>
            <h4 style={styles.sectionLabel}>Payment</h4>
            <div style={styles.paymentRow}>
              <span>${booking.pricePerNight} × {booking.nights} nights</span>
              <span>${booking.total}</span>
            </div>
            <div style={styles.paymentTotal}>
              <span>Total</span>
              <span>${booking.total}</span>
            </div>
          </div>
          
          <div style={styles.detailActions}>
            {booking.status === 'confirmed' && (
              <button style={styles.primaryBtn}>Check In Guest</button>
            )}
            {booking.status === 'checked-in' && (
              <button style={styles.primaryBtn}>Check Out Guest</button>
            )}
            <button style={styles.secondaryBtn}>Contact Guest</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Sites View
function SitesView({ sites, sitesNeedingAttention, selectedSites, setSelectedSites, onAdd, onEdit, onDelete, onToggleStatus, onBulkPrice, onBulkMaintenance, onShowNeedsAttention }) {
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const typeIcons = {
    rv: <Icons.Caravan />,
    tent: <Icons.Tent />,
    cabin: <Icons.Home />,
    glamping: <Icons.Sparkles />
  };
  
  const typeColors = {
    rv: '#0d9488',
    tent: '#059669',
    cabin: '#b45309',
    glamping: '#7c3aed'
  };
  
  const filteredSites = sites.filter(site => {
    if (filter !== 'all' && filter !== 'attention' && site.type !== filter) return false;
    if (filter === 'attention' && !sitesNeedingAttention.find(s => s.id === site.id)) return false;
    if (searchQuery && !site.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });
  
  const siteStats = {
    total: sites.length,
    active: sites.filter(s => s.status === 'active').length,
    maintenance: sites.filter(s => s.status === 'maintenance').length,
    needsAttention: sitesNeedingAttention.length,
    byType: {
      rv: sites.filter(s => s.type === 'rv').length,
      tent: sites.filter(s => s.type === 'tent').length,
      cabin: sites.filter(s => s.type === 'cabin').length,
      glamping: sites.filter(s => s.type === 'glamping').length
    }
  };
  
  const toggleSiteSelection = (siteId) => {
    setSelectedSites(prev => 
      prev.includes(siteId) 
        ? prev.filter(id => id !== siteId)
        : [...prev, siteId]
    );
  };
  
  const toggleAllSelection = () => {
    if (selectedSites.length === filteredSites.length) {
      setSelectedSites([]);
    } else {
      setSelectedSites(filteredSites.map(s => s.id));
    }
  };

  return (
    <div style={styles.sitesView} className="fade-in">
      {/* Stats Bar */}
      <div style={styles.siteStatsBar}>
        <div style={styles.siteStat}>
          <span style={styles.siteStatValue}>{siteStats.total}</span>
          <span style={styles.siteStatLabel}>Total Sites</span>
        </div>
        <div style={styles.siteStat}>
          <span style={{...styles.siteStatValue, color: '#10b981'}}>{siteStats.active}</span>
          <span style={styles.siteStatLabel}>Active</span>
        </div>
        <div style={styles.siteStat}>
          <span style={{...styles.siteStatValue, color: '#f59e0b'}}>{siteStats.maintenance}</span>
          <span style={styles.siteStatLabel}>Maintenance</span>
        </div>
        <button 
          style={{
            ...styles.siteStatButton,
            ...(siteStats.needsAttention > 0 ? styles.siteStatButtonAlert : {})
          }}
          onClick={onShowNeedsAttention}
        >
          <Icons.AlertTriangle />
          <span style={{...styles.siteStatValue, color: '#ef4444'}}>{siteStats.needsAttention}</span>
          <span style={styles.siteStatLabel}>Need Attention</span>
        </button>
        <div style={styles.siteStatDivider} />
        {Object.entries(siteStats.byType).map(([type, count]) => (
          <div key={type} style={styles.siteStat}>
            <span style={{...styles.siteStatValue, color: typeColors[type]}}>{count}</span>
            <span style={styles.siteStatLabel}>{type.charAt(0).toUpperCase() + type.slice(1)}</span>
          </div>
        ))}
      </div>
      
      {/* Toolbar */}
      <div style={styles.toolbar}>
        <div style={styles.filterTabs}>
          {[
            { key: 'all', label: 'All' },
            { key: 'attention', label: 'Needs Attention', icon: <Icons.AlertTriangle /> },
            { key: 'rv', label: 'RV', icon: <Icons.Caravan /> },
            { key: 'tent', label: 'Tent', icon: <Icons.Tent /> },
            { key: 'cabin', label: 'Cabin', icon: <Icons.Home /> },
            { key: 'glamping', label: 'Glamping', icon: <Icons.Sparkles /> }
          ].map(tab => (
            <button
              key={tab.key}
              style={{
                ...styles.filterTab,
                ...(filter === tab.key ? styles.filterTabActive : {}),
                ...(tab.key === 'attention' && siteStats.needsAttention > 0 ? styles.filterTabAlert : {})
              }}
              onClick={() => setFilter(tab.key)}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
        
        <div style={styles.toolbarRight}>
          <div style={styles.searchBox}>
            <Icons.Search />
            <input 
              type="text"
              placeholder="Search sites..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={styles.searchInput}
            />
          </div>
          <button style={styles.addBtn} onClick={onAdd}>
            <Icons.Plus />
            Add Site
          </button>
        </div>
      </div>
      
      {/* Bulk Actions Bar */}
      {selectedSites.length > 0 && (
        <div style={styles.bulkActionsBar}>
          <div style={styles.bulkActionsLeft}>
            <button style={styles.selectAllBtn} onClick={toggleAllSelection}>
              {selectedSites.length === filteredSites.length ? <Icons.CheckSquare /> : <Icons.Square />}
            </button>
            <span style={styles.selectedCount}>{selectedSites.length} selected</span>
          </div>
          <div style={styles.bulkActionsRight}>
            <button style={styles.bulkActionBtn} onClick={onBulkPrice}>
              <Icons.DollarSign />
              Edit Prices
            </button>
            <button style={styles.bulkActionBtn} onClick={onBulkMaintenance}>
              <Icons.Wrench />
              Set Maintenance
            </button>
          </div>
        </div>
      )}
      
      {/* Sites Grid */}
      <div style={styles.sitesGrid}>
        {filteredSites.map(site => {
          const attentionSite = sitesNeedingAttention.find(s => s.id === site.id);
          const needsAttention = !!attentionSite;
          const isSelected = selectedSites.includes(site.id);
          const recommendedPrice = calculateRecommendedPrice(site.basePrice);
          
          return (
            <div 
              key={site.id} 
              style={{
                ...styles.siteCard,
                ...(isSelected ? styles.siteCardSelected : {}),
                ...(needsAttention ? styles.siteCardAttention : {})
              }}
            >
              <div style={styles.siteCardTop}>
                <button 
                  style={styles.siteCheckbox}
                  onClick={() => toggleSiteSelection(site.id)}
                >
                  {isSelected ? <Icons.CheckSquare /> : <Icons.Square />}
                </button>
                {needsAttention && (
                  <div style={styles.attentionIndicator} title={attentionSite.attentionReasons.map(r => r.message).join(', ')}>
                    <Icons.AlertTriangle />
                  </div>
                )}
              </div>
              
              <div style={styles.siteCardHeader}>
                <div style={{
                  ...styles.siteTypeIcon,
                  background: `${typeColors[site.type]}15`,
                  color: typeColors[site.type]
                }}>
                  {typeIcons[site.type]}
                </div>
                <div style={styles.siteCardInfo}>
                  <h3 style={styles.siteCardName}>Site {site.name}</h3>
                  <span style={styles.siteCardType}>{site.typeName}</span>
                </div>
                <div style={{
                  ...styles.siteStatus,
                  background: site.status === 'active' ? '#d1fae5' : '#fef3c7',
                  color: site.status === 'active' ? '#059669' : '#b45309'
                }}>
                  {site.status}
                </div>
              </div>
              
              {/* Amenities */}
              <div style={styles.siteAmenities}>
                {site.amenities.waterHookup && (
                  <span style={styles.amenityTag} title="Water Hookup">
                    <Icons.Droplet /> Water
                  </span>
                )}
                {site.amenities.sewerHookup && (
                  <span style={styles.amenityTag} title="Sewer Hookup">
                    Sewer
                  </span>
                )}
                {site.amenities.power50Amp && (
                  <span style={styles.amenityTag} title="50 AMP Power">
                    <Icons.Zap /> 50A
                  </span>
                )}
                {site.amenities.power30Amp && (
                  <span style={styles.amenityTag} title="30 AMP Power">
                    <Icons.Zap /> 30A
                  </span>
                )}
                {site.amenities.power20Amp && (
                  <span style={styles.amenityTag} title="20 AMP Power">
                    <Icons.Zap /> 20A
                  </span>
                )}
              </div>
              
              <div style={styles.siteCardDetails}>
                <div style={styles.siteDetail}>
                  <span style={styles.detailLabel2}>Base Price</span>
                  <span style={styles.detailValue2}>${site.basePrice}/night</span>
                </div>
                <div style={styles.siteDetail}>
                  <span style={styles.detailLabel2}>Recommended</span>
                  <span style={{
                    ...styles.detailValue2,
                    color: Math.abs(site.currentPrice - recommendedPrice) > site.currentPrice * 0.15 ? '#ef4444' : '#10b981'
                  }}>${recommendedPrice}/night</span>
                </div>
                {site.maxLength && (
                  <div style={styles.siteDetail}>
                    <span style={styles.detailLabel2}>Max Length</span>
                    <span style={styles.detailValue2}>{site.maxLength} ft</span>
                  </div>
                )}
                {site.capacity && (
                  <div style={styles.siteDetail}>
                    <span style={styles.detailLabel2}>Capacity</span>
                    <span style={styles.detailValue2}>{site.capacity} guests</span>
                  </div>
                )}
              </div>
              
              {/* Maintenance Info */}
              <div style={styles.maintenanceInfo}>
                <span style={styles.maintenanceLabel}>
                  Last maintenance: {new Date(site.lastMaintenance).toLocaleDateString()}
                </span>
                <span style={styles.maintenanceLabel}>
                  {site.bookingsSinceLastMaintenance} bookings since
                </span>
              </div>
              
              <div style={styles.siteCardActions}>
                <button 
                  style={styles.siteActionBtn}
                  onClick={() => onToggleStatus(site.id)}
                >
                  {site.status === 'active' ? 'Set Maintenance' : 'Set Active'}
                </button>
                <button style={styles.siteIconBtn} onClick={() => onEdit(site)}>
                  <Icons.Edit />
                </button>
                <button style={{...styles.siteIconBtn, color: '#ef4444'}} onClick={() => onDelete(site.id)}>
                  <Icons.Trash />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Site Modal with Calendar Pricing and Recommended Price
function SiteModal({ site, onSave, onClose }) {
  const [formData, setFormData] = useState(site || {
    name: '',
    type: 'rv',
    typeName: 'RV Site',
    basePrice: 50,
    currentPrice: 50,
    calendarPricing: {},
    amenities: {
      waterHookup: true,
      sewerHookup: true,
      power50Amp: false,
      power30Amp: true,
      power20Amp: false
    },
    maxLength: 40,
    capacity: null,
    extraAmenities: []
  });
  
  const [showCalendarPricing, setShowCalendarPricing] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  
  const typeNames = { rv: 'RV Site', tent: 'Tent Site', cabin: 'Cabin', glamping: 'Glamping' };
  
  const recommendedPrice = calculateRecommendedPrice(formData.basePrice);
  
  const handleTypeChange = (type) => {
    setFormData({
      ...formData,
      type,
      typeName: typeNames[type],
      maxLength: type === 'rv' ? 40 : null,
      capacity: type !== 'rv' ? 4 : null,
      amenities: {
        waterHookup: type === 'rv' || type === 'glamping',
        sewerHookup: type === 'rv',
        power50Amp: false,
        power30Amp: type !== 'tent',
        power20Amp: type === 'tent'
      }
    });
  };
  
  const handleAmenityChange = (amenity) => {
    setFormData({
      ...formData,
      amenities: {
        ...formData.amenities,
        [amenity]: !formData.amenities[amenity]
      }
    });
  };
  
  const handleCalendarPriceChange = (dateStr, price) => {
    setFormData({
      ...formData,
      calendarPricing: {
        ...formData.calendarPricing,
        [dateStr]: price === '' ? undefined : parseInt(price)
      }
    });
  };
  
  const applyRecommendedPrice = () => {
    setFormData({ ...formData, currentPrice: recommendedPrice });
  };
  
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();
    
    const days = [];
    for (let i = 0; i < startingDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i));
    return days;
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };
  
  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={{...styles.modal, maxWidth: showCalendarPricing ? '800px' : '500px'}} onClick={e => e.stopPropagation()} className="fade-in">
        <div style={styles.modalHeader}>
          <h2 style={styles.modalTitle}>{site ? 'Edit Site' : 'Add New Site'}</h2>
          <button style={styles.closeBtn} onClick={onClose}>
            <Icons.X />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} style={styles.modalForm}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Site Name/Number</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              style={styles.input}
              placeholder="e.g., A1, B2"
              required
            />
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Site Type</label>
            <div style={styles.typeSelector}>
              {[
                { type: 'rv', icon: <Icons.Caravan />, label: 'RV' },
                { type: 'tent', icon: <Icons.Tent />, label: 'Tent' },
                { type: 'cabin', icon: <Icons.Home />, label: 'Cabin' },
                { type: 'glamping', icon: <Icons.Sparkles />, label: 'Glamping' }
              ].map(option => (
                <button
                  key={option.type}
                  type="button"
                  style={{
                    ...styles.typeOption,
                    ...(formData.type === option.type ? styles.typeOptionActive : {})
                  }}
                  onClick={() => handleTypeChange(option.type)}
                >
                  {option.icon}
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          
          {/* Amenities */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Hookups & Power</label>
            <div style={styles.amenitiesGrid}>
              {[
                { key: 'waterHookup', label: 'Water Hookup', icon: <Icons.Droplet /> },
                { key: 'sewerHookup', label: 'Sewer Hookup', icon: null },
                { key: 'power50Amp', label: '50 AMP Power', icon: <Icons.Zap /> },
                { key: 'power30Amp', label: '30 AMP Power', icon: <Icons.Zap /> },
                { key: 'power20Amp', label: '20 AMP Power', icon: <Icons.Zap /> }
              ].map(amenity => (
                <button
                  key={amenity.key}
                  type="button"
                  style={{
                    ...styles.amenityOption,
                    ...(formData.amenities[amenity.key] ? styles.amenityOptionActive : {})
                  }}
                  onClick={() => handleAmenityChange(amenity.key)}
                >
                  {formData.amenities[amenity.key] ? <Icons.CheckSquare /> : <Icons.Square />}
                  {amenity.icon}
                  {amenity.label}
                </button>
              ))}
            </div>
          </div>
          
          {/* Pricing Section */}
          <div style={styles.pricingSection}>
            <div style={styles.pricingHeader}>
              <label style={styles.label}>Pricing</label>
              <button 
                type="button"
                style={styles.calendarPricingToggle}
                onClick={() => setShowCalendarPricing(!showCalendarPricing)}
              >
                <Icons.Calendar />
                {showCalendarPricing ? 'Hide' : 'Show'} Calendar Pricing
              </button>
            </div>
            
            <div style={styles.formRow2}>
              <div style={styles.formGroup}>
                <label style={styles.labelSmall}>Base Price (per night)</label>
                <div style={styles.priceInput}>
                  <span style={styles.priceCurrency}>$</span>
                  <input
                    type="number"
                    value={formData.basePrice}
                    onChange={(e) => setFormData({...formData, basePrice: parseInt(e.target.value) || 0, currentPrice: parseInt(e.target.value) || 0})}
                    style={{...styles.input, paddingLeft: '28px'}}
                    min="1"
                    required
                  />
                </div>
              </div>
              
              <div style={styles.formGroup}>
                <label style={styles.labelSmall}>Recommended Price</label>
                <div style={styles.recommendedPriceBox}>
                  <span style={styles.recommendedPrice}>${recommendedPrice}/night</span>
                  <button 
                    type="button"
                    style={styles.applyRecommendedBtn}
                    onClick={applyRecommendedPrice}
                  >
                    Apply
                  </button>
                </div>
                <div style={styles.recommendedFactors}>
                  <span><Icons.Sun /> Seasonal</span>
                  <span><Icons.Calendar /> Day of week</span>
                  <span><Icons.Cloud /> Weather</span>
                </div>
              </div>
            </div>
            
            {/* Calendar Pricing */}
            {showCalendarPricing && (
              <div style={styles.calendarPricingSection}>
                <div style={styles.calendarPricingHeader}>
                  <button 
                    type="button"
                    style={styles.calendarNav}
                    onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))}
                  >
                    <Icons.ChevronLeft />
                  </button>
                  <span style={styles.calendarPricingMonth}>
                    {calendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </span>
                  <button 
                    type="button"
                    style={styles.calendarNav}
                    onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))}
                  >
                    <Icons.ChevronRight />
                  </button>
                </div>
                
                <div style={styles.calendarPricingGrid}>
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                    <div key={i} style={styles.calendarPricingDayHeader}>{d}</div>
                  ))}
                  {getDaysInMonth(calendarMonth).map((day, i) => {
                    if (!day) return <div key={i} style={styles.calendarPricingDayEmpty} />;
                    const dateStr = day.toISOString().split('T')[0];
                    const customPrice = formData.calendarPricing[dateStr];
                    const dayRecommended = calculateRecommendedPrice(formData.basePrice, day);
                    
                    return (
                      <div key={i} style={styles.calendarPricingDay}>
                        <span style={styles.calendarPricingDayNum}>{day.getDate()}</span>
                        <input
                          type="number"
                          placeholder={dayRecommended}
                          value={customPrice || ''}
                          onChange={(e) => handleCalendarPriceChange(dateStr, e.target.value)}
                          style={styles.calendarPricingInput}
                        />
                      </div>
                    );
                  })}
                </div>
                <p style={styles.calendarPricingNote}>
                  Leave blank to use recommended price for that day. Custom prices override recommendations.
                </p>
              </div>
            )}
          </div>
          
          {formData.type === 'rv' && (
            <div style={styles.formGroup}>
              <label style={styles.label}>Maximum RV Length (ft)</label>
              <input
                type="number"
                value={formData.maxLength || ''}
                onChange={(e) => setFormData({...formData, maxLength: parseInt(e.target.value) || null})}
                style={styles.input}
                min="20"
                max="60"
              />
            </div>
          )}
          
          {formData.type !== 'rv' && (
            <div style={styles.formGroup}>
              <label style={styles.label}>Capacity (guests)</label>
              <input
                type="number"
                value={formData.capacity || ''}
                onChange={(e) => setFormData({...formData, capacity: parseInt(e.target.value) || null})}
                style={styles.input}
                min="1"
                max="12"
              />
            </div>
          )}
          
          <div style={styles.modalActions}>
            <button type="button" style={styles.cancelBtn} onClick={onClose}>Cancel</button>
            <button type="submit" style={styles.saveBtn}>
              {site ? 'Save Changes' : 'Add Site'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Bulk Price Modal
function BulkPriceModal({ sites, selectedSites, onApply, onClose }) {
  const [priceChange, setPriceChange] = useState(0);
  const [isPercentage, setIsPercentage] = useState(true);
  
  const selectedSiteObjects = sites.filter(s => selectedSites.includes(s.id));
  
  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()} className="fade-in">
        <div style={styles.modalHeader}>
          <h2 style={styles.modalTitle}>Bulk Edit Prices</h2>
          <button style={styles.closeBtn} onClick={onClose}>
            <Icons.X />
          </button>
        </div>
        
        <div style={styles.modalForm}>
          <p style={styles.bulkModalInfo}>
            Adjusting prices for <strong>{selectedSites.length} sites</strong>
          </p>
          
          <div style={styles.selectedSitesList}>
            {selectedSiteObjects.slice(0, 5).map(s => (
              <span key={s.id} style={styles.selectedSiteTag}>Site {s.name} (${s.basePrice})</span>
            ))}
            {selectedSites.length > 5 && (
              <span style={styles.selectedSiteTag}>+{selectedSites.length - 5} more</span>
            )}
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Price Adjustment</label>
            <div style={styles.priceAdjustmentRow}>
              <select 
                value={isPercentage ? 'percent' : 'fixed'}
                onChange={(e) => setIsPercentage(e.target.value === 'percent')}
                style={styles.select}
              >
                <option value="percent">Percentage (%)</option>
                <option value="fixed">Fixed Amount ($)</option>
              </select>
              <div style={styles.priceInput}>
                <span style={styles.priceCurrency}>{isPercentage ? '%' : '$'}</span>
                <input
                  type="number"
                  value={priceChange}
                  onChange={(e) => setPriceChange(parseInt(e.target.value) || 0)}
                  style={{...styles.input, paddingLeft: '28px'}}
                  placeholder={isPercentage ? 'e.g., 10 or -5' : 'e.g., 5 or -10'}
                />
              </div>
            </div>
            <p style={styles.helperText}>
              Use positive numbers to increase, negative to decrease. 
              {priceChange !== 0 && (
                <span style={{ color: priceChange > 0 ? '#10b981' : '#ef4444' }}>
                  {' '}Prices will {priceChange > 0 ? 'increase' : 'decrease'} by {Math.abs(priceChange)}{isPercentage ? '%' : '$'}.
                </span>
              )}
            </p>
          </div>
          
          <div style={styles.modalActions}>
            <button type="button" style={styles.cancelBtn} onClick={onClose}>Cancel</button>
            <button 
              style={styles.saveBtn}
              onClick={() => onApply(selectedSites, priceChange, isPercentage)}
            >
              Apply Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Bulk Maintenance Modal
function BulkMaintenanceModal({ sites, selectedSites, onApply, onClose }) {
  const [setToMaintenance, setSetToMaintenance] = useState(true);
  
  const selectedSiteObjects = sites.filter(s => selectedSites.includes(s.id));
  
  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()} className="fade-in">
        <div style={styles.modalHeader}>
          <h2 style={styles.modalTitle}>Bulk Set Maintenance Status</h2>
          <button style={styles.closeBtn} onClick={onClose}>
            <Icons.X />
          </button>
        </div>
        
        <div style={styles.modalForm}>
          <p style={styles.bulkModalInfo}>
            Updating status for <strong>{selectedSites.length} sites</strong>
          </p>
          
          <div style={styles.selectedSitesList}>
            {selectedSiteObjects.slice(0, 5).map(s => (
              <span key={s.id} style={{
                ...styles.selectedSiteTag,
                background: s.status === 'active' ? '#d1fae5' : '#fef3c7'
              }}>
                Site {s.name} ({s.status})
              </span>
            ))}
            {selectedSites.length > 5 && (
              <span style={styles.selectedSiteTag}>+{selectedSites.length - 5} more</span>
            )}
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Set Status To</label>
            <div style={styles.statusToggle}>
              <button
                type="button"
                style={{
                  ...styles.statusToggleBtn,
                  ...(setToMaintenance ? styles.statusToggleBtnActive : {})
                }}
                onClick={() => setSetToMaintenance(true)}
              >
                <Icons.Wrench />
                Maintenance
              </button>
              <button
                type="button"
                style={{
                  ...styles.statusToggleBtn,
                  ...(!setToMaintenance ? styles.statusToggleBtnActiveGreen : {})
                }}
                onClick={() => setSetToMaintenance(false)}
              >
                <Icons.CheckCircle />
                Active
              </button>
            </div>
            <p style={styles.helperText}>
              {setToMaintenance 
                ? 'Sites will be taken offline for maintenance. Existing bookings will not be affected.'
                : 'Sites will be returned to active status. Maintenance tracking will be reset.'}
            </p>
          </div>
          
          <div style={styles.modalActions}>
            <button type="button" style={styles.cancelBtn} onClick={onClose}>Cancel</button>
            <button 
              style={{
                ...styles.saveBtn,
                background: setToMaintenance ? '#f59e0b' : '#10b981'
              }}
              onClick={() => onApply(selectedSites, setToMaintenance)}
            >
              {setToMaintenance ? 'Set to Maintenance' : 'Set to Active'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Needs Attention Modal
function NeedsAttentionModal({ sites, onEdit, onToggleStatus, onClose }) {
  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={{...styles.modal, maxWidth: '600px'}} onClick={e => e.stopPropagation()} className="fade-in">
        <div style={styles.modalHeader}>
          <h2 style={styles.modalTitle}>
            <Icons.AlertTriangle style={{ color: '#ef4444', marginRight: '8px' }} />
            Sites Needing Attention
          </h2>
          <button style={styles.closeBtn} onClick={onClose}>
            <Icons.X />
          </button>
        </div>
        
        <div style={styles.attentionModalContent}>
          {sites.length === 0 ? (
            <div style={styles.emptyState}>
              <Icons.CheckCircle style={{ color: '#10b981', width: 48, height: 48 }} />
              <p>All sites are in good standing!</p>
            </div>
          ) : (
            <div style={styles.attentionList}>
              {sites.map(site => (
                <div key={site.id} style={styles.attentionItem}>
                  <div style={styles.attentionItemHeader}>
                    <span style={styles.attentionSiteName}>Site {site.name}</span>
                    <span style={styles.attentionSiteType}>{site.typeName}</span>
                  </div>
                  <div style={styles.attentionReasons}>
                    {site.attentionReasons.map((reason, i) => (
                      <div key={i} style={styles.attentionReason}>
                        {reason.type === 'maintenance_due' && <Icons.Wrench />}
                        {reason.type === 'heavy_use' && <Icons.AlertCircle />}
                        {reason.type === 'price_deviation' && <Icons.DollarSign />}
                        <span>{reason.message}</span>
                      </div>
                    ))}
                  </div>
                  <div style={styles.attentionActions}>
                    {site.attentionReasons.some(r => r.type === 'maintenance_due' || r.type === 'heavy_use') && (
                      <button 
                        style={styles.attentionActionBtn}
                        onClick={() => onToggleStatus(site.id)}
                      >
                        <Icons.Wrench />
                        Set Maintenance
                      </button>
                    )}
                    {site.attentionReasons.some(r => r.type === 'price_deviation') && (
                      <button 
                        style={styles.attentionActionBtn}
                        onClick={() => { onClose(); onEdit(site); }}
                      >
                        <Icons.Edit />
                        Adjust Price
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Styles
const styles = {
  app: {
    display: 'flex',
    minHeight: '100vh',
    background: '#f8fafc'
  },
  
  // Sidebar
  sidebar: {
    width: '260px',
    background: '#1e293b',
    display: 'flex',
    flexDirection: 'column',
    position: 'fixed',
    top: 0,
    left: 0,
    bottom: 0,
    zIndex: 100
  },
  sidebarHeader: {
    padding: '24px',
    borderBottom: '1px solid rgba(255,255,255,0.1)'
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '8px'
  },
  logoIcon: {
    fontSize: '24px'
  },
  logoText: {
    fontFamily: "'Fraunces', serif",
    fontSize: '22px',
    fontWeight: 600,
    color: '#fff'
  },
  operatorBadge: {
    display: 'inline-block',
    padding: '4px 10px',
    background: 'rgba(16, 185, 129, 0.2)',
    color: '#10b981',
    borderRadius: '100px',
    fontSize: '12px',
    fontWeight: 600
  },
  nav: {
    flex: 1,
    padding: '16px 12px'
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    width: '100%',
    padding: '12px 16px',
    background: 'transparent',
    border: 'none',
    borderRadius: '10px',
    color: '#94a3b8',
    fontSize: '15px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    marginBottom: '4px',
    position: 'relative'
  },
  navItemActive: {
    background: 'rgba(255,255,255,0.1)',
    color: '#fff'
  },
  navBadge: {
    position: 'absolute',
    right: '12px',
    background: '#ef4444',
    color: '#fff',
    fontSize: '11px',
    fontWeight: 600,
    padding: '2px 6px',
    borderRadius: '10px',
    minWidth: '20px',
    textAlign: 'center'
  },
  sidebarFooter: {
    padding: '16px',
    borderTop: '1px solid rgba(255,255,255,0.1)',
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  userInfo: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  userAvatar: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 600,
    fontSize: '14px'
  },
  userDetails: {
    display: 'flex',
    flexDirection: 'column'
  },
  userName: {
    color: '#fff',
    fontSize: '14px',
    fontWeight: 500
  },
  userRole: {
    color: '#64748b',
    fontSize: '12px'
  },
  logoutBtn: {
    width: '36px',
    height: '36px',
    borderRadius: '8px',
    background: 'rgba(255,255,255,0.05)',
    border: 'none',
    color: '#64748b',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer'
  },
  
  // Main
  main: {
    flex: 1,
    marginLeft: '260px',
    display: 'flex',
    flexDirection: 'column'
  },
  header: {
    padding: '20px 32px',
    background: '#fff',
    borderBottom: '1px solid #e2e8f0',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  headerLeft: {},
  pageTitle: {
    fontFamily: "'Fraunces', serif",
    fontSize: '24px',
    fontWeight: 600,
    color: '#1e293b',
    marginBottom: '2px'
  },
  campgroundName: {
    fontSize: '14px',
    color: '#64748b'
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  attentionBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 16px',
    background: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '10px',
    color: '#dc2626',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer'
  },
  notificationBtn: {
    position: 'relative',
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    background: '#f1f5f9',
    border: 'none',
    color: '#64748b',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer'
  },
  notificationDot: {
    position: 'absolute',
    top: '10px',
    right: '10px',
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: '#ef4444',
    border: '2px solid #fff'
  },
  content: {
    flex: 1,
    padding: '24px 32px',
    overflow: 'auto'
  },
  
  // Dashboard
  dashboard: {},
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '20px',
    marginBottom: '24px'
  },
  statCard: {
    background: '#fff',
    borderRadius: '16px',
    padding: '20px',
    border: '1px solid #e2e8f0'
  },
  statHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '16px'
  },
  statIcon: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  statChange: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '13px',
    fontWeight: 500
  },
  statValue: {
    fontSize: '28px',
    fontWeight: 600,
    color: '#1e293b',
    marginBottom: '4px'
  },
  statLabel: {
    fontSize: '14px',
    color: '#64748b'
  },
  dashboardGrid: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '20px',
    marginBottom: '24px'
  },
  chartCard: {
    background: '#fff',
    borderRadius: '16px',
    padding: '24px',
    border: '1px solid #e2e8f0'
  },
  cardTitle: {
    fontSize: '16px',
    fontWeight: 600,
    color: '#1e293b',
    marginBottom: '20px'
  },
  chart: {
    height: '200px'
  },
  chartBars: {
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: '100%',
    gap: '12px',
    paddingBottom: '24px'
  },
  chartBarContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end'
  },
  chartBar: {
    width: '100%',
    background: 'linear-gradient(180deg, #6366f1 0%, #4f46e5 100%)',
    borderRadius: '6px 6px 0 0',
    minHeight: '4px',
    transition: 'height 0.3s ease'
  },
  chartLabel: {
    fontSize: '12px',
    color: '#64748b',
    marginTop: '8px'
  },
  quickStatsCard: {
    background: '#fff',
    borderRadius: '16px',
    padding: '24px',
    border: '1px solid #e2e8f0'
  },
  quickStatsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  quickStat: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  },
  quickStatIcon: {
    width: '44px',
    height: '44px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#1e293b'
  },
  quickStatInfo: {
    display: 'flex',
    flexDirection: 'column'
  },
  quickStatValue: {
    fontSize: '20px',
    fontWeight: 600,
    color: '#1e293b'
  },
  quickStatLabel: {
    fontSize: '13px',
    color: '#64748b'
  },
  upcomingCard: {
    background: '#fff',
    borderRadius: '16px',
    padding: '24px',
    border: '1px solid #e2e8f0'
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px'
  },
  cardSubtitle: {
    fontSize: '13px',
    color: '#64748b'
  },
  bookingsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  bookingRow: {
    display: 'flex',
    alignItems: 'center',
    padding: '12px 16px',
    background: '#f8fafc',
    borderRadius: '10px',
    gap: '16px'
  },
  bookingInfo: {
    flex: 1
  },
  bookingGuest: {
    display: 'block',
    fontWeight: 500,
    color: '#1e293b',
    marginBottom: '2px'
  },
  bookingSite: {
    fontSize: '13px',
    color: '#64748b'
  },
  bookingDates: {
    textAlign: 'right'
  },
  bookingDate: {
    display: 'block',
    fontWeight: 500,
    color: '#1e293b'
  },
  bookingNights: {
    fontSize: '13px',
    color: '#64748b'
  },
  bookingAmount: {
    fontWeight: 600,
    color: '#1e293b',
    minWidth: '70px',
    textAlign: 'right'
  },
  emptyState: {
    padding: '40px',
    textAlign: 'center',
    color: '#94a3b8',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px'
  },
  
  // Bookings View
  bookingsView: {
    position: 'relative'
  },
  toolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
    gap: '16px',
    flexWrap: 'wrap'
  },
  viewToggle: {
    display: 'flex',
    background: '#f1f5f9',
    borderRadius: '10px',
    padding: '4px'
  },
  toggleBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 16px',
    background: 'transparent',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: 500,
    color: '#64748b',
    cursor: 'pointer'
  },
  toggleBtnActive: {
    background: '#fff',
    color: '#1e293b',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
  },
  toolbarRight: {
    display: 'flex',
    gap: '12px'
  },
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 16px',
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    color: '#64748b'
  },
  searchInput: {
    border: 'none',
    outline: 'none',
    background: 'transparent',
    fontSize: '14px',
    width: '200px',
    color: '#1e293b'
  },
  filterSelect: {
    padding: '10px 16px',
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14px',
    color: '#1e293b',
    cursor: 'pointer',
    outline: 'none'
  },
  
  // Calendar
  calendarContainer: {
    background: '#fff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    overflow: 'hidden'
  },
  calendarHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px 24px',
    borderBottom: '1px solid #e2e8f0'
  },
  calendarMonth: {
    fontFamily: "'Fraunces', serif",
    fontSize: '20px',
    fontWeight: 600,
    color: '#1e293b'
  },
  calendarNav: {
    width: '36px',
    height: '36px',
    borderRadius: '8px',
    background: '#f1f5f9',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    color: '#1e293b'
  },
  occupancyLegend: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 24px',
    background: '#f8fafc',
    borderBottom: '1px solid #e2e8f0'
  },
  legendLabel: {
    fontSize: '13px',
    color: '#64748b',
    fontWeight: 500
  },
  legendItems: {
    display: 'flex',
    gap: '8px'
  },
  legendItem: {
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '11px',
    fontWeight: 600
  },
  calendarGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)'
  },
  calendarDayHeader: {
    padding: '12px',
    textAlign: 'center',
    fontSize: '13px',
    fontWeight: 600,
    color: '#64748b',
    background: '#f8fafc'
  },
  calendarDay: {
    minHeight: '100px',
    padding: '8px',
    borderRight: '1px solid #e2e8f0',
    borderBottom: '1px solid #e2e8f0',
    background: '#fff'
  },
  calendarDayEmpty: {
    background: '#f8fafc'
  },
  calendarDayToday: {
    background: '#eff6ff'
  },
  dayNumber: {
    display: 'block',
    fontSize: '14px',
    fontWeight: 500,
    color: '#1e293b',
    marginBottom: '6px'
  },
  occupancyCell: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  occupancyRate: {
    padding: '4px 8px',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: 600,
    textAlign: 'center'
  },
  occupancyBar: {
    height: '4px',
    background: '#e2e8f0',
    borderRadius: '2px',
    overflow: 'hidden'
  },
  occupancyBarFill: {
    height: '100%',
    borderRadius: '2px',
    transition: 'width 0.3s ease'
  },
  occupancyCount: {
    fontSize: '11px',
    color: '#64748b',
    textAlign: 'center'
  },
  
  // Table
  bookingsTable: {
    background: '#fff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    overflow: 'hidden'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse'
  },
  th: {
    padding: '14px 16px',
    textAlign: 'left',
    fontSize: '13px',
    fontWeight: 600,
    color: '#64748b',
    background: '#f8fafc',
    borderBottom: '1px solid #e2e8f0'
  },
  tr: {
    cursor: 'pointer',
    transition: 'background 0.2s ease'
  },
  td: {
    padding: '14px 16px',
    borderBottom: '1px solid #e2e8f0',
    fontSize: '14px',
    color: '#1e293b'
  },
  bookingId: {
    fontFamily: 'monospace',
    fontSize: '13px',
    color: '#6366f1'
  },
  guestName: {
    fontWeight: 500,
    marginBottom: '2px'
  },
  guestEmail: {
    fontSize: '13px',
    color: '#64748b'
  },
  siteBadge: {
    display: 'inline-block',
    padding: '4px 8px',
    background: '#f1f5f9',
    borderRadius: '6px',
    fontWeight: 600,
    fontSize: '13px',
    marginRight: '8px'
  },
  siteType: {
    fontSize: '13px',
    color: '#64748b'
  },
  statusBadge: {
    display: 'inline-block',
    padding: '4px 10px',
    borderRadius: '100px',
    fontSize: '12px',
    fontWeight: 600,
    textTransform: 'capitalize'
  },
  
  // Sidebar Detail
  sidebarOverlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.3)',
    zIndex: 200
  },
  detailSidebar: {
    position: 'fixed',
    top: 0,
    right: 0,
    bottom: 0,
    width: '400px',
    background: '#fff',
    boxShadow: '-4px 0 20px rgba(0,0,0,0.1)'
  },
  sidebarHeader2: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px 24px',
    borderBottom: '1px solid #e2e8f0'
  },
  sidebarTitle: {
    fontSize: '18px',
    fontWeight: 600,
    color: '#1e293b'
  },
  closeBtn: {
    width: '36px',
    height: '36px',
    borderRadius: '8px',
    background: '#f1f5f9',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    color: '#64748b'
  },
  sidebarContent: {
    padding: '24px'
  },
  detailSection: {
    marginBottom: '24px'
  },
  detailId: {
    fontFamily: 'monospace',
    fontSize: '14px',
    color: '#6366f1',
    marginRight: '12px'
  },
  sectionLabel: {
    fontSize: '12px',
    fontWeight: 600,
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '8px'
  },
  sectionValue: {
    fontSize: '16px',
    fontWeight: 500,
    color: '#1e293b',
    marginBottom: '4px'
  },
  sectionSubvalue: {
    fontSize: '14px',
    color: '#64748b'
  },
  detailRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
    marginBottom: '24px'
  },
  detailCol: {},
  paymentRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '14px',
    color: '#64748b',
    marginBottom: '8px'
  },
  paymentTotal: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '16px',
    fontWeight: 600,
    color: '#1e293b',
    paddingTop: '12px',
    borderTop: '1px solid #e2e8f0'
  },
  detailActions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginTop: '32px'
  },
  primaryBtn: {
    padding: '14px',
    background: '#6366f1',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '15px',
    fontWeight: 600,
    cursor: 'pointer'
  },
  secondaryBtn: {
    padding: '14px',
    background: '#fff',
    color: '#1e293b',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '15px',
    fontWeight: 500,
    cursor: 'pointer'
  },
  
  // Sites View
  sitesView: {},
  siteStatsBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
    padding: '20px 24px',
    background: '#fff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    marginBottom: '24px',
    flexWrap: 'wrap'
  },
  siteStat: {
    textAlign: 'center'
  },
  siteStatButton: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
    padding: '8px 16px',
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  siteStatButtonAlert: {
    background: '#fef2f2',
    borderColor: '#fecaca'
  },
  siteStatValue: {
    display: 'block',
    fontSize: '24px',
    fontWeight: 600,
    color: '#1e293b'
  },
  siteStatLabel: {
    fontSize: '13px',
    color: '#64748b'
  },
  siteStatDivider: {
    width: '1px',
    height: '40px',
    background: '#e2e8f0'
  },
  filterTabs: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap'
  },
  filterTab: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 16px',
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: 500,
    color: '#64748b',
    cursor: 'pointer'
  },
  filterTabActive: {
    background: '#1e293b',
    borderColor: '#1e293b',
    color: '#fff'
  },
  filterTabAlert: {
    borderColor: '#fecaca',
    color: '#dc2626'
  },
  addBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 20px',
    background: '#6366f1',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer'
  },
  
  // Bulk Actions
  bulkActionsBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 20px',
    background: '#eff6ff',
    borderRadius: '10px',
    marginBottom: '16px',
    border: '1px solid #bfdbfe'
  },
  bulkActionsLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  selectAllBtn: {
    width: '32px',
    height: '32px',
    borderRadius: '6px',
    background: '#fff',
    border: '1px solid #e2e8f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    color: '#6366f1'
  },
  selectedCount: {
    fontSize: '14px',
    fontWeight: 500,
    color: '#1e40af'
  },
  bulkActionsRight: {
    display: 'flex',
    gap: '12px'
  },
  bulkActionBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 16px',
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: 500,
    color: '#1e293b',
    cursor: 'pointer'
  },
  
  sitesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
    gap: '16px'
  },
  siteCard: {
    background: '#fff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    padding: '20px',
    position: 'relative',
    transition: 'all 0.2s ease'
  },
  siteCardSelected: {
    borderColor: '#6366f1',
    boxShadow: '0 0 0 3px rgba(99, 102, 241, 0.1)'
  },
  siteCardAttention: {
    borderColor: '#fecaca'
  },
  siteCardTop: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    display: 'flex',
    gap: '8px'
  },
  siteCheckbox: {
    width: '28px',
    height: '28px',
    borderRadius: '6px',
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    color: '#6366f1'
  },
  attentionIndicator: {
    width: '28px',
    height: '28px',
    borderRadius: '6px',
    background: '#fef2f2',
    border: '1px solid #fecaca',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#ef4444'
  },
  siteCardHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    marginBottom: '16px',
    paddingRight: '70px'
  },
  siteTypeIcon: {
    width: '44px',
    height: '44px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  },
  siteCardInfo: {
    flex: 1,
    minWidth: 0
  },
  siteCardName: {
    fontSize: '18px',
    fontWeight: 600,
    color: '#1e293b',
    marginBottom: '2px'
  },
  siteCardType: {
    fontSize: '14px',
    color: '#64748b'
  },
  siteStatus: {
    padding: '4px 10px',
    borderRadius: '100px',
    fontSize: '12px',
    fontWeight: 600,
    textTransform: 'capitalize',
    whiteSpace: 'nowrap'
  },
  siteAmenities: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    marginBottom: '16px'
  },
  amenityTag: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '4px 8px',
    background: '#f1f5f9',
    borderRadius: '6px',
    fontSize: '11px',
    fontWeight: 500,
    color: '#475569'
  },
  siteCardDetails: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
    padding: '16px 0',
    borderTop: '1px solid #e2e8f0',
    borderBottom: '1px solid #e2e8f0'
  },
  siteDetail: {
    display: 'flex',
    flexDirection: 'column'
  },
  detailLabel2: {
    fontSize: '12px',
    color: '#64748b',
    marginBottom: '2px'
  },
  detailValue2: {
    fontSize: '14px',
    fontWeight: 500,
    color: '#1e293b'
  },
  maintenanceInfo: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '12px 0',
    borderBottom: '1px solid #e2e8f0'
  },
  maintenanceLabel: {
    fontSize: '12px',
    color: '#94a3b8'
  },
  siteCardActions: {
    display: 'flex',
    gap: '8px',
    marginTop: '16px'
  },
  siteActionBtn: {
    flex: 1,
    padding: '10px',
    background: '#f1f5f9',
    border: 'none',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: 500,
    color: '#1e293b',
    cursor: 'pointer'
  },
  siteIconBtn: {
    width: '36px',
    height: '36px',
    borderRadius: '8px',
    background: '#f1f5f9',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    color: '#64748b'
  },
  
  // Modal
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 300,
    padding: '24px',
    overflow: 'auto'
  },
  modal: {
    background: '#fff',
    borderRadius: '20px',
    width: '100%',
    maxWidth: '500px',
    maxHeight: '90vh',
    overflow: 'auto'
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '24px',
    borderBottom: '1px solid #e2e8f0',
    position: 'sticky',
    top: 0,
    background: '#fff',
    zIndex: 1
  },
  modalTitle: {
    fontFamily: "'Fraunces', serif",
    fontSize: '22px',
    fontWeight: 600,
    color: '#1e293b',
    display: 'flex',
    alignItems: 'center'
  },
  modalForm: {
    padding: '24px'
  },
  formGroup: {
    marginBottom: '20px'
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: 500,
    color: '#1e293b',
    marginBottom: '8px'
  },
  labelSmall: {
    display: 'block',
    fontSize: '13px',
    fontWeight: 500,
    color: '#64748b',
    marginBottom: '6px'
  },
  input: {
    width: '100%',
    padding: '12px 16px',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '15px',
    outline: 'none',
    transition: 'border-color 0.2s ease'
  },
  select: {
    padding: '12px 16px',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '15px',
    outline: 'none',
    background: '#fff',
    cursor: 'pointer'
  },
  typeSelector: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '8px'
  },
  typeOption: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
    padding: '16px 12px',
    background: '#f8fafc',
    border: '2px solid transparent',
    borderRadius: '12px',
    fontSize: '13px',
    fontWeight: 500,
    color: '#64748b',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  typeOptionActive: {
    background: '#eff6ff',
    borderColor: '#6366f1',
    color: '#6366f1'
  },
  amenitiesGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  amenityOption: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '12px 16px',
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14px',
    color: '#64748b',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  amenityOptionActive: {
    background: '#eff6ff',
    borderColor: '#6366f1',
    color: '#1e293b'
  },
  pricingSection: {
    background: '#f8fafc',
    borderRadius: '12px',
    padding: '16px',
    marginBottom: '20px'
  },
  pricingHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px'
  },
  calendarPricingToggle: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 12px',
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: 500,
    color: '#6366f1',
    cursor: 'pointer'
  },
  formRow2: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px'
  },
  priceInput: {
    position: 'relative'
  },
  priceCurrency: {
    position: 'absolute',
    left: '14px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#64748b',
    fontWeight: 500
  },
  recommendedPriceBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 16px',
    background: '#d1fae5',
    borderRadius: '10px'
  },
  recommendedPrice: {
    flex: 1,
    fontSize: '16px',
    fontWeight: 600,
    color: '#059669'
  },
  applyRecommendedBtn: {
    padding: '6px 12px',
    background: '#059669',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer'
  },
  recommendedFactors: {
    display: 'flex',
    gap: '12px',
    marginTop: '8px',
    fontSize: '11px',
    color: '#64748b'
  },
  calendarPricingSection: {
    marginTop: '16px',
    padding: '16px',
    background: '#fff',
    borderRadius: '10px',
    border: '1px solid #e2e8f0'
  },
  calendarPricingHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px'
  },
  calendarPricingMonth: {
    fontSize: '15px',
    fontWeight: 600,
    color: '#1e293b'
  },
  calendarPricingGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
    gap: '4px'
  },
  calendarPricingDayHeader: {
    textAlign: 'center',
    fontSize: '11px',
    fontWeight: 600,
    color: '#64748b',
    padding: '4px'
  },
  calendarPricingDayEmpty: {
    padding: '4px'
  },
  calendarPricingDay: {
    padding: '4px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '2px'
  },
  calendarPricingDayNum: {
    fontSize: '11px',
    fontWeight: 500,
    color: '#64748b'
  },
  calendarPricingInput: {
    width: '100%',
    padding: '4px',
    border: '1px solid #e2e8f0',
    borderRadius: '4px',
    fontSize: '11px',
    textAlign: 'center',
    outline: 'none'
  },
  calendarPricingNote: {
    marginTop: '12px',
    fontSize: '12px',
    color: '#64748b',
    fontStyle: 'italic'
  },
  modalActions: {
    display: 'flex',
    gap: '12px',
    marginTop: '24px'
  },
  cancelBtn: {
    flex: 1,
    padding: '14px',
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '15px',
    fontWeight: 500,
    cursor: 'pointer'
  },
  saveBtn: {
    flex: 1,
    padding: '14px',
    background: '#6366f1',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '15px',
    fontWeight: 600,
    cursor: 'pointer'
  },
  
  // Bulk modals
  bulkModalInfo: {
    fontSize: '15px',
    color: '#64748b',
    marginBottom: '16px'
  },
  selectedSitesList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginBottom: '20px'
  },
  selectedSiteTag: {
    padding: '6px 12px',
    background: '#f1f5f9',
    borderRadius: '6px',
    fontSize: '13px',
    fontWeight: 500,
    color: '#475569'
  },
  priceAdjustmentRow: {
    display: 'flex',
    gap: '12px'
  },
  helperText: {
    marginTop: '8px',
    fontSize: '13px',
    color: '#64748b'
  },
  statusToggle: {
    display: 'flex',
    gap: '12px'
  },
  statusToggleBtn: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '16px',
    background: '#f8fafc',
    border: '2px solid #e2e8f0',
    borderRadius: '12px',
    fontSize: '15px',
    fontWeight: 500,
    color: '#64748b',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  statusToggleBtnActive: {
    background: '#fef3c7',
    borderColor: '#f59e0b',
    color: '#b45309'
  },
  statusToggleBtnActiveGreen: {
    background: '#d1fae5',
    borderColor: '#10b981',
    color: '#059669'
  },
  
  // Attention Modal
  attentionModalContent: {
    padding: '24px',
    maxHeight: '60vh',
    overflow: 'auto'
  },
  attentionList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  attentionItem: {
    padding: '16px',
    background: '#fef2f2',
    borderRadius: '12px',
    border: '1px solid #fecaca'
  },
  attentionItemHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px'
  },
  attentionSiteName: {
    fontSize: '16px',
    fontWeight: 600,
    color: '#1e293b'
  },
  attentionSiteType: {
    fontSize: '13px',
    color: '#64748b'
  },
  attentionReasons: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginBottom: '12px'
  },
  attentionReason: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '13px',
    color: '#991b1b'
  },
  attentionActions: {
    display: 'flex',
    gap: '8px'
  },
  attentionActionBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 12px',
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: 500,
    color: '#1e293b',
    cursor: 'pointer'
  },
  
  // Occupancy View Styles
  occupancyView: {},
  occupancySummary: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '20px',
    marginBottom: '24px'
  },
  occupancySummaryCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    background: '#fff',
    borderRadius: '16px',
    padding: '24px',
    border: '1px solid #e2e8f0'
  },
  summaryIcon: {
    fontSize: '32px'
  },
  summaryContent: {
    display: 'flex',
    flexDirection: 'column'
  },
  summaryLabel: {
    fontSize: '13px',
    color: '#64748b',
    marginBottom: '4px'
  },
  summaryValue: {
    fontSize: '32px',
    fontWeight: 700,
    color: '#1e293b'
  },
  summaryChange: {
    fontSize: '13px',
    fontWeight: 500
  },
  occupancyControls: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px'
  },
  periodSelector: {
    display: 'flex',
    gap: '8px'
  },
  periodBtn: {
    padding: '10px 20px',
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: 500,
    color: '#64748b',
    cursor: 'pointer'
  },
  periodBtnActive: {
    background: '#1e293b',
    borderColor: '#1e293b',
    color: '#fff'
  },
  viewModeSelector: {
    display: 'flex',
    background: '#f1f5f9',
    borderRadius: '8px',
    padding: '4px'
  },
  viewModeBtn: {
    padding: '8px 16px',
    background: 'transparent',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: 500,
    color: '#64748b',
    cursor: 'pointer'
  },
  viewModeBtnActive: {
    background: '#fff',
    color: '#1e293b',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
  },
  occupancyChartCard: {
    background: '#fff',
    borderRadius: '16px',
    padding: '24px',
    border: '1px solid #e2e8f0',
    marginBottom: '24px'
  },
  chartHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px'
  },
  siteSelector: {
    padding: '8px 12px',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none'
  },
  dailyChart: {
    display: 'flex',
    height: '250px'
  },
  weeklyChart: {
    display: 'flex',
    height: '250px'
  },
  chartYAxis: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    paddingRight: '12px',
    fontSize: '11px',
    color: '#94a3b8'
  },
  chartArea: {
    flex: 1,
    position: 'relative'
  },
  chartGridLines: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    pointerEvents: 'none'
  },
  chartGridLine: {
    height: '1px',
    background: '#f1f5f9'
  },
  chartBarsContainer: {
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: '100%',
    gap: '4px',
    paddingBottom: '24px'
  },
  chartBarWrapper: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
    maxWidth: '40px'
  },
  occupancyChartBar: {
    width: '100%',
    borderRadius: '4px 4px 0 0',
    minHeight: '2px',
    transition: 'height 0.3s ease'
  },
  chartBarLabel: {
    fontSize: '11px',
    color: '#64748b',
    marginTop: '8px'
  },
  siteOccupancyCard: {
    background: '#fff',
    borderRadius: '16px',
    padding: '24px',
    border: '1px solid #e2e8f0'
  },
  siteOccupancyTable: {
    maxHeight: '400px',
    overflow: 'auto'
  },
  siteOccTableHeader: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 2fr 1fr 1fr',
    gap: '16px',
    padding: '12px 16px',
    background: '#f8fafc',
    borderRadius: '8px',
    fontSize: '12px',
    fontWeight: 600,
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '8px'
  },
  siteOccRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 2fr 1fr 1fr',
    gap: '16px',
    padding: '14px 16px',
    borderBottom: '1px solid #f1f5f9',
    alignItems: 'center'
  },
  siteOccCol: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    color: '#1e293b'
  },
  miniOccupancyBar: {
    flex: 1,
    height: '8px',
    background: '#f1f5f9',
    borderRadius: '4px',
    overflow: 'hidden'
  },
  miniOccupancyFill: {
    height: '100%',
    borderRadius: '4px',
    transition: 'width 0.3s ease'
  },
  occPercent: {
    minWidth: '40px',
    fontWeight: 600
  },
  statusPill: {
    padding: '4px 10px',
    borderRadius: '100px',
    fontSize: '12px',
    fontWeight: 600,
    textTransform: 'capitalize'
  },
  
  // Map Editor View Styles
  mapEditorView: {
    display: 'flex',
    flexDirection: 'column',
    height: 'calc(100vh - 180px)'
  },
  mapToolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 16px',
    background: '#fff',
    borderRadius: '12px',
    marginBottom: '16px',
    border: '1px solid #e2e8f0'
  },
  mapToolsLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px'
  },
  mapToolBtn: {
    width: '40px',
    height: '40px',
    borderRadius: '8px',
    background: '#fff',
    border: '1px solid #e2e8f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    color: '#64748b',
    transition: 'all 0.2s ease'
  },
  mapToolBtnActive: {
    background: '#6366f1',
    borderColor: '#6366f1',
    color: '#fff'
  },
  toolDivider: {
    width: '1px',
    height: '24px',
    background: '#e2e8f0',
    margin: '0 8px'
  },
  mapToolsRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  drawnCount: {
    fontSize: '14px',
    color: '#64748b'
  },
  clearBtn: {
    padding: '8px 16px',
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: 500,
    color: '#64748b',
    cursor: 'pointer'
  },
  saveMapBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 20px',
    background: '#6366f1',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer'
  },
  mapContent: {
    display: 'flex',
    flex: 1,
    gap: '16px',
    minHeight: 0
  },
  mapCanvasContainer: {
    flex: 1,
    background: '#fff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    overflow: 'hidden',
    position: 'relative'
  },
  mapPlaceholder: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    padding: '40px'
  },
  mapSourceOptions: {
    textAlign: 'center',
    maxWidth: '500px'
  },
  mapSourceTitle: {
    fontFamily: "'Fraunces', serif",
    fontSize: '24px',
    fontWeight: 600,
    color: '#1e293b',
    marginBottom: '8px'
  },
  mapSourceDesc: {
    fontSize: '15px',
    color: '#64748b',
    marginBottom: '32px'
  },
  sourceCards: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
    marginBottom: '24px'
  },
  sourceCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '32px 24px',
    background: '#f8fafc',
    borderRadius: '16px',
    border: '2px dashed #e2e8f0',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  sourceCardIcon: {
    width: '56px',
    height: '56px',
    borderRadius: '12px',
    background: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '16px',
    color: '#6366f1',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
  },
  sourceCardTitle: {
    fontSize: '16px',
    fontWeight: 600,
    color: '#1e293b',
    marginBottom: '4px'
  },
  sourceCardDesc: {
    fontSize: '13px',
    color: '#64748b'
  },
  satelliteInput: {
    display: 'flex',
    gap: '12px'
  },
  addressInput: {
    flex: 1,
    padding: '12px 16px',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '15px',
    outline: 'none'
  },
  loadSatelliteBtn: {
    padding: '12px 24px',
    background: '#6366f1',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '15px',
    fontWeight: 600,
    cursor: 'pointer'
  },
  mapCanvas: {
    width: '100%',
    height: '100%',
    position: 'relative',
    transformOrigin: 'center center',
    transition: 'transform 0.2s ease'
  },
  mapImage: {
    width: '100%',
    height: '100%',
    objectFit: 'contain'
  },
  satellitePlaceholder: {
    width: '100%',
    height: '100%',
    background: 'linear-gradient(135deg, #1a472a 0%, #2d5a3f 50%, #1a472a 100%)',
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  satelliteGrid: {
    position: 'absolute',
    inset: 0,
    display: 'grid',
    gridTemplateColumns: 'repeat(5, 1fr)',
    gridTemplateRows: 'repeat(4, 1fr)',
    gap: '2px',
    opacity: 0.3
  },
  satelliteCell: {
    background: 'rgba(255,255,255,0.1)',
    border: '1px solid rgba(255,255,255,0.05)'
  },
  satelliteLabel: {
    position: 'absolute',
    bottom: '16px',
    left: '16px',
    padding: '8px 12px',
    background: 'rgba(0,0,0,0.5)',
    borderRadius: '6px',
    color: '#fff',
    fontSize: '13px',
    fontWeight: 500
  },
  drawnSite: {
    position: 'absolute',
    border: '2px solid',
    borderRadius: '4px',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  drawnSiteLabel: {
    position: 'absolute',
    top: '-10px',
    left: '50%',
    transform: 'translateX(-50%)',
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '11px',
    fontWeight: 600,
    color: '#fff',
    whiteSpace: 'nowrap'
  },
  drawingRect: {
    position: 'absolute',
    border: '2px dashed #6366f1',
    background: 'rgba(99, 102, 241, 0.1)',
    borderRadius: '4px',
    pointerEvents: 'none'
  },
  mapSidebar: {
    width: '320px',
    background: '#fff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden'
  },
  sidebarTitle2: {
    padding: '20px',
    fontSize: '16px',
    fontWeight: 600,
    color: '#1e293b',
    borderBottom: '1px solid #e2e8f0'
  },
  noSitesMapped: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px',
    color: '#94a3b8',
    textAlign: 'center'
  },
  mappedSitesList: {
    flex: 1,
    overflow: 'auto',
    padding: '12px'
  },
  mappedSiteItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px',
    borderRadius: '10px',
    marginBottom: '8px',
    cursor: 'pointer',
    transition: 'background 0.2s ease'
  },
  mappedSiteItemActive: {
    background: '#eff6ff'
  },
  mappedSiteInfo: {
    display: 'flex',
    flexDirection: 'column'
  },
  mappedSiteName: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#1e293b'
  },
  mappedSiteType: {
    fontSize: '12px',
    fontWeight: 500
  },
  mappedSiteUnlinked: {
    fontSize: '12px',
    color: '#f59e0b'
  },
  mappedSiteActions: {
    display: 'flex',
    gap: '8px'
  },
  linkBtn: {
    padding: '6px 12px',
    background: '#eff6ff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: 500,
    color: '#6366f1',
    cursor: 'pointer'
  },
  deleteSiteBtn: {
    width: '28px',
    height: '28px',
    borderRadius: '6px',
    background: '#fef2f2',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    color: '#ef4444'
  },
  inventorySummary: {
    padding: '16px',
    background: '#f8fafc',
    borderTop: '1px solid #e2e8f0'
  },
  inventoryTitle: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#64748b',
    marginBottom: '12px'
  },
  inventoryStats: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '12px'
  },
  inventoryStat: {
    textAlign: 'center'
  },
  inventoryStatValue: {
    display: 'block',
    fontSize: '20px',
    fontWeight: 600,
    color: '#1e293b'
  },
  inventoryStatLabel: {
    fontSize: '11px',
    color: '#64748b'
  },
  linkModal: {
    background: '#fff',
    borderRadius: '20px',
    width: '100%',
    maxWidth: '480px',
    maxHeight: '80vh',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column'
  },
  linkModalContent: {
    padding: '24px',
    overflow: 'auto'
  },
  linkModalDesc: {
    fontSize: '14px',
    color: '#64748b',
    marginBottom: '16px'
  },
  inventorySiteList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  inventorySiteBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 16px',
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    textAlign: 'left'
  },
  inventorySiteBtnDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed'
  },
  siteTypeIndicator: {
    width: '12px',
    height: '12px',
    borderRadius: '50%'
  },
  inventorySiteInfo: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column'
  },
  inventorySiteName: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#1e293b'
  },
  inventorySiteDetails: {
    fontSize: '12px',
    color: '#64748b'
  },
  alreadyLinked: {
    fontSize: '12px',
    color: '#94a3b8',
    fontStyle: 'italic'
  }
};
