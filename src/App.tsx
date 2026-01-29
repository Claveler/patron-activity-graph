import { useMemo } from 'react';
import { PatronActivityGraph } from './components/PatronActivityGraph';
import { generateSampleActivities } from './data/sampleData';
import './App.css';

function App() {
  const activities = useMemo(() => generateSampleActivities(), []);

  return (
    <div className="app">
      {/* Simulated Patron Profile Summary Section */}
      <div className="patron-card">
        <div className="patron-header">
          <div className="patron-avatar">
            <span>AO</span>
          </div>
          <div className="patron-info">
            <h1 className="patron-name">Aisha Okonkwo</h1>
            <div className="patron-meta">
              <span className="patron-badge donor">Donor</span>
              <span className="patron-id">Id: 8416273</span>
            </div>
            <p className="patron-owner">
              Owned by <a href="#">Lucas Fernández</a>
            </p>
          </div>
          <div className="patron-details">
            <div className="detail-item">
              <span className="detail-icon">📧</span>
              <span>aisha.okonkwo@example.com</span>
            </div>
            <div className="detail-item">
              <span className="detail-icon">📱</span>
              <span>+44 20 7946 0958</span>
            </div>
          </div>
          <div className="patron-membership">
            <div className="membership-badge">Founding Member</div>
            <div className="membership-since">Member since 01/31/2025</div>
            <div className="membership-renewal">183 days to renewal</div>
          </div>
        </div>

        <div className="tabs">
          <button className="tab active">Summary</button>
          <button className="tab">Memberships</button>
          <button className="tab">Profile</button>
          <button className="tab">Timeline</button>
          <button className="tab">Relationships</button>
        </div>

        <div className="summary-content">
          <div className="summary-section">
            <h3 className="section-title">Summary</h3>
            <p className="summary-text">
              High-value patron with consistent engagement across multiple touchpoints. 
              Strong attendance record and regular donor.
            </p>
          </div>

          {/* The Activity Graph Component */}
          <div className="activity-section">
            <PatronActivityGraph activities={activities} />
          </div>

          <div className="recent-activity-section">
            <div className="section-header">
              <h3 className="section-title">Recent activity</h3>
              <button className="add-activity-btn">Add activity</button>
            </div>
            <div className="activity-list">
              <div className="activity-item">
                <span className="activity-icon">📞</span>
                <div className="activity-details">
                  <strong>Phone call</strong>
                  <p>Follow-up call regarding sponsorship</p>
                </div>
                <span className="activity-date">01/02/2025 - 3:30 PM</span>
              </div>
              <div className="activity-item">
                <span className="activity-icon">🎫</span>
                <div className="activity-details">
                  <strong>Purchase</strong>
                  <p>VIP Ticket Purchase</p>
                </div>
                <span className="activity-date">01/01/2025 - 7:45 PM</span>
              </div>
              <div className="activity-item">
                <span className="activity-icon">💝</span>
                <div className="activity-details">
                  <strong>Donation</strong>
                  <p>Annual Campaign Donation</p>
                </div>
                <span className="activity-date">12/28/2024 - 11:00 AM</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
