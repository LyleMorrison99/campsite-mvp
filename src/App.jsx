import React from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import BookerApp from './pages/Booker'
import OperatorDashboard from './pages/Operator'

function LandingPage() {
  return (
    <div style={styles.landing}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Fraunces:wght@400;500;600&display=swap');
      `}</style>
      
      <div style={styles.hero}>
        <div style={styles.heroContent}>
          <div style={styles.logo}>
            <span style={styles.logoIcon}>⛺</span>
            <span style={styles.logoText}>CampSite</span>
          </div>
          
          <h1 style={styles.headline}>
            The Complete Platform for<br />
            <span style={styles.highlight}>Outdoor Hospitality</span>
          </h1>
          
          <p style={styles.subheadline}>
            Manage your RV resort, campground, or glamping destination with ease. 
            Give your guests a seamless booking experience.
          </p>
          
          <div style={styles.cards}>
            <Link to="/book" style={styles.card}>
              <div style={styles.cardIcon}>🏕️</div>
              <h2 style={styles.cardTitle}>Book a Stay</h2>
              <p style={styles.cardDesc}>
                Browse campgrounds, view site maps, and reserve your perfect spot.
              </p>
              <span style={styles.cardLink}>
                Explore Campgrounds →
              </span>
            </Link>
            
            <Link to="/operator" style={styles.card}>
              <div style={styles.cardIcon}>📊</div>
              <h2 style={styles.cardTitle}>Operator Dashboard</h2>
              <p style={styles.cardDesc}>
                Manage sites, bookings, pricing, and view occupancy analytics.
              </p>
              <span style={styles.cardLink}>
                Go to Dashboard →
              </span>
            </Link>
          </div>
        </div>
        
        <div style={styles.features}>
          <div style={styles.feature}>
            <span style={styles.featureIcon}>🗺️</span>
            <span style={styles.featureText}>Interactive Site Maps</span>
          </div>
          <div style={styles.feature}>
            <span style={styles.featureIcon}>📅</span>
            <span style={styles.featureText}>Real-time Availability</span>
          </div>
          <div style={styles.feature}>
            <span style={styles.featureIcon}>💰</span>
            <span style={styles.featureText}>Dynamic Pricing</span>
          </div>
          <div style={styles.feature}>
            <span style={styles.featureIcon}>📈</span>
            <span style={styles.featureText}>Occupancy Analytics</span>
          </div>
        </div>
      </div>
      
      <footer style={styles.footer}>
        <p>CampSite MVP Demo • Built for testing</p>
      </footer>
    </div>
  )
}

const styles = {
  landing: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #faf9f7 0%, #f0ebe5 100%)',
    fontFamily: "'DM Sans', sans-serif"
  },
  hero: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '60px 24px'
  },
  heroContent: {
    textAlign: 'center',
    marginBottom: '60px'
  },
  logo: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '40px'
  },
  logoIcon: {
    fontSize: '48px'
  },
  logoText: {
    fontFamily: "'Fraunces', serif",
    fontSize: '42px',
    fontWeight: 600,
    color: '#1a1a1a'
  },
  headline: {
    fontFamily: "'Fraunces', serif",
    fontSize: '48px',
    fontWeight: 600,
    color: '#1a1a1a',
    lineHeight: 1.2,
    marginBottom: '24px'
  },
  highlight: {
    color: '#0d9488'
  },
  subheadline: {
    fontSize: '20px',
    color: '#64748b',
    maxWidth: '600px',
    margin: '0 auto 48px'
  },
  cards: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '24px',
    maxWidth: '800px',
    margin: '0 auto'
  },
  card: {
    background: '#fff',
    borderRadius: '20px',
    padding: '32px',
    textAlign: 'left',
    textDecoration: 'none',
    color: 'inherit',
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    cursor: 'pointer',
    border: '1px solid #e8e5e1'
  },
  cardIcon: {
    fontSize: '48px',
    marginBottom: '16px'
  },
  cardTitle: {
    fontFamily: "'Fraunces', serif",
    fontSize: '24px',
    fontWeight: 600,
    color: '#1a1a1a',
    marginBottom: '12px'
  },
  cardDesc: {
    fontSize: '15px',
    color: '#64748b',
    lineHeight: 1.6,
    marginBottom: '16px'
  },
  cardLink: {
    fontSize: '15px',
    fontWeight: 600,
    color: '#0d9488'
  },
  features: {
    display: 'flex',
    justifyContent: 'center',
    gap: '32px',
    flexWrap: 'wrap'
  },
  feature: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 20px',
    background: 'rgba(255,255,255,0.8)',
    borderRadius: '100px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
  },
  featureIcon: {
    fontSize: '20px'
  },
  featureText: {
    fontSize: '14px',
    fontWeight: 500,
    color: '#1a1a1a'
  },
  footer: {
    textAlign: 'center',
    padding: '24px',
    color: '#94a3b8',
    fontSize: '14px'
  }
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/book/*" element={<BookerApp />} />
      <Route path="/operator/*" element={<OperatorDashboard />} />
    </Routes>
  )
}
