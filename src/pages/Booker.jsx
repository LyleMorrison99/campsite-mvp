import React, { useState, useEffect } from 'react';

// Mock data for campgrounds
const CAMPGROUNDS = [
  {
    id: 1,
    name: "Ponderosa Pines RV Resort",
    location: "Flagstaff, Arizona",
    rating: 4.8,
    reviews: 234,
    priceRange: [35, 95],
    amenities: ["Full Hookups", "WiFi", "Pool", "Laundry", "Pet Friendly", "Showers"],
    image: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800",
    description: "Nestled among towering ponderosa pines at 7,000 feet elevation. Cool mountain air and stunning forest views.",
    sites: generateSites(1)
  },
  {
    id: 2,
    name: "Oceanview Camping Co.",
    location: "Big Sur, California",
    rating: 4.9,
    reviews: 512,
    priceRange: [45, 150],
    amenities: ["Ocean Views", "Hiking Trails", "Fire Pits", "Showers", "General Store"],
    image: "https://images.unsplash.com/photo-1517824806704-9040b037703b?w=800",
    description: "Dramatic Pacific coastline camping with unforgettable sunsets and whale watching opportunities.",
    sites: generateSites(2)
  },
  {
    id: 3,
    name: "Desert Stars Glamping",
    location: "Joshua Tree, California",
    rating: 4.7,
    reviews: 189,
    priceRange: [75, 250],
    amenities: ["Luxury Tents", "Hot Tub", "Stargazing Deck", "Breakfast Included", "WiFi"],
    image: "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?w=800",
    description: "Luxury desert glamping under the most spectacular night sky you've ever seen.",
    sites: generateSites(3)
  },
  {
    id: 4,
    name: "Riverside Family Campground",
    location: "Bend, Oregon",
    rating: 4.6,
    reviews: 328,
    priceRange: [25, 65],
    amenities: ["River Access", "Fishing", "Playground", "Pet Friendly", "Fire Pits", "Canoe Rentals"],
    image: "https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?w=800",
    description: "Family-friendly riverside camping with excellent fishing and water activities.",
    sites: generateSites(4)
  },
  {
    id: 5,
    name: "Mountain View RV Park",
    location: "Estes Park, Colorado",
    rating: 4.8,
    reviews: 445,
    priceRange: [40, 85],
    amenities: ["Full Hookups", "Mountain Views", "Hiking", "Wildlife Viewing", "Showers", "WiFi"],
    image: "https://images.unsplash.com/photo-1533873984035-25970ab07461?w=800",
    description: "Gateway to Rocky Mountain National Park with elk visiting daily.",
    sites: generateSites(5)
  },
  {
    id: 6,
    name: "Lakeside Retreat",
    location: "Lake Tahoe, California",
    rating: 4.9,
    reviews: 612,
    priceRange: [55, 175],
    amenities: ["Lake Access", "Boat Launch", "Cabins", "Fire Pits", "General Store", "Kayak Rentals"],
    image: "https://images.unsplash.com/photo-1510312305653-8ed496efae75?w=800",
    description: "Crystal clear alpine lake surrounded by towering peaks and pristine forest.",
    sites: generateSites(6)
  }
];

function generateSites(campgroundId) {
  const types = ['rv', 'tent', 'cabin', 'glamping'];
  const typeNames = { rv: 'RV Site', tent: 'Tent Site', cabin: 'Cabin', glamping: 'Glamping Tent' };
  const typePrices = { rv: [45, 75], tent: [25, 40], cabin: [95, 150], glamping: [120, 200] };
  
  const sites = [];
  let id = 1;
  
  // Generate a realistic campground layout
  const rows = ['A', 'B', 'C', 'D', 'E'];
  rows.forEach((row, rowIndex) => {
    const sitesInRow = rowIndex < 2 ? 8 : rowIndex < 4 ? 6 : 4;
    for (let i = 1; i <= sitesInRow; i++) {
      const type = types[Math.floor(Math.random() * (rowIndex < 2 ? 2 : 4))];
      const [minPrice, maxPrice] = typePrices[type];
      sites.push({
        id: `${campgroundId}-${id}`,
        name: `${row}${i}`,
        type,
        typeName: typeNames[type],
        price: Math.floor(Math.random() * (maxPrice - minPrice) + minPrice),
        available: Math.random() > 0.3,
        hookups: type === 'rv' ? (Math.random() > 0.5 ? 'Full' : 'Partial') : null,
        maxLength: type === 'rv' ? [30, 35, 40, 45][Math.floor(Math.random() * 4)] : null,
        capacity: type === 'tent' ? [4, 6, 8][Math.floor(Math.random() * 3)] : 
                  type === 'cabin' ? [4, 6][Math.floor(Math.random() * 2)] :
                  type === 'glamping' ? 2 : null,
        siteAmenities: {
          water: type === 'rv' || type === 'tent' ? Math.random() > 0.2 : false,
          sewer: type === 'rv' ? Math.random() > 0.3 : false,
          power50: type === 'rv' ? Math.random() > 0.5 : false,
          power30: type === 'rv' ? Math.random() > 0.3 : type === 'tent' ? Math.random() > 0.7 : false,
          power20: type === 'tent' ? Math.random() > 0.5 : false
        },
        row: rowIndex,
        col: i - 1
      });
      id++;
    }
  });
  return sites;
}

// Icon components
const Icons = {
  Search: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
    </svg>
  ),
  Calendar: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>
    </svg>
  ),
  Users: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
  MapPin: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>
    </svg>
  ),
  Star: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
    </svg>
  ),
  Filter: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
    </svg>
  ),
  ChevronLeft: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m15 18-6-6 6-6"/>
    </svg>
  ),
  ChevronRight: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m9 18 6-6-6-6"/>
    </svg>
  ),
  User: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </svg>
  ),
  X: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
    </svg>
  ),
  Check: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  ),
  Tent: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 21 14 3"/><path d="M20.5 21 10 3"/><path d="M15.5 21 12 15l-3.5 6"/><path d="M2 21h20"/>
    </svg>
  ),
  Caravan: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="4" height="4" x="2" y="9" rx="1"/><path d="M10 9h11a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-1"/><circle cx="18" cy="17" r="2"/><path d="M6 17H4"/><circle cx="8" cy="17" r="2"/><path d="M12 17h-2"/>
    </svg>
  ),
  Home: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  ),
  Sparkles: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>
    </svg>
  ),
  Menu: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>
    </svg>
  ),
  CreditCard: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>
    </svg>
  ),
  Shield: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  ),
  Trees: () => (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor" opacity="0.6">
      <path d="M12 2L8 8h2v2H8l-3 6h3v6h4v-6h3l-3-6h2v-2h-2L12 2z"/>
    </svg>
  )
};

// Site type icons for the map
const SiteIcon = ({ type, selected, available }) => {
  const baseClass = "transition-all duration-200";
  const color = !available ? '#94a3b8' : 
                selected ? '#ffffff' : 
                type === 'rv' ? '#0d9488' : 
                type === 'tent' ? '#059669' : 
                type === 'cabin' ? '#b45309' : '#7c3aed';
  
  if (type === 'rv') return <Icons.Caravan />;
  if (type === 'tent') return <Icons.Tent />;
  if (type === 'cabin') return <Icons.Home />;
  return <Icons.Sparkles />;
};

// Main App Component
export default function CampsiteBooker() {
  const [view, setView] = useState('search'); // search, listing, map, checkout, account, confirmation
  const [user, setUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  
  // Search state
  const [searchParams, setSearchParams] = useState({
    location: '',
    checkIn: '',
    checkOut: '',
    guests: 2,
    siteType: 'all',
    amenities: [],
    priceRange: [0, 300]
  });
  const [filteredCampgrounds, setFilteredCampgrounds] = useState(CAMPGROUNDS);
  const [showFilters, setShowFilters] = useState(false);
  
  // Booking state
  const [selectedCampground, setSelectedCampground] = useState(null);
  const [selectedSite, setSelectedSite] = useState(null);
  const [bookingDetails, setBookingDetails] = useState(null);
  
  // User bookings
  const [userBookings, setUserBookings] = useState([]);

  // Filter campgrounds based on search
  useEffect(() => {
    let results = CAMPGROUNDS;
    
    if (searchParams.location) {
      results = results.filter(c => 
        c.location.toLowerCase().includes(searchParams.location.toLowerCase()) ||
        c.name.toLowerCase().includes(searchParams.location.toLowerCase())
      );
    }
    
    if (searchParams.amenities.length > 0) {
      results = results.filter(c =>
        searchParams.amenities.every(a => c.amenities.includes(a))
      );
    }
    
    results = results.filter(c =>
      c.priceRange[0] <= searchParams.priceRange[1] &&
      c.priceRange[1] >= searchParams.priceRange[0]
    );
    
    setFilteredCampgrounds(results);
  }, [searchParams]);

  // Calculate nights between dates
  const calculateNights = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  };

  const handleSelectCampground = (campground) => {
    setSelectedCampground(campground);
    setSelectedSite(null);
    setView('map');
  };

  const handleSelectSite = (site) => {
    if (!site.available) return;
    setSelectedSite(site);
  };

  const handleProceedToCheckout = () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    const nights = calculateNights(searchParams.checkIn, searchParams.checkOut);
    setBookingDetails({
      campground: selectedCampground,
      site: selectedSite,
      checkIn: searchParams.checkIn,
      checkOut: searchParams.checkOut,
      guests: searchParams.guests,
      nights,
      subtotal: selectedSite.price * nights,
      serviceFee: Math.round(selectedSite.price * nights * 0.12),
      taxes: Math.round(selectedSite.price * nights * 0.08),
      total: Math.round(selectedSite.price * nights * 1.2)
    });
    setView('checkout');
  };

  const handleCompleteBooking = (paymentInfo) => {
    const newBooking = {
      id: `BK${Date.now()}`,
      ...bookingDetails,
      paymentInfo,
      status: 'confirmed',
      bookedAt: new Date().toISOString()
    };
    setUserBookings([newBooking, ...userBookings]);
    setView('confirmation');
  };

  const handleAuth = (email, password, name = '') => {
    const newUser = {
      id: Date.now(),
      email,
      name: name || email.split('@')[0],
      avatar: null
    };
    setUser(newUser);
    setShowAuthModal(false);
    
    if (selectedSite && selectedCampground) {
      handleProceedToCheckout();
    }
  };

  return (
    <div style={styles.app}>
      {/* Global Styles */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,400&display=swap');
        
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }
        
        body {
          font-family: 'DM Sans', sans-serif;
          background: #faf9f7;
          color: #1a1a1a;
          line-height: 1.5;
        }
        
        input, button, select {
          font-family: inherit;
        }
        
        ::placeholder {
          color: #94a3b8;
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        
        .fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
        
        .slide-up {
          animation: slideUp 0.5s ease-out forwards;
        }
        
        .stagger-1 { animation-delay: 0.1s; opacity: 0; }
        .stagger-2 { animation-delay: 0.2s; opacity: 0; }
        .stagger-3 { animation-delay: 0.3s; opacity: 0; }
        .stagger-4 { animation-delay: 0.4s; opacity: 0; }
      `}</style>
      
      {/* Header */}
      <Header 
        user={user}
        onLogoClick={() => { setView('search'); setSelectedCampground(null); setSelectedSite(null); }}
        onAccountClick={() => user ? setView('account') : setShowAuthModal(true)}
        onAuthClick={() => setShowAuthModal(true)}
      />
      
      {/* Main Content */}
      <main style={styles.main}>
        {view === 'search' && (
          <SearchView
            searchParams={searchParams}
            setSearchParams={setSearchParams}
            campgrounds={filteredCampgrounds}
            onSelectCampground={handleSelectCampground}
            showFilters={showFilters}
            setShowFilters={setShowFilters}
          />
        )}
        
        {view === 'map' && selectedCampground && (
          <MapView
            campground={selectedCampground}
            selectedSite={selectedSite}
            onSelectSite={handleSelectSite}
            onBack={() => setView('search')}
            onProceed={handleProceedToCheckout}
            searchParams={searchParams}
            calculateNights={calculateNights}
          />
        )}
        
        {view === 'checkout' && bookingDetails && (
          <CheckoutView
            bookingDetails={bookingDetails}
            onBack={() => setView('map')}
            onComplete={handleCompleteBooking}
            user={user}
          />
        )}
        
        {view === 'confirmation' && (
          <ConfirmationView
            booking={userBookings[0]}
            onViewBookings={() => setView('account')}
            onNewSearch={() => { setView('search'); setSelectedCampground(null); setSelectedSite(null); }}
          />
        )}
        
        {view === 'account' && (
          <AccountView
            user={user}
            bookings={userBookings}
            onLogout={() => { setUser(null); setView('search'); }}
            onBack={() => setView('search')}
          />
        )}
      </main>
      
      {/* Auth Modal */}
      {showAuthModal && (
        <AuthModal
          mode={authMode}
          setMode={setAuthMode}
          onClose={() => setShowAuthModal(false)}
          onAuth={handleAuth}
        />
      )}
    </div>
  );
}

// Header Component
function Header({ user, onLogoClick, onAccountClick, onAuthClick }) {
  return (
    <header style={styles.header}>
      <div style={styles.headerContent}>
        <div style={styles.logo} onClick={onLogoClick}>
          <span style={styles.logoIcon}>⛺</span>
          <span style={styles.logoText}>CampSite</span>
        </div>
        
        <nav style={styles.nav}>
          {user ? (
            <button style={styles.userButton} onClick={onAccountClick}>
              <div style={styles.userAvatar}>
                {user.name.charAt(0).toUpperCase()}
              </div>
              <span style={styles.userName}>{user.name}</span>
            </button>
          ) : (
            <button style={styles.authButton} onClick={onAuthClick}>
              <Icons.User />
              <span>Sign In</span>
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}

// Search View Component
function SearchView({ searchParams, setSearchParams, campgrounds, onSelectCampground, showFilters, setShowFilters }) {
  const allAmenities = ["Full Hookups", "WiFi", "Pool", "Pet Friendly", "Showers", "Laundry", "Fire Pits", "General Store", "Fishing", "Hiking Trails"];
  
  return (
    <div style={styles.searchView}>
      {/* Hero Search Section */}
      <section style={styles.heroSection}>
        <div style={styles.heroContent}>
          <h1 style={styles.heroTitle} className="fade-in">Find your perfect<br /><span style={styles.heroAccent}>outdoor escape</span></h1>
          <p style={styles.heroSubtitle} className="fade-in stagger-1">RV sites, tent camping, cabins & glamping across the country</p>
          
          {/* Search Bar */}
          <div style={styles.searchBar} className="fade-in stagger-2">
            <div style={styles.searchField}>
              <Icons.MapPin />
              <input
                type="text"
                placeholder="Where to?"
                value={searchParams.location}
                onChange={(e) => setSearchParams({...searchParams, location: e.target.value})}
                style={styles.searchInput}
              />
            </div>
            <div style={styles.searchDivider} />
            <div style={styles.searchField}>
              <Icons.Calendar />
              <input
                type="date"
                placeholder="Check in"
                value={searchParams.checkIn}
                onChange={(e) => setSearchParams({...searchParams, checkIn: e.target.value})}
                style={styles.searchInput}
              />
            </div>
            <div style={styles.searchDivider} />
            <div style={styles.searchField}>
              <Icons.Calendar />
              <input
                type="date"
                placeholder="Check out"
                value={searchParams.checkOut}
                onChange={(e) => setSearchParams({...searchParams, checkOut: e.target.value})}
                style={styles.searchInput}
              />
            </div>
            <div style={styles.searchDivider} />
            <div style={styles.searchField}>
              <Icons.Users />
              <select
                value={searchParams.guests}
                onChange={(e) => setSearchParams({...searchParams, guests: parseInt(e.target.value)})}
                style={styles.searchSelect}
              >
                {[1,2,3,4,5,6,7,8].map(n => (
                  <option key={n} value={n}>{n} Guest{n > 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>
            <button style={styles.searchButton}>
              <Icons.Search />
            </button>
          </div>
        </div>
      </section>
      
      {/* Filters Bar */}
      <section style={styles.filtersSection}>
        <div style={styles.filtersBar}>
          <div style={styles.typeFilters}>
            {[
              { key: 'all', label: 'All', icon: null },
              { key: 'rv', label: 'RV Sites', icon: <Icons.Caravan /> },
              { key: 'tent', label: 'Tent', icon: <Icons.Tent /> },
              { key: 'cabin', label: 'Cabins', icon: <Icons.Home /> },
              { key: 'glamping', label: 'Glamping', icon: <Icons.Sparkles /> }
            ].map(type => (
              <button
                key={type.key}
                style={{
                  ...styles.typeFilter,
                  ...(searchParams.siteType === type.key ? styles.typeFilterActive : {})
                }}
                onClick={() => setSearchParams({...searchParams, siteType: type.key})}
              >
                {type.icon}
                <span>{type.label}</span>
              </button>
            ))}
          </div>
          
          <button 
            style={styles.filterToggle}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Icons.Filter />
            <span>Filters</span>
            {searchParams.amenities.length > 0 && (
              <span style={styles.filterBadge}>{searchParams.amenities.length}</span>
            )}
          </button>
        </div>
        
        {/* Expanded Filters */}
        {showFilters && (
          <div style={styles.expandedFilters} className="slide-up">
            <div style={styles.filterGroup}>
              <h4 style={styles.filterLabel}>Price Range (per night)</h4>
              <div style={styles.priceRange}>
                <input
                  type="range"
                  min="0"
                  max="300"
                  value={searchParams.priceRange[1]}
                  onChange={(e) => setSearchParams({...searchParams, priceRange: [0, parseInt(e.target.value)]})}
                  style={styles.rangeInput}
                />
                <span style={styles.priceLabel}>Up to ${searchParams.priceRange[1]}</span>
              </div>
            </div>
            
            <div style={styles.filterGroup}>
              <h4 style={styles.filterLabel}>Amenities</h4>
              <div style={styles.amenitiesGrid}>
                {allAmenities.map(amenity => (
                  <button
                    key={amenity}
                    style={{
                      ...styles.amenityChip,
                      ...(searchParams.amenities.includes(amenity) ? styles.amenityChipActive : {})
                    }}
                    onClick={() => {
                      const newAmenities = searchParams.amenities.includes(amenity)
                        ? searchParams.amenities.filter(a => a !== amenity)
                        : [...searchParams.amenities, amenity];
                      setSearchParams({...searchParams, amenities: newAmenities});
                    }}
                  >
                    {amenity}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
      
      {/* Results */}
      <section style={styles.resultsSection}>
        <div style={styles.resultsHeader}>
          <h2 style={styles.resultsTitle}>
            {campgrounds.length} {campgrounds.length === 1 ? 'place' : 'places'} to stay
          </h2>
        </div>
        
        <div style={styles.resultsGrid}>
          {campgrounds.map((campground, index) => (
            <CampgroundCard
              key={campground.id}
              campground={campground}
              onClick={() => onSelectCampground(campground)}
              delay={index * 0.1}
            />
          ))}
        </div>
        
        {campgrounds.length === 0 && (
          <div style={styles.noResults}>
            <p>No campgrounds match your search. Try adjusting your filters.</p>
          </div>
        )}
      </section>
    </div>
  );
}

// Campground Card Component
function CampgroundCard({ campground, onClick, delay }) {
  return (
    <div 
      style={{...styles.card, animationDelay: `${delay}s`}} 
      className="fade-in"
      onClick={onClick}
    >
      <div style={styles.cardImage}>
        <img src={campground.image} alt={campground.name} style={styles.cardImg} />
        <div style={styles.cardBadge}>
          <Icons.Star />
          <span>{campground.rating}</span>
        </div>
      </div>
      <div style={styles.cardContent}>
        <div style={styles.cardHeader}>
          <h3 style={styles.cardTitle}>{campground.name}</h3>
          <p style={styles.cardLocation}>
            <Icons.MapPin />
            {campground.location}
          </p>
        </div>
        <p style={styles.cardDescription}>{campground.description}</p>
        <div style={styles.cardAmenities}>
          {campground.amenities.slice(0, 3).map(a => (
            <span key={a} style={styles.cardAmenity}>{a}</span>
          ))}
          {campground.amenities.length > 3 && (
            <span style={styles.cardAmenityMore}>+{campground.amenities.length - 3}</span>
          )}
        </div>
        <div style={styles.cardFooter}>
          <div style={styles.cardPrice}>
            <span style={styles.priceAmount}>${campground.priceRange[0]}</span>
            <span style={styles.priceUnit}> / night</span>
          </div>
          <span style={styles.cardReviews}>{campground.reviews} reviews</span>
        </div>
      </div>
    </div>
  );
}

// Map View Component
function MapView({ campground, selectedSite, onSelectSite, onBack, onProceed, searchParams, calculateNights }) {
  const [filter, setFilter] = useState('all');
  const nights = calculateNights(searchParams.checkIn, searchParams.checkOut);
  
  const filteredSites = filter === 'all' 
    ? campground.sites 
    : campground.sites.filter(s => s.type === filter);
  
  // Group sites by row
  const sitesByRow = filteredSites.reduce((acc, site) => {
    if (!acc[site.row]) acc[site.row] = [];
    acc[site.row].push(site);
    return acc;
  }, {});
  
  return (
    <div style={styles.mapView} className="fade-in">
      {/* Back Button & Header */}
      <div style={styles.mapHeader}>
        <button style={styles.backButton} onClick={onBack}>
          <Icons.ChevronLeft />
          <span>Back to search</span>
        </button>
        <div style={styles.mapHeaderInfo}>
          <h1 style={styles.mapTitle}>{campground.name}</h1>
          <p style={styles.mapSubtitle}>{campground.location}</p>
        </div>
      </div>
      
      <div style={styles.mapContent}>
        {/* Campground Map */}
        <div style={styles.campgroundMap}>
          <div style={styles.mapLegend}>
            <h3 style={styles.legendTitle}>Select Your Site</h3>
            <div style={styles.legendItems}>
              {[
                { type: 'all', label: 'All Sites', color: '#64748b' },
                { type: 'rv', label: 'RV', color: '#0d9488' },
                { type: 'tent', label: 'Tent', color: '#059669' },
                { type: 'cabin', label: 'Cabin', color: '#b45309' },
                { type: 'glamping', label: 'Glamping', color: '#7c3aed' }
              ].map(item => (
                <button
                  key={item.type}
                  style={{
                    ...styles.legendItem,
                    ...(filter === item.type ? { background: item.color, color: '#fff' } : {})
                  }}
                  onClick={() => setFilter(item.type)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div style={styles.legendStatus}>
              <span style={styles.legendAvailable}>● Available</span>
              <span style={styles.legendUnavailable}>● Unavailable</span>
            </div>
            <div style={styles.hookupLegend}>
              <span style={styles.hookupLegendItem}>💧 Water</span>
              <span style={styles.hookupLegendItem}>⚡ Electric</span>
            </div>
          </div>
          
          <div style={styles.siteMapContainer}>
            {/* Decorative elements */}
            <div style={styles.mapDecorations}>
              <div style={styles.roadHorizontal} />
              <div style={styles.roadVertical} />
              <div style={styles.facilityMarker}>
                <span>🚿</span>
                <span style={styles.facilityLabel}>Showers</span>
              </div>
              <div style={{...styles.facilityMarker, top: '20%', left: '85%'}}>
                <span>🏪</span>
                <span style={styles.facilityLabel}>Store</span>
              </div>
              <div style={{...styles.facilityMarker, top: '80%', left: '50%'}}>
                <span>🏊</span>
                <span style={styles.facilityLabel}>Pool</span>
              </div>
            </div>
            
            {/* Site Grid */}
            <div style={styles.siteGrid}>
              {Object.entries(sitesByRow).map(([row, sites]) => (
                <div key={row} style={styles.siteRow}>
                  <span style={styles.rowLabel}>Row {String.fromCharCode(65 + parseInt(row))}</span>
                  <div style={styles.sitesInRow}>
                    {sites.sort((a, b) => a.col - b.col).map(site => {
                      const hasFullHookups = site.siteAmenities?.water && site.siteAmenities?.sewer && 
                        (site.siteAmenities?.power50 || site.siteAmenities?.power30);
                      return (
                        <div
                          key={site.id}
                          style={{
                            ...styles.siteMarker,
                            ...(site.available ? styles.siteAvailable : styles.siteUnavailable),
                            ...(selectedSite?.id === site.id ? styles.siteSelected : {}),
                            '--site-color': site.type === 'rv' ? '#0d9488' : 
                                            site.type === 'tent' ? '#059669' : 
                                            site.type === 'cabin' ? '#b45309' : '#7c3aed'
                          }}
                          onClick={() => onSelectSite(site)}
                          title={`${site.name} - ${site.typeName} - $${site.price}/night${hasFullHookups ? ' (Full Hookups)' : ''}`}
                        >
                          <span style={styles.siteName}>{site.name}</span>
                          <div style={styles.siteIcon}>
                            <SiteIcon type={site.type} selected={selectedSite?.id === site.id} available={site.available} />
                          </div>
                          {(site.type === 'rv' || site.type === 'tent') && site.siteAmenities && (
                            <div style={styles.hookupIndicators}>
                              {site.siteAmenities.water && <span style={styles.hookupDot} title="Water">💧</span>}
                              {(site.siteAmenities.power50 || site.siteAmenities.power30 || site.siteAmenities.power20) && 
                                <span style={styles.hookupDot} title="Electric">⚡</span>}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        {/* Site Details Panel */}
        <div style={styles.sitePanel}>
          {selectedSite ? (
            <div style={styles.selectedSiteInfo} className="slide-up">
              <div style={styles.siteTypeHeader}>
                <div style={{
                  ...styles.siteTypeBadge,
                  background: selectedSite.type === 'rv' ? '#0d9488' : 
                              selectedSite.type === 'tent' ? '#059669' : 
                              selectedSite.type === 'cabin' ? '#b45309' : '#7c3aed'
                }}>
                  <SiteIcon type={selectedSite.type} selected={true} available={true} />
                  <span>{selectedSite.typeName}</span>
                </div>
                <span style={styles.siteLargeNumber}>{selectedSite.name}</span>
              </div>
              
              <div style={styles.siteDetails}>
                {selectedSite.hookups && (
                  <div style={styles.siteDetail}>
                    <span style={styles.detailLabel}>Hookups</span>
                    <span style={styles.detailValue}>{selectedSite.hookups}</span>
                  </div>
                )}
                {selectedSite.maxLength && (
                  <div style={styles.siteDetail}>
                    <span style={styles.detailLabel}>Max RV Length</span>
                    <span style={styles.detailValue}>{selectedSite.maxLength} ft</span>
                  </div>
                )}
                {selectedSite.capacity && (
                  <div style={styles.siteDetail}>
                    <span style={styles.detailLabel}>Capacity</span>
                    <span style={styles.detailValue}>{selectedSite.capacity} guests</span>
                  </div>
                )}
              </div>
              
              {/* Site Amenities */}
              {selectedSite.siteAmenities && (selectedSite.type === 'rv' || selectedSite.type === 'tent') && (
                <div style={styles.siteAmenitiesRow}>
                  {selectedSite.siteAmenities.water && <span style={styles.siteAmenityChip}>💧 Water</span>}
                  {selectedSite.siteAmenities.sewer && <span style={styles.siteAmenityChip}>🚿 Sewer</span>}
                  {selectedSite.siteAmenities.power50 && <span style={styles.siteAmenityChip}>⚡ 50A</span>}
                  {selectedSite.siteAmenities.power30 && <span style={styles.siteAmenityChip}>⚡ 30A</span>}
                  {selectedSite.siteAmenities.power20 && <span style={styles.siteAmenityChip}>⚡ 20A</span>}
                </div>
              )}
              
              <div style={styles.priceSummary}>
                <div style={styles.priceRow}>
                  <span>${selectedSite.price} × {nights || 1} night{nights !== 1 ? 's' : ''}</span>
                  <span>${selectedSite.price * (nights || 1)}</span>
                </div>
                <div style={styles.priceRow}>
                  <span>Service fee</span>
                  <span>${Math.round(selectedSite.price * (nights || 1) * 0.12)}</span>
                </div>
                <div style={styles.priceDivider} />
                <div style={styles.priceTotal}>
                  <span>Total</span>
                  <span>${Math.round(selectedSite.price * (nights || 1) * 1.12)}</span>
                </div>
              </div>
              
              <button style={styles.reserveButton} onClick={onProceed}>
                Reserve Site {selectedSite.name}
              </button>
            </div>
          ) : (
            <div style={styles.noSiteSelected}>
              <Icons.MapPin />
              <p>Select a site on the map to see details and pricing</p>
            </div>
          )}
          
          {/* Campground Amenities */}
          <div style={styles.amenitiesPanel}>
            <h4 style={styles.amenitiesPanelTitle}>Campground Amenities</h4>
            <div style={styles.amenitiesList}>
              {campground.amenities.map(amenity => (
                <span key={amenity} style={styles.amenityTag}>{amenity}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Checkout View Component
function CheckoutView({ bookingDetails, onBack, onComplete, user }) {
  const [paymentInfo, setPaymentInfo] = useState({
    cardNumber: '',
    expiry: '',
    cvc: '',
    name: user?.name || '',
    email: user?.email || ''
  });
  const [processing, setProcessing] = useState(false);
  
  const handleSubmit = async () => {
    setProcessing(true);
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    onComplete(paymentInfo);
  };
  
  const formatCardNumber = (value) => {
    return value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim().slice(0, 19);
  };
  
  const formatExpiry = (value) => {
    return value.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2').slice(0, 5);
  };
  
  return (
    <div style={styles.checkoutView} className="fade-in">
      <button style={styles.backButton} onClick={onBack}>
        <Icons.ChevronLeft />
        <span>Back to map</span>
      </button>
      
      <div style={styles.checkoutContent}>
        {/* Payment Form */}
        <div style={styles.checkoutForm}>
          <h1 style={styles.checkoutTitle}>Complete your reservation</h1>
          
          <div style={styles.formSection}>
            <h3 style={styles.formSectionTitle}>Contact Information</h3>
            <div style={styles.formRow}>
              <div style={styles.formField}>
                <label style={styles.formLabel}>Full Name</label>
                <input
                  type="text"
                  value={paymentInfo.name}
                  onChange={(e) => setPaymentInfo({...paymentInfo, name: e.target.value})}
                  style={styles.formInput}
                  placeholder="John Doe"
                />
              </div>
              <div style={styles.formField}>
                <label style={styles.formLabel}>Email</label>
                <input
                  type="email"
                  value={paymentInfo.email}
                  onChange={(e) => setPaymentInfo({...paymentInfo, email: e.target.value})}
                  style={styles.formInput}
                  placeholder="john@example.com"
                />
              </div>
            </div>
          </div>
          
          <div style={styles.formSection}>
            <h3 style={styles.formSectionTitle}>
              <Icons.CreditCard />
              Payment Details
            </h3>
            <div style={styles.formField}>
              <label style={styles.formLabel}>Card Number</label>
              <input
                type="text"
                value={paymentInfo.cardNumber}
                onChange={(e) => setPaymentInfo({...paymentInfo, cardNumber: formatCardNumber(e.target.value)})}
                style={styles.formInput}
                placeholder="1234 5678 9012 3456"
              />
            </div>
            <div style={styles.formRow}>
              <div style={styles.formField}>
                <label style={styles.formLabel}>Expiry Date</label>
                <input
                  type="text"
                  value={paymentInfo.expiry}
                  onChange={(e) => setPaymentInfo({...paymentInfo, expiry: formatExpiry(e.target.value)})}
                  style={styles.formInput}
                  placeholder="MM/YY"
                />
              </div>
              <div style={styles.formField}>
                <label style={styles.formLabel}>CVC</label>
                <input
                  type="text"
                  value={paymentInfo.cvc}
                  onChange={(e) => setPaymentInfo({...paymentInfo, cvc: e.target.value.slice(0, 4)})}
                  style={styles.formInput}
                  placeholder="123"
                />
              </div>
            </div>
            <div style={styles.secureNote}>
              <Icons.Shield />
              <span>Your payment is secured with 256-bit encryption</span>
            </div>
          </div>
          
          <button 
            style={{...styles.payButton, ...(processing ? styles.payButtonProcessing : {})}}
            onClick={handleSubmit}
            disabled={processing}
          >
            {processing ? (
              <span>Processing...</span>
            ) : (
              <span>Pay ${bookingDetails.total}</span>
            )}
          </button>
        </div>
        
        {/* Booking Summary */}
        <div style={styles.bookingSummary}>
          <div style={styles.summaryCard}>
            <img src={bookingDetails.campground.image} alt="" style={styles.summaryImage} />
            <div style={styles.summaryInfo}>
              <h3 style={styles.summaryTitle}>{bookingDetails.campground.name}</h3>
              <p style={styles.summaryLocation}>{bookingDetails.campground.location}</p>
              <div style={styles.summaryBadge}>
                Site {bookingDetails.site.name} • {bookingDetails.site.typeName}
              </div>
            </div>
          </div>
          
          <div style={styles.summaryDates}>
            <div style={styles.summaryDateBlock}>
              <span style={styles.dateLabel}>Check-in</span>
              <span style={styles.dateValue}>{new Date(bookingDetails.checkIn).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
            </div>
            <div style={styles.summaryDateArrow}>→</div>
            <div style={styles.summaryDateBlock}>
              <span style={styles.dateLabel}>Check-out</span>
              <span style={styles.dateValue}>{new Date(bookingDetails.checkOut).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
            </div>
          </div>
          
          <div style={styles.summaryPricing}>
            <div style={styles.summaryPriceRow}>
              <span>${bookingDetails.site.price} × {bookingDetails.nights} nights</span>
              <span>${bookingDetails.subtotal}</span>
            </div>
            <div style={styles.summaryPriceRow}>
              <span>Service fee</span>
              <span>${bookingDetails.serviceFee}</span>
            </div>
            <div style={styles.summaryPriceRow}>
              <span>Taxes</span>
              <span>${bookingDetails.taxes}</span>
            </div>
            <div style={styles.summaryDivider} />
            <div style={styles.summaryTotal}>
              <span>Total</span>
              <span>${bookingDetails.total}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Confirmation View Component
function ConfirmationView({ booking, onViewBookings, onNewSearch }) {
  return (
    <div style={styles.confirmationView} className="fade-in">
      <div style={styles.confirmationContent}>
        <div style={styles.confirmationIcon}>
          <Icons.Check />
        </div>
        <h1 style={styles.confirmationTitle}>Booking Confirmed!</h1>
        <p style={styles.confirmationSubtitle}>
          Your reservation at {booking.campground.name} is all set.
        </p>
        
        <div style={styles.confirmationCard}>
          <div style={styles.confirmationHeader}>
            <span style={styles.confirmationId}>Confirmation #{booking.id}</span>
          </div>
          <div style={styles.confirmationDetails}>
            <img src={booking.campground.image} alt="" style={styles.confirmationImage} />
            <div style={styles.confirmationInfo}>
              <h3>{booking.campground.name}</h3>
              <p>{booking.campground.location}</p>
              <div style={styles.confirmationMeta}>
                <span>Site {booking.site.name}</span>
                <span>•</span>
                <span>{booking.nights} nights</span>
                <span>•</span>
                <span>{booking.guests} guests</span>
              </div>
              <div style={styles.confirmationDates}>
                {new Date(booking.checkIn).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(booking.checkOut).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </div>
            </div>
          </div>
        </div>
        
        <div style={styles.confirmationActions}>
          <button style={styles.secondaryButton} onClick={onViewBookings}>
            View My Bookings
          </button>
          <button style={styles.primaryButton} onClick={onNewSearch}>
            Book Another Trip
          </button>
        </div>
      </div>
    </div>
  );
}

// Account View Component
function AccountView({ user, bookings, onLogout, onBack }) {
  return (
    <div style={styles.accountView} className="fade-in">
      <button style={styles.backButton} onClick={onBack}>
        <Icons.ChevronLeft />
        <span>Back to search</span>
      </button>
      
      <div style={styles.accountContent}>
        <div style={styles.accountHeader}>
          <div style={styles.accountAvatar}>
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div style={styles.accountInfo}>
            <h1 style={styles.accountName}>{user.name}</h1>
            <p style={styles.accountEmail}>{user.email}</p>
          </div>
          <button style={styles.logoutButton} onClick={onLogout}>
            Sign Out
          </button>
        </div>
        
        <div style={styles.bookingsSection}>
          <h2 style={styles.bookingsTitle}>Your Bookings</h2>
          
          {bookings.length > 0 ? (
            <div style={styles.bookingsList}>
              {bookings.map((booking, index) => (
                <div key={booking.id} style={{...styles.bookingCard, animationDelay: `${index * 0.1}s`}} className="fade-in">
                  <img src={booking.campground.image} alt="" style={styles.bookingImage} />
                  <div style={styles.bookingInfo}>
                    <div style={styles.bookingStatus}>
                      <span style={styles.statusBadge}>{booking.status}</span>
                      <span style={styles.bookingId}>#{booking.id}</span>
                    </div>
                    <h3 style={styles.bookingName}>{booking.campground.name}</h3>
                    <p style={styles.bookingLocation}>{booking.campground.location}</p>
                    <div style={styles.bookingMeta}>
                      <span>Site {booking.site.name}</span>
                      <span>•</span>
                      <span>{new Date(booking.checkIn).toLocaleDateString()} - {new Date(booking.checkOut).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div style={styles.bookingPrice}>
                    <span style={styles.bookingTotal}>${booking.total}</span>
                    <span style={styles.bookingNights}>{booking.nights} nights</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={styles.noBookings}>
              <Icons.Tent />
              <p>No bookings yet. Time to plan your next adventure!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Auth Modal Component
function AuthModal({ mode, setMode, onClose, onAuth }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  
  const handleSubmit = (e) => {
    e.preventDefault();
    onAuth(email, password, name);
  };
  
  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()} className="slide-up">
        <button style={styles.modalClose} onClick={onClose}>
          <Icons.X />
        </button>
        
        <div style={styles.modalContent}>
          <h2 style={styles.modalTitle}>
            {mode === 'login' ? 'Welcome back' : 'Create account'}
          </h2>
          <p style={styles.modalSubtitle}>
            {mode === 'login' 
              ? 'Sign in to manage your bookings' 
              : 'Join CampSite to start booking'}
          </p>
          
          <form onSubmit={handleSubmit} style={styles.authForm}>
            {mode === 'signup' && (
              <div style={styles.formField}>
                <label style={styles.formLabel}>Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={styles.formInput}
                  placeholder="Your name"
                  required
                />
              </div>
            )}
            <div style={styles.formField}>
              <label style={styles.formLabel}>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={styles.formInput}
                placeholder="you@example.com"
                required
              />
            </div>
            <div style={styles.formField}>
              <label style={styles.formLabel}>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={styles.formInput}
                placeholder="••••••••"
                required
              />
            </div>
            
            <button type="submit" style={styles.authSubmitButton}>
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
          
          <div style={styles.authSwitch}>
            {mode === 'login' ? (
              <p>Don't have an account? <button style={styles.switchButton} onClick={() => setMode('signup')}>Sign up</button></p>
            ) : (
              <p>Already have an account? <button style={styles.switchButton} onClick={() => setMode('login')}>Sign in</button></p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Styles
const styles = {
  app: {
    minHeight: '100vh',
    background: '#faf9f7'
  },
  
  // Header
  header: {
    position: 'sticky',
    top: 0,
    background: 'rgba(250, 249, 247, 0.95)',
    backdropFilter: 'blur(10px)',
    borderBottom: '1px solid #e8e5e1',
    zIndex: 100
  },
  headerContent: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '16px 24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    cursor: 'pointer'
  },
  logoIcon: {
    fontSize: '28px'
  },
  logoText: {
    fontFamily: "'Fraunces', serif",
    fontSize: '24px',
    fontWeight: 600,
    color: '#1a1a1a'
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  },
  userButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '8px 16px 8px 8px',
    background: '#fff',
    border: '1px solid #e8e5e1',
    borderRadius: '100px',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  userAvatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #0d9488 0%, #059669 100%)',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 600,
    fontSize: '14px'
  },
  userName: {
    fontWeight: 500,
    color: '#1a1a1a'
  },
  authButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 20px',
    background: '#1a1a1a',
    color: '#fff',
    border: 'none',
    borderRadius: '100px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  
  main: {
    minHeight: 'calc(100vh - 73px)'
  },
  
  // Search View
  searchView: {
    maxWidth: '1400px',
    margin: '0 auto'
  },
  heroSection: {
    padding: '60px 24px 40px',
    background: 'linear-gradient(180deg, #f0ebe5 0%, #faf9f7 100%)'
  },
  heroContent: {
    maxWidth: '800px',
    margin: '0 auto',
    textAlign: 'center'
  },
  heroTitle: {
    fontFamily: "'Fraunces', serif",
    fontSize: 'clamp(36px, 6vw, 56px)',
    fontWeight: 600,
    lineHeight: 1.1,
    color: '#1a1a1a',
    marginBottom: '16px'
  },
  heroAccent: {
    color: '#0d9488'
  },
  heroSubtitle: {
    fontSize: '18px',
    color: '#64748b',
    marginBottom: '32px'
  },
  searchBar: {
    display: 'flex',
    alignItems: 'center',
    background: '#fff',
    borderRadius: '100px',
    padding: '8px',
    boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
    border: '1px solid #e8e5e1'
  },
  searchField: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '8px 16px',
    flex: 1,
    color: '#64748b'
  },
  searchInput: {
    border: 'none',
    outline: 'none',
    background: 'transparent',
    fontSize: '15px',
    width: '100%',
    color: '#1a1a1a'
  },
  searchSelect: {
    border: 'none',
    outline: 'none',
    background: 'transparent',
    fontSize: '15px',
    color: '#1a1a1a',
    cursor: 'pointer'
  },
  searchDivider: {
    width: '1px',
    height: '24px',
    background: '#e8e5e1'
  },
  searchButton: {
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    background: '#0d9488',
    color: '#fff',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    flexShrink: 0
  },
  
  // Filters
  filtersSection: {
    padding: '0 24px',
    borderBottom: '1px solid #e8e5e1'
  },
  filtersBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 0',
    gap: '16px',
    overflowX: 'auto'
  },
  typeFilters: {
    display: 'flex',
    gap: '8px'
  },
  typeFilter: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 16px',
    background: '#fff',
    border: '1px solid #e8e5e1',
    borderRadius: '100px',
    fontSize: '14px',
    fontWeight: 500,
    color: '#64748b',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    whiteSpace: 'nowrap'
  },
  typeFilterActive: {
    background: '#1a1a1a',
    borderColor: '#1a1a1a',
    color: '#fff'
  },
  filterToggle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 16px',
    background: '#fff',
    border: '1px solid #e8e5e1',
    borderRadius: '100px',
    fontSize: '14px',
    fontWeight: 500,
    color: '#1a1a1a',
    cursor: 'pointer'
  },
  filterBadge: {
    background: '#0d9488',
    color: '#fff',
    fontSize: '12px',
    fontWeight: 600,
    padding: '2px 8px',
    borderRadius: '100px'
  },
  expandedFilters: {
    padding: '24px 0',
    borderTop: '1px solid #e8e5e1'
  },
  filterGroup: {
    marginBottom: '24px'
  },
  filterLabel: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#1a1a1a',
    marginBottom: '12px'
  },
  priceRange: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  },
  rangeInput: {
    flex: 1,
    height: '4px',
    borderRadius: '2px',
    appearance: 'none',
    background: '#e8e5e1',
    cursor: 'pointer'
  },
  priceLabel: {
    fontSize: '14px',
    fontWeight: 500,
    color: '#0d9488',
    minWidth: '100px'
  },
  amenitiesGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px'
  },
  amenityChip: {
    padding: '8px 16px',
    background: '#fff',
    border: '1px solid #e8e5e1',
    borderRadius: '100px',
    fontSize: '14px',
    color: '#64748b',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  amenityChipActive: {
    background: '#0d9488',
    borderColor: '#0d9488',
    color: '#fff'
  },
  
  // Results
  resultsSection: {
    padding: '32px 24px'
  },
  resultsHeader: {
    marginBottom: '24px'
  },
  resultsTitle: {
    fontFamily: "'Fraunces', serif",
    fontSize: '24px',
    fontWeight: 600,
    color: '#1a1a1a'
  },
  resultsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
    gap: '24px'
  },
  noResults: {
    textAlign: 'center',
    padding: '60px 20px',
    color: '#64748b'
  },
  
  // Card
  card: {
    background: '#fff',
    borderRadius: '20px',
    overflow: 'hidden',
    border: '1px solid #e8e5e1',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    opacity: 0
  },
  cardImage: {
    position: 'relative',
    height: '220px',
    overflow: 'hidden'
  },
  cardImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.4s ease'
  },
  cardBadge: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '6px 10px',
    background: 'rgba(255,255,255,0.95)',
    borderRadius: '100px',
    fontSize: '13px',
    fontWeight: 600,
    color: '#1a1a1a'
  },
  cardContent: {
    padding: '20px'
  },
  cardHeader: {
    marginBottom: '12px'
  },
  cardTitle: {
    fontFamily: "'Fraunces', serif",
    fontSize: '20px',
    fontWeight: 600,
    color: '#1a1a1a',
    marginBottom: '4px'
  },
  cardLocation: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '14px',
    color: '#64748b'
  },
  cardDescription: {
    fontSize: '14px',
    color: '#64748b',
    lineHeight: 1.5,
    marginBottom: '12px',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden'
  },
  cardAmenities: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    marginBottom: '16px'
  },
  cardAmenity: {
    padding: '4px 10px',
    background: '#f0ebe5',
    borderRadius: '100px',
    fontSize: '12px',
    color: '#64748b'
  },
  cardAmenityMore: {
    padding: '4px 10px',
    background: '#e8e5e1',
    borderRadius: '100px',
    fontSize: '12px',
    color: '#64748b',
    fontWeight: 500
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '12px',
    borderTop: '1px solid #f0ebe5'
  },
  cardPrice: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '2px'
  },
  priceAmount: {
    fontSize: '20px',
    fontWeight: 600,
    color: '#1a1a1a'
  },
  priceUnit: {
    fontSize: '14px',
    color: '#64748b'
  },
  cardReviews: {
    fontSize: '13px',
    color: '#94a3b8'
  },
  
  // Map View
  mapView: {
    minHeight: 'calc(100vh - 73px)',
    display: 'flex',
    flexDirection: 'column'
  },
  mapHeader: {
    padding: '24px',
    borderBottom: '1px solid #e8e5e1',
    background: '#fff'
  },
  backButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '8px 0',
    background: 'none',
    border: 'none',
    fontSize: '14px',
    color: '#64748b',
    cursor: 'pointer',
    marginBottom: '12px'
  },
  mapHeaderInfo: {},
  mapTitle: {
    fontFamily: "'Fraunces', serif",
    fontSize: '28px',
    fontWeight: 600,
    color: '#1a1a1a',
    marginBottom: '4px'
  },
  mapSubtitle: {
    fontSize: '15px',
    color: '#64748b'
  },
  mapContent: {
    display: 'flex',
    flex: 1,
    overflow: 'hidden'
  },
  campgroundMap: {
    flex: 1,
    padding: '24px',
    background: '#f0ebe5',
    overflow: 'auto'
  },
  mapLegend: {
    background: '#fff',
    borderRadius: '16px',
    padding: '20px',
    marginBottom: '24px'
  },
  legendTitle: {
    fontFamily: "'Fraunces', serif",
    fontSize: '18px',
    fontWeight: 600,
    marginBottom: '16px'
  },
  legendItems: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginBottom: '16px'
  },
  legendItem: {
    padding: '8px 16px',
    background: '#f0ebe5',
    border: 'none',
    borderRadius: '100px',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  legendStatus: {
    display: 'flex',
    gap: '16px',
    fontSize: '13px',
    color: '#64748b'
  },
  legendAvailable: {
    color: '#059669'
  },
  legendUnavailable: {
    color: '#94a3b8'
  },
  hookupLegend: {
    display: 'flex',
    gap: '12px',
    marginTop: '8px',
    paddingTop: '8px',
    borderTop: '1px solid #e8e5e1'
  },
  hookupLegendItem: {
    fontSize: '11px',
    color: '#64748b'
  },
  siteMapContainer: {
    position: 'relative',
    background: 'linear-gradient(180deg, #d4e8d1 0%, #b8d4b0 100%)',
    borderRadius: '20px',
    padding: '40px',
    minHeight: '500px'
  },
  mapDecorations: {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none'
  },
  roadHorizontal: {
    position: 'absolute',
    top: '50%',
    left: '5%',
    right: '5%',
    height: '20px',
    background: '#a8a29e',
    borderRadius: '2px',
    opacity: 0.4
  },
  roadVertical: {
    position: 'absolute',
    top: '10%',
    bottom: '10%',
    left: '50%',
    width: '16px',
    background: '#a8a29e',
    borderRadius: '2px',
    opacity: 0.4
  },
  facilityMarker: {
    position: 'absolute',
    top: '70%',
    left: '15%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
    fontSize: '24px'
  },
  facilityLabel: {
    fontSize: '11px',
    fontWeight: 500,
    color: '#64748b',
    background: 'rgba(255,255,255,0.8)',
    padding: '2px 6px',
    borderRadius: '4px'
  },
  siteGrid: {
    position: 'relative',
    zIndex: 1
  },
  siteRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '16px'
  },
  rowLabel: {
    width: '60px',
    fontSize: '12px',
    fontWeight: 600,
    color: '#64748b'
  },
  sitesInRow: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap'
  },
  siteMarker: {
    position: 'relative',
    width: '72px',
    height: '72px',
    borderRadius: '12px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    border: '2px solid transparent'
  },
  siteAvailable: {
    background: '#fff',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
  },
  siteUnavailable: {
    background: '#e8e5e1',
    opacity: 0.6,
    cursor: 'not-allowed'
  },
  siteSelected: {
    background: 'var(--site-color)',
    borderColor: '#1a1a1a',
    transform: 'scale(1.1)',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
  },
  siteName: {
    fontSize: '11px',
    fontWeight: 600,
    color: '#64748b'
  },
  siteIcon: {
    color: 'var(--site-color)'
  },
  hookupIndicators: {
    position: 'absolute',
    bottom: '2px',
    right: '2px',
    display: 'flex',
    gap: '1px',
    fontSize: '8px'
  },
  hookupDot: {
    fontSize: '8px',
    lineHeight: 1
  },
  
  // Site Panel
  sitePanel: {
    width: '380px',
    background: '#fff',
    borderLeft: '1px solid #e8e5e1',
    padding: '24px',
    overflow: 'auto'
  },
  selectedSiteInfo: {},
  siteTypeHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '24px'
  },
  siteTypeBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 16px',
    borderRadius: '100px',
    color: '#fff',
    fontSize: '14px',
    fontWeight: 500
  },
  siteLargeNumber: {
    fontFamily: "'Fraunces', serif",
    fontSize: '36px',
    fontWeight: 600,
    color: '#1a1a1a'
  },
  siteDetails: {
    marginBottom: '24px'
  },
  siteAmenitiesRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginBottom: '20px',
    paddingBottom: '16px',
    borderBottom: '1px solid #f0ebe5'
  },
  siteAmenityChip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '6px 12px',
    background: '#f0fdf4',
    border: '1px solid #bbf7d0',
    borderRadius: '100px',
    fontSize: '12px',
    fontWeight: 500,
    color: '#15803d'
  },
  siteDetail: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '12px 0',
    borderBottom: '1px solid #f0ebe5'
  },
  detailLabel: {
    color: '#64748b',
    fontSize: '14px'
  },
  detailValue: {
    fontWeight: 500,
    color: '#1a1a1a',
    fontSize: '14px'
  },
  priceSummary: {
    background: '#f8f7f5',
    borderRadius: '16px',
    padding: '20px',
    marginBottom: '20px'
  },
  priceRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '14px',
    color: '#64748b',
    marginBottom: '8px'
  },
  priceDivider: {
    height: '1px',
    background: '#e8e5e1',
    margin: '12px 0'
  },
  priceTotal: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '16px',
    fontWeight: 600,
    color: '#1a1a1a'
  },
  reserveButton: {
    width: '100%',
    padding: '16px',
    background: '#0d9488',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  noSiteSelected: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 20px',
    color: '#94a3b8',
    textAlign: 'center',
    gap: '12px'
  },
  amenitiesPanel: {
    marginTop: '24px',
    paddingTop: '24px',
    borderTop: '1px solid #e8e5e1'
  },
  amenitiesPanelTitle: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#1a1a1a',
    marginBottom: '12px'
  },
  amenitiesList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px'
  },
  amenityTag: {
    padding: '6px 12px',
    background: '#f0ebe5',
    borderRadius: '100px',
    fontSize: '13px',
    color: '#64748b'
  },
  
  // Checkout
  checkoutView: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '24px'
  },
  checkoutContent: {
    display: 'grid',
    gridTemplateColumns: '1fr 400px',
    gap: '40px',
    marginTop: '24px'
  },
  checkoutForm: {
    background: '#fff',
    borderRadius: '20px',
    padding: '32px',
    border: '1px solid #e8e5e1'
  },
  checkoutTitle: {
    fontFamily: "'Fraunces', serif",
    fontSize: '28px',
    fontWeight: 600,
    marginBottom: '32px'
  },
  formSection: {
    marginBottom: '32px'
  },
  formSectionTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '16px',
    fontWeight: 600,
    color: '#1a1a1a',
    marginBottom: '16px'
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px'
  },
  formField: {
    marginBottom: '16px'
  },
  formLabel: {
    display: 'block',
    fontSize: '14px',
    fontWeight: 500,
    color: '#64748b',
    marginBottom: '8px'
  },
  formInput: {
    width: '100%',
    padding: '14px 16px',
    border: '1px solid #e8e5e1',
    borderRadius: '12px',
    fontSize: '15px',
    outline: 'none',
    transition: 'border-color 0.2s ease'
  },
  secureNote: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '13px',
    color: '#64748b',
    marginTop: '8px'
  },
  payButton: {
    width: '100%',
    padding: '18px',
    background: '#0d9488',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  payButtonProcessing: {
    background: '#94a3b8',
    cursor: 'wait'
  },
  
  // Booking Summary
  bookingSummary: {
    position: 'sticky',
    top: '100px'
  },
  summaryCard: {
    background: '#fff',
    borderRadius: '20px',
    overflow: 'hidden',
    border: '1px solid #e8e5e1',
    marginBottom: '20px'
  },
  summaryImage: {
    width: '100%',
    height: '160px',
    objectFit: 'cover'
  },
  summaryInfo: {
    padding: '20px'
  },
  summaryTitle: {
    fontFamily: "'Fraunces', serif",
    fontSize: '18px',
    fontWeight: 600,
    marginBottom: '4px'
  },
  summaryLocation: {
    fontSize: '14px',
    color: '#64748b',
    marginBottom: '12px'
  },
  summaryBadge: {
    display: 'inline-block',
    padding: '6px 12px',
    background: '#f0ebe5',
    borderRadius: '100px',
    fontSize: '13px',
    fontWeight: 500
  },
  summaryDates: {
    display: 'flex',
    alignItems: 'center',
    background: '#fff',
    borderRadius: '16px',
    padding: '20px',
    border: '1px solid #e8e5e1',
    marginBottom: '20px'
  },
  summaryDateBlock: {
    flex: 1,
    textAlign: 'center'
  },
  dateLabel: {
    display: 'block',
    fontSize: '12px',
    color: '#94a3b8',
    marginBottom: '4px'
  },
  dateValue: {
    fontWeight: 600,
    color: '#1a1a1a'
  },
  summaryDateArrow: {
    color: '#94a3b8',
    fontSize: '20px'
  },
  summaryPricing: {
    background: '#fff',
    borderRadius: '16px',
    padding: '20px',
    border: '1px solid #e8e5e1'
  },
  summaryPriceRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '14px',
    color: '#64748b',
    marginBottom: '12px'
  },
  summaryDivider: {
    height: '1px',
    background: '#e8e5e1',
    margin: '16px 0'
  },
  summaryTotal: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '18px',
    fontWeight: 600,
    color: '#1a1a1a'
  },
  
  // Confirmation
  confirmationView: {
    minHeight: 'calc(100vh - 73px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 24px'
  },
  confirmationContent: {
    maxWidth: '500px',
    textAlign: 'center'
  },
  confirmationIcon: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #0d9488 0%, #059669 100%)',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 24px'
  },
  confirmationTitle: {
    fontFamily: "'Fraunces', serif",
    fontSize: '32px',
    fontWeight: 600,
    marginBottom: '12px'
  },
  confirmationSubtitle: {
    fontSize: '16px',
    color: '#64748b',
    marginBottom: '32px'
  },
  confirmationCard: {
    background: '#fff',
    borderRadius: '20px',
    overflow: 'hidden',
    border: '1px solid #e8e5e1',
    textAlign: 'left',
    marginBottom: '24px'
  },
  confirmationHeader: {
    padding: '16px 20px',
    background: '#f8f7f5',
    borderBottom: '1px solid #e8e5e1'
  },
  confirmationId: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#0d9488'
  },
  confirmationDetails: {
    display: 'flex',
    gap: '16px',
    padding: '20px'
  },
  confirmationImage: {
    width: '100px',
    height: '100px',
    borderRadius: '12px',
    objectFit: 'cover'
  },
  confirmationInfo: {
    flex: 1
  },
  confirmationMeta: {
    display: 'flex',
    gap: '8px',
    fontSize: '13px',
    color: '#64748b',
    margin: '8px 0'
  },
  confirmationDates: {
    fontSize: '14px',
    fontWeight: 500,
    color: '#0d9488'
  },
  confirmationActions: {
    display: 'flex',
    gap: '12px'
  },
  primaryButton: {
    flex: 1,
    padding: '14px 24px',
    background: '#0d9488',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    fontSize: '15px',
    fontWeight: 600,
    cursor: 'pointer'
  },
  secondaryButton: {
    flex: 1,
    padding: '14px 24px',
    background: '#fff',
    color: '#1a1a1a',
    border: '1px solid #e8e5e1',
    borderRadius: '12px',
    fontSize: '15px',
    fontWeight: 600,
    cursor: 'pointer'
  },
  
  // Account
  accountView: {
    maxWidth: '900px',
    margin: '0 auto',
    padding: '24px'
  },
  accountContent: {
    marginTop: '24px'
  },
  accountHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    padding: '32px',
    background: '#fff',
    borderRadius: '20px',
    border: '1px solid #e8e5e1',
    marginBottom: '32px'
  },
  accountAvatar: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #0d9488 0%, #059669 100%)',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '32px',
    fontWeight: 600
  },
  accountInfo: {
    flex: 1
  },
  accountName: {
    fontFamily: "'Fraunces', serif",
    fontSize: '24px',
    fontWeight: 600,
    marginBottom: '4px'
  },
  accountEmail: {
    color: '#64748b'
  },
  logoutButton: {
    padding: '10px 20px',
    background: '#fff',
    border: '1px solid #e8e5e1',
    borderRadius: '100px',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer'
  },
  bookingsSection: {},
  bookingsTitle: {
    fontFamily: "'Fraunces', serif",
    fontSize: '20px',
    fontWeight: 600,
    marginBottom: '20px'
  },
  bookingsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  bookingCard: {
    display: 'flex',
    gap: '20px',
    padding: '20px',
    background: '#fff',
    borderRadius: '16px',
    border: '1px solid #e8e5e1'
  },
  bookingImage: {
    width: '120px',
    height: '90px',
    borderRadius: '12px',
    objectFit: 'cover'
  },
  bookingInfo: {
    flex: 1
  },
  bookingStatus: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '8px'
  },
  statusBadge: {
    padding: '4px 10px',
    background: '#d1fae5',
    color: '#059669',
    borderRadius: '100px',
    fontSize: '12px',
    fontWeight: 600,
    textTransform: 'capitalize'
  },
  bookingId: {
    fontSize: '12px',
    color: '#94a3b8'
  },
  bookingName: {
    fontSize: '16px',
    fontWeight: 600,
    marginBottom: '2px'
  },
  bookingLocation: {
    fontSize: '14px',
    color: '#64748b',
    marginBottom: '8px'
  },
  bookingMeta: {
    display: 'flex',
    gap: '8px',
    fontSize: '13px',
    color: '#94a3b8'
  },
  bookingPrice: {
    textAlign: 'right'
  },
  bookingTotal: {
    display: 'block',
    fontSize: '18px',
    fontWeight: 600,
    marginBottom: '4px'
  },
  bookingNights: {
    fontSize: '13px',
    color: '#94a3b8'
  },
  noBookings: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
    padding: '60px',
    background: '#fff',
    borderRadius: '20px',
    border: '1px solid #e8e5e1',
    color: '#94a3b8',
    textAlign: 'center'
  },
  
  // Auth Modal
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '24px'
  },
  modal: {
    position: 'relative',
    background: '#fff',
    borderRadius: '24px',
    width: '100%',
    maxWidth: '420px',
    padding: '40px'
  },
  modalClose: {
    position: 'absolute',
    top: '16px',
    right: '16px',
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    background: '#f8f7f5',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    color: '#64748b'
  },
  modalContent: {},
  modalTitle: {
    fontFamily: "'Fraunces', serif",
    fontSize: '28px',
    fontWeight: 600,
    marginBottom: '8px'
  },
  modalSubtitle: {
    color: '#64748b',
    marginBottom: '32px'
  },
  authForm: {},
  authSubmitButton: {
    width: '100%',
    padding: '16px',
    background: '#0d9488',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: 600,
    cursor: 'pointer',
    marginTop: '8px'
  },
  authSwitch: {
    textAlign: 'center',
    marginTop: '24px',
    fontSize: '14px',
    color: '#64748b'
  },
  switchButton: {
    background: 'none',
    border: 'none',
    color: '#0d9488',
    fontWeight: 600,
    cursor: 'pointer'
  }
};
