import { useState, useEffect } from "react";
import {
  CalendarDays,
  Video,
  Phone,
  Users,
  Clock,
  MoreHorizontal,
  ChevronRight,
  TrendingUp,
  Sparkles,
  MessageCircle,
  CreditCard,
  Bell,
  Radio,
  Wallet,
  Handshake,
} from "lucide-react";

import BookingSidebar from "../../components/bookings/BookingSidebar";
import AvailabilityPage from "./AvailabilityPage";
import "./BookingsPage.css";

const initialRequests = [
  {
    id: 1,
    name: "Priya Sharma",
    username: "@priya.wellness",
    type: "Video",
    duration: "30 min",
    date: "Thu, Oct 8",
    time: "4:00 – 4:30 PM",
    price: "₹1,500",
    initials: "P",
    color: "pink",
    status: "Pending",
    note: "First-time booking",
    response: "Respond in 22h",
    conflict:
      "1 other request for this time · the first one you accept gets the slot",
  },
  {
    id: 2,
    name: "Rohan Mehta",
    username: "@rohan.lifts",
    type: "Voice",
    duration: "15 min",
    date: "Fri, Oct 9",
    time: "11:00 – 11:15 AM",
    price: "₹800",
    initials: "R",
    color: "blue",
    status: "Pending",
    note: "Booked 2 calls before",
    response: "Respond in 40h",
    message: "Quick fitness Q&A, following up on your last reel.",
  },
];

function BookingsPage({
  onNavigate,
  initialScreen = "intro",
  onJoinCall,
  onSetupComplete,
}) {
  const [screen, setScreen] = useState(initialScreen);
  const [showLobby, setShowLobby] = useState(false);
  const [requests, setRequests] = useState(initialRequests);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showDecline, setShowDecline] = useState(false);
  const [toast, setToast] = useState("");

  const [activeMoreMenu, setActiveMoreMenu] = useState(null);

  const [showCancelAll, setShowCancelAll] = useState(false);
  const [showCancelSingle, setShowCancelSingle] = useState(false);
  const [kabirCallCancelled, setKabirCallCancelled] = useState(false);
  const [callsCancelled, setCallsCancelled] = useState(false);

  const callStartTime = new Date();
  callStartTime.setHours(16, 0, 0, 0);

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const minutesUntilCall = Math.ceil(
    (callStartTime.getTime() - currentTime.getTime()) / 60000,
  );

  const isJoinWindowOpen = minutesUntilCall <= 10 && minutesUntilCall > 0;
  const isCallLiveNow = minutesUntilCall <= 0;

  const isCallLive = isCallLiveNow;

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast("");
      setUndoRequest(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  const [undoRequest, setUndoRequest] = useState(null);

  const [declineReason, setDeclineReason] = useState("I'm not available then");
  const [declineMessage, setDeclineMessage] = useState("");
  const [sendBookingLink, setSendBookingLink] = useState(true);

  const pendingRequests = requests.filter(
    (request) => request.status === "Pending",
  );

  const openAvailability = () => setScreen("availability");

  const acceptRequest = (id) => {
    setRequests((old) =>
      old.map((request) =>
        request.id === id ? { ...request, status: "Accepted" } : request,
      ),
    );
    setSelectedRequest(null);
    setToast("Booking request accepted");
  };

  const declineRequest = () => {
    if (!selectedRequest) return;

    const declined = selectedRequest;

    setRequests((old) =>
      old.map((request) =>
        request.id === declined.id
          ? { ...request, status: "Declined" }
          : request,
      ),
    );

    setUndoRequest(declined);
    setSelectedRequest(null);
    setShowDecline(false);

    setToast(
      `Request declined · ${declined.name.split(" ")[0]} is refunded ${declined.price}`,
    );
  };

  if (screen === "availability") {
    return (
      <div className="bookings-layout">
        <BookingSidebar activePage="Bookings" onNavigate={onNavigate} />
        <main className="bookings-main">
          <AvailabilityPage
            onBack={() => setScreen("intro")}
            onComplete={async () => {
              try {
                await onSetupComplete?.();
                setScreen("dashboard");
              } catch (error) {
                console.error("Failed to save booking setup:", error);
                alert("Unable to save your booking setup. Please try again.");
              }
            }}
          />
        </main>
      </div>
    );
  }

  if (screen === "dashboard") {
    return (
      <div className="bookings-layout">
        <BookingSidebar activePage="Bookings" onNavigate={onNavigate} />

        <main className="bookings-main c1-dashboard">
          <header className="c1-header">
            <div className="c1-header-left">
              <h1>Bookings</h1>
              <p>
                Manage 1:1 call requests from fans and brands, and your upcoming
                calls.
              </p>
            </div>

            <div className="c1-header-right">
              <button className="c1-manage-button" onClick={openAvailability}>
                <CalendarDays size={15} />
                Manage availability & Pricing
              </button>

              <button className="c1-schedule-button">
                <Handshake size={15} />
                Schedule a brand call
              </button>
            </div>
          </header>

          <div className="c1-header-subrow">
            <div className="c1-booking-tabs">
              <button>Brands</button>
              <button className="active">Fans</button>
            </div>

            <div className="c32-past-calls">
              <button>
                Past calls <ChevronRight size={14} />
              </button>
            </div>
          </div>

          <section className="c1-stats">
            <StatCard
              icon={<Radio size={17} />}
              label="Total live streams"
              value="1,000"
              detail="+12 from last week"
            />
            <StatCard
              icon={<Radio size={17} />}
              label="Total video calls"
              value="1,000"
              detail="+12 from last week"
            />
            <StatCard
              icon={<Radio size={17} />}
              label="Total audio calls"
              value="1,000"
              detail="+12 from last week"
            />
            <StatCard
              icon={<Radio size={17} />}
              label="Total bookings"
              value="1,000"
              detail="+12 from last week"
            />
          </section>

          <div className="c1-divider" />

          <div className="c1-dashboard-grid">
            <div className="c1-left-column">
              <div className="c1-section-heading">
                <strong>
                  NEEDS YOUR RESPONSE <span>{pendingRequests.length}</span>
                </strong>
                <small>
                  Unanswered requests expire after 48h, or 2h before the call
                </small>
              </div>

              {pendingRequests.map((request) => (
                <article className="c1-request-card" key={request.id}>
                  <div className={`c1-avatar ${request.color}`}>
                    {request.initials}
                  </div>

                  <div className="c1-request-content">
                    <div className="c1-request-top">
                      <div>
                        <strong>{request.name}</strong>
                        <span className="c1-request-type">
                          {request.type === "Video" ? (
                            <Video size={12} />
                          ) : (
                            <Phone size={12} />
                          )}
                          {request.type} · {request.duration}
                        </span>
                      </div>
                      <div className="c1-price-block">
                        <strong className="c1-price">{request.price}</strong>
                        <span className="c1-response-time">
                          <Clock size={11} />
                          {request.response}
                        </span>
                      </div>
                    </div>

                    <div className="c1-request-subtitle">
                      {request.username} · {request.note}
                    </div>

                    <div className="c1-request-date">
                      <CalendarDays size={12} />
                      {request.date} · {request.time}
                    </div>

                    {request.message && (
                      <p className="c1-request-message">"{request.message}"</p>
                    )}

                    {request.conflict && (
                      <div className="c1-conflict">
                        <Clock size={11} />
                        {request.conflict}
                      </div>
                    )}

                    <div className="c1-request-bottom">
                      <button
                        className="c1-text-button"
                        onClick={() => setSelectedRequest(request)}
                      >
                        View details <ChevronRight size={14} />
                      </button>

                      <div className="c1-request-actions">
                        <button
                          className="c1-decline-button"
                          onClick={() => {
                            setSelectedRequest(request);
                            setShowDecline(true);
                          }}
                        >
                          Decline
                        </button>
                        <button
                          className="c1-accept-button"
                          onClick={() => acceptRequest(request.id)}
                        >
                          Accept
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}

              {!callsCancelled && (
                <div className="c1-upcoming-section">
                  <div className="c1-section-heading c49-upcoming-heading">
                    <strong>
                      UPCOMING <span>{kabirCallCancelled ? 2 : 3}</span>
                    </strong>

                    <button
                      className="c49-cancel-all-button"
                      onClick={() => setShowCancelAll(true)}
                    >
                      Cancel all
                    </button>
                  </div>

                  <div className="c1-upcoming-list">
                    {!kabirCallCancelled && (
                      <div className="c1-upcoming-row">
                        <div className="c1-date-box dark">
                          <span>TODAY</span>
                          <strong>5</strong>
                        </div>

                        <div className="c1-upcoming-avatar">K</div>

                        <div className="c1-upcoming-info">
                          <strong>Kabir Singh</strong>
                          <span>
                            <Video size={14} strokeWidth={1.8} />
                            4:00 – 4:30 PM · Video · 30 min · ₹1,500
                          </span>
                        </div>

                        <div className="c50-live-status">
                          <span></span>
                          {isCallLiveNow
                            ? "Live"
                            : isJoinWindowOpen
                              ? `Starts in ${minutesUntilCall} min`
                              : "Upcoming"}
                        </div>

                        {isCallLiveNow || isJoinWindowOpen ? (
                          <button
                            className="c1-upcoming-join"
                            onClick={() => onJoinCall?.()}
                          >
                            <Video size={13} />
                            {isCallLiveNow ? "Join now" : "Join"}
                          </button>
                        ) : (
                          <span className="c1-upcoming-open-time">
                            Opens at 3:50 PM
                          </span>
                        )}

                        <button
                          className="c1-icon-button"
                          onClick={() =>
                            setActiveMoreMenu(activeMoreMenu === 1 ? null : 1)
                          }
                        >
                          <MoreHorizontal size={18} />
                        </button>
                        {activeMoreMenu === 1 && (
                          <div className="c49-more-menu">
                            <button onClick={() => setActiveMoreMenu(null)}>
                              View booking details
                            </button>

                            <button onClick={() => setActiveMoreMenu(null)}>
                              Message Kabir
                            </button>

                            <button
                              className="danger"
                              onClick={() => {
                                setActiveMoreMenu(null);
                                setShowCancelSingle(true);
                              }}
                            >
                              Cancel call
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="c1-upcoming-row">
                      <div className="c1-date-box">
                        <span>WED</span>
                        <strong>7</strong>
                      </div>
                      <div className="c1-upcoming-avatar">A</div>
                      <div className="c1-upcoming-info">
                        <strong>Ananya Rao</strong>
                        <span>
                          <Phone size={14} strokeWidth={2} /> 6:00 – 6:15 PM ·
                          Voice · 15 min · ₹800
                        </span>
                      </div>
                      <button className="c1-details-button">Details</button>
                      <button
                        className="c1-icon-button"
                        onClick={() =>
                          setActiveMoreMenu(activeMoreMenu === 2 ? null : 2)
                        }
                      >
                        <MoreHorizontal size={18} />
                      </button>
                    </div>

                    <div className="c1-upcoming-row">
                      <div className="c1-date-box">
                        <span>SAT</span>
                        <strong>10</strong>
                      </div>
                      <div className="c1-upcoming-avatar">M</div>
                      <div className="c1-upcoming-info">
                        <strong>Meera Iyer</strong>
                        <span>
                          <Video size={14} strokeWidth={1.8} /> 5:00 – 5:30 PM ·
                          Video · 30 min · ₹1,500
                        </span>
                      </div>
                      <button className="c1-details-button">Details</button>
                      <button
                        className="c1-icon-button"
                        onClick={() =>
                          setActiveMoreMenu(activeMoreMenu === 3 ? null : 3)
                        }
                      >
                        <MoreHorizontal size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <aside className="c1-right-column">
              {!selectedRequest && !showDecline && (
                <div className="c32-summary-grid">
                  <div className="c32-summary-card">
                    <div className="c32-summary-label">
                      <Bell size={14} />
                      Needs your response
                    </div>
                    <strong>03</strong>
                    <small>2 from fans · 2 from brands</small>
                  </div>

                  <div className="c32-summary-card">
                    <div className="c32-summary-label">
                      <CalendarDays size={14} />
                      Upcoming this week
                    </div>
                    <strong>05</strong>
                    <small>Next: Today, 4:00 PM</small>
                  </div>

                  <div className="c32-summary-card c32-earnings-card">
                    <div className="c32-summary-label">
                      <Wallet size={14} />
                      Earned from calls · Oct
                    </div>
                    <strong>₹24,300</strong>
                    <small>+18% vs September</small>
                  </div>
                </div>
              )}

              {!callsCancelled && !kabirCallCancelled && (
                <section className="c50-live-card">
                  <div className="c50-live-card-top">
                    <span>Next call</span>
                    <small>
                      {isCallLiveNow
                        ? "Live now"
                        : isJoinWindowOpen
                          ? `in ${minutesUntilCall} min`
                          : `in ${Math.ceil(minutesUntilCall / 60)}h ${Math.ceil(minutesUntilCall % 60)}m`}
                    </small>
                  </div>

                  <div className="c50-live-person">
                    <div className="c50-live-avatar">K</div>
                    <div>
                      <strong>Kabir Singh</strong>
                      <p>Today · 4:00 PM · Video · 30 min</p>
                    </div>
                  </div>

                  {isCallLiveNow || isJoinWindowOpen ? (
                    <button
                      className="c50-live-join"
                      onClick={() => onJoinCall?.()}
                    >
                      {isCallLiveNow ? "Join now" : "Join call"}
                    </button>
                  ) : (
                    <div className="c50-next-call-time">Opens at 3:50 PM</div>
                  )}

                  <small className="c50-live-note">
                    Check your camera and mic in the lobby before Kabir joins.
                  </small>
                </section>
              )}
              <section className="c1-ai-strip">
                <Sparkles size={17} />
                <div>
                  <strong>
                    Your AI agent spoke with 2<br /> brands — Zomato and
                    Lenskart
                  </strong>
                </div>
                <button>
                  View all <ChevronRight size={15} />
                </button>
              </section>
            </aside>
          </div>

          {showCancelSingle && (
            <div className="c49-cancel-overlay">
              <div className="c49-cancel-modal">
                <h2>Cancel this call?</h2>

                <p>
                  Are you sure you want to cancel your upcoming call with Kabir
                  Singh? Kabir will be notified and refunded.
                </p>

                <div className="c49-cancel-actions">
                  <button
                    className="c49-keep-button"
                    onClick={() => setShowCancelSingle(false)}
                  >
                    Keep call
                  </button>

                  <button
                    className="c49-confirm-button"
                    onClick={() => {
                      setKabirCallCancelled(true);
                      setShowCancelSingle(false);
                      setToast("Kabir's call cancelled");
                    }}
                  >
                    Yes, cancel call
                  </button>
                </div>
              </div>
            </div>
          )}

          {showCancelAll && (
            <div className="c49-cancel-overlay">
              <div className="c49-cancel-modal">
                <h2>Cancel all upcoming calls?</h2>

                <p>
                  Are you sure you want to cancel all 3 upcoming calls? Your
                  fans will be notified and refunded.
                </p>

                <div className="c49-cancel-actions">
                  <button
                    className="c49-keep-button"
                    onClick={() => setShowCancelAll(false)}
                  >
                    Keep calls
                  </button>

                  <button
                    className="c49-confirm-button"
                    onClick={() => {
                      setCallsCancelled(true);
                      setShowCancelAll(false);
                      setToast("All upcoming calls cancelled");
                    }}
                  >
                    Yes, cancel all
                  </button>
                </div>
              </div>
            </div>
          )}
          {selectedRequest && !showDecline && (
            <div
              className="c23-overlay"
              onClick={() => setSelectedRequest(null)}
            >
              <aside className="c23-panel" onClick={(e) => e.stopPropagation()}>
                <div className="c23-panel-header">
                  <div className="c23-profile">
                    <div className="c23-avatar">
                      {selectedRequest.name.charAt(0)}
                    </div>

                    <div className="c23-profile-info">
                      <h2>{selectedRequest.name}</h2>
                      <p>{selectedRequest.username} · Fan since Aug 2026</p>

                      <div className="c23-badges">
                        <span className="c23-first-booking">
                          {selectedRequest.note === "First-time booking"
                            ? "First-time booking"
                            : "Returning fan"}
                        </span>
                        <span className="c23-response-badge">
                          <Clock size={11} />
                          {selectedRequest.response}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    className="c23-close"
                    onClick={() => setSelectedRequest(null)}
                  >
                    ×
                  </button>
                </div>

                <div className="c23-divider" />

                <div className="c23-detail-list">
                  <div className="c23-detail-row">
                    <div className="c23-detail-icon">
                      {selectedRequest.type === "Video" ? (
                        <Video size={15} />
                      ) : (
                        <Phone size={15} />
                      )}
                    </div>

                    <div>
                      <span>Call</span>
                      <strong>
                        {selectedRequest.type === "Video"
                          ? "Video call"
                          : "Audio call"}{" "}
                        · {selectedRequest.duration}
                      </strong>
                    </div>
                  </div>

                  <div className="c23-detail-row">
                    <div className="c23-detail-icon">
                      <CalendarDays size={15} />
                    </div>

                    <div>
                      <span>When</span>
                      <strong>
                        {selectedRequest.date} · {selectedRequest.time} IST
                      </strong>
                      {selectedRequest.conflict && (
                        <small>{selectedRequest.conflict}</small>
                      )}
                    </div>
                  </div>

                  <div className="c23-detail-row">
                    <div className="c23-detail-icon">
                      <CreditCard size={15} />
                    </div>

                    <div>
                      <span>Payment</span>
                      <strong>{selectedRequest.price} paid</strong>
                      <small>
                        Held safely until you accept. Refunded to{" "}
                        {selectedRequest.name} automatically if you decline.
                      </small>
                    </div>
                  </div>
                </div>

                <div className="c23-message">
                  <strong>
                    Message from {selectedRequest.name.split(" ")[0]}
                  </strong>
                  <p>
                    {selectedRequest.message ||
                      (selectedRequest.id === 1
                        ? "Excited to chat about my wellness routine — first time booking! I'd love tips on building a morning habit."
                        : "Quick question and following up on your recent content. Looking forward to our call.")}
                  </p>
                </div>

                <div className="c23-panel-footer">
                  <button
                    className="c23-decline"
                    onClick={() => setShowDecline(true)}
                  >
                    Decline
                  </button>

                  <button
                    className="c23-accept"
                    onClick={() => acceptRequest(selectedRequest.id)}
                  >
                    Accept
                  </button>
                </div>
              </aside>
            </div>
          )}

          {showDecline && selectedRequest && (
            <div className="c36-overlay">
              <div className="c36-modal">
                <button
                  className="c36-close"
                  onClick={() => setShowDecline(false)}
                >
                  ×
                </button>

                <h2>Decline {selectedRequest.name.split(" ")[0]}'s request?</h2>

                <p className="c36-subtitle">
                  {selectedRequest.date} · {selectedRequest.time} ·{" "}
                  {selectedRequest.type} · {selectedRequest.duration} ·{" "}
                  {selectedRequest.price}
                </p>

                <div className="c36-field">
                  <strong>Reason</strong>

                  <div className="c36-reasons">
                    {[
                      "I'm not available then",
                      "Not something I offer",
                      "Fully booked this week",
                      "Other",
                    ].map((reason) => (
                      <button
                        key={reason}
                        className={`c36-reason ${
                          declineReason === reason ? "selected" : ""
                        }`}
                        onClick={() => setDeclineReason(reason)}
                      >
                        {reason}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="c36-field">
                  <strong>
                    Message for {selectedRequest.name.split(" ")[0]}{" "}
                    <span>(optional)</span>
                  </strong>

                  <p className="c36-hint">
                    {selectedRequest.name.split(" ")[0]} will see this. A short
                    note on why helps.
                  </p>

                  <div className="c36-textarea-wrap">
                    <textarea
                      maxLength={300}
                      value={declineMessage}
                      onChange={(e) => setDeclineMessage(e.target.value)}
                      placeholder={`e.g. "So sorry ${selectedRequest.name.split(" ")[0]}, I'm travelling that day — would love to chat another time!"`}
                    />
                    <small>{declineMessage.length} / 300</small>
                  </div>
                </div>

                <label className="c36-booking-link">
                  <input
                    type="checkbox"
                    checked={sendBookingLink}
                    onChange={(e) => setSendBookingLink(e.target.checked)}
                  />
                  <span>
                    <strong>
                      Send my booking link so{" "}
                      {selectedRequest.name.split(" ")[0]} can pick another time
                    </strong>
                    <small>
                      They'll see your open times for the next 30 days.
                    </small>
                  </span>
                </label>

                <div className="c36-refund-note">
                  <CalendarDays size={14} />
                  <span>
                    {selectedRequest.name.split(" ")[0]} gets her{" "}
                    {selectedRequest.price} back automatically. The slot opens
                    up for others.
                  </span>
                </div>

                <div className="c36-actions">
                  <button
                    className="c36-cancel"
                    onClick={() => setShowDecline(false)}
                  >
                    Cancel
                  </button>

                  <button className="c36-confirm" onClick={declineRequest}>
                    Decline request
                  </button>
                </div>
              </div>
            </div>
          )}

          {toast && (
            <div
              className={`c1-toast c32-toast ${
                toast.toLowerCase().includes("cancelled")
                  ? "c32-toast-danger"
                  : ""
              }`}
            >
              <span>✓</span>
              <span>{toast}</span>

              {undoRequest && (
                <button
                  className="c32-undo-button"
                  onClick={() => {
                    setRequests((old) =>
                      old.map((request) =>
                        request.id === undoRequest.id
                          ? { ...request, status: "Pending" }
                          : request,
                      ),
                    );

                    setUndoRequest(null);
                    setToast("");
                  }}
                >
                  Undo
                </button>
              )}
            </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="bookings-layout">
      <BookingSidebar activePage="Bookings" onNavigate={onNavigate} />

      <main className="bookings-intro">
        <header className="bookings-heading">
          <h1>Bookings</h1>
          <p>Get booked for 1:1 calls by fans and brands.</p>
        </header>

        <section className="booking-hero">
          <div className="hero-content">
            <span className="hero-eyebrow">BOOKINGS · 1:1 CALLS</span>
            <h2>
              Get paid for your time,
              <br />
              and let brands come to you
            </h2>
            <p>
              Fans book paid video or voice calls with you. Brands book calls to
              talk collabs. You set the hours and prices — and approve every
              request.
            </p>
            <button
              className="setup-bookings-button"
              onClick={openAvailability}
            >
              Set up bookings <span>↗</span>
            </button>
            <small>
              Takes about 3 minutes. Nothing goes live until you share your
              link.
            </small>
          </div>

          <div className="hero-preview">
            <div className="request-preview">
              <div>
                <strong>Priya Sharma</strong>
                <p>Video · 30 min · Thu 4:00 PM</p>
              </div>
              <strong>₹1,500</strong>
              <div className="request-actions">
                <span>Decline</span>
                <span>Accept</span>
              </div>
            </div>
            <div className="brand-request">Nike wants a collab call</div>
          </div>
        </section>

        <section className="booking-get-started">
          <div className="get-started-heading">
            <span>GET STARTED · 2 STEPS + 2 OPTIONAL</span>
            <span>0 of 2 done</span>
          </div>

          <div className="get-started-grid">
            <div className="get-started-card">
              <span>1</span>
              <h3>Set your hours & prices</h3>
              <p>
                Pick when people can book you and what each call costs — all on
                one page.
              </p>
              <button onClick={openAvailability}>▦ Set hours & prices</button>
            </div>

            <div className="get-started-card">
              <span>2</span>
              <h3>Let AI take brand calls</h3>
              <small>Optional</small>
              <p>
                Your AI agent talks in your voice, finds out budget and
                timeline, and sends you a summary.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function StatCard({ icon, label, value, detail }) {
  return (
    <div className="c1-stat-card">
      <div className="c1-stat-top">
        <div className="c1-stat-icon">{icon}</div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
      <div className="c1-stat-growth">
        <TrendingUp size={15} />
        <strong>{detail.split(" ")[0]}</strong>
        <span>from last week</span>
      </div>
    </div>
  );
}

export default BookingsPage;
