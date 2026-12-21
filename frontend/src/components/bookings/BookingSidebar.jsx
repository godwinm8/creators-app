import {
  House,
  CalendarDays,
  MessageCircleMore,
  ChartNoAxesColumnIncreasing,
  Handshake,
  Zap,
  Images,
  Wallet,
  BookOpen,
  ChevronRight,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import "./BookingSidebar.css";

const menuSections = [
  {
    title: "OVERVIEW",
    items: [
      { icon: House, label: "Home" },
      { icon: CalendarDays, label: "Bookings" },
      { icon: MessageCircleMore, label: "Messages" },
      { icon: ChartNoAxesColumnIncreasing, label: "Analytics" },
    ],
  },
  {
    title: "MAIN",
    items: [
      { icon: Handshake, label: "Brands & Work", badge: "3" },
      { icon: Zap, label: "DM Automation" },
      { icon: Images, label: "Scheduling Posts" },
    ],
  },
  {
    title: "MORE",
    items: [
      { icon: Wallet, label: "Wallet & Earnings" },
      { icon: BookOpen, label: "Learn & Earn" },
    ],
  },
];

function BookingSidebar({ activePage = "Bookings", onNavigate }) {
  return (
    <aside className="booking-sidebar">
      <div className="sidebar-brand">
        <span className="sidebar-logo"></span>
        <span>Creators.app</span>
      </div>

      <div className="sidebar-website-section">
        <p className="sidebar-section-title">YOUR WEBSITE</p>

        <button className="sidebar-website-card">
          <span className="website-avatar">AK</span>
          <span>creators.app/aanya</span>
          <ChevronRight size={21} strokeWidth={1.8} />
        </button>
      </div>

      <nav className="sidebar-navigation">
        {menuSections.map((section) => (
          <div className="sidebar-menu-section" key={section.title}>
            <p className="sidebar-section-title">{section.title}</p>

            {section.items.map((item) => (
              <button
                key={item.label}
                className={`sidebar-menu-item ${
                  item.label === activePage ? "active" : ""
                }`}
                onClick={() => onNavigate?.(item.label)}
              >
                <span className="sidebar-menu-icon">
                  <item.icon size={19} strokeWidth={1.6} />
                </span>
                <span className="sidebar-menu-label">{item.label}</span>

                {item.badge && (
                  <span className="sidebar-badge">{item.badge}</span>
                )}
              </button>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-user-card">
        <div className="user-avatar">KD</div>
        <div className="user-details">
          <strong>Karina Dang</strong>
          <span>karina.dang.design@gmail.com</span>
        </div>
        <div className="user-chevron">
          <ChevronUp size={14} />
          <ChevronDown size={14} />
        </div>
      </div>
    </aside>
  );
}

export default BookingSidebar;
