import React from "react";
import BookingSidebar from "../../components/bookings/BookingSidebar";
import "./HomePage.css";

function HomePage({ onNavigate }) {
  return (
    <div className="home-layout">
      <BookingSidebar activePage="Bookings" onNavigate={onNavigate} />

      <main className="home-main">
        <h1>Good afternoon, Aanya</h1>
        <p>Here's what's happening with your page today.</p>

        <div className="home-stats">
          <div className="home-skeleton-card"></div>
          <div className="home-skeleton-card"></div>
          <div className="home-skeleton-card"></div>
          <div className="home-skeleton-card"></div>
        </div>

        <div className="home-content-grid">
          <div className="home-skeleton-panel"></div>
          <div className="home-skeleton-panel"></div>
        </div>
      </main>
    </div>
  );
}

export default HomePage;
