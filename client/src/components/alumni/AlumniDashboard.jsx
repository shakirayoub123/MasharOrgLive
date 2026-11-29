import { useNavigate } from "react-router-dom";
import HeroSection from "./HeroSection";
import Announcements from "./Announcements";
import Spotlight from "./Spotlight";
import Notifications from "./Notifications";
import EventsCalendar from "./EventsCalendar";
import LatestResources from "./LatestResources";
import RecentDiscussions from "./RecentDiscussions.jsx";

export default function AlumniDashboard() {
  const navigate = useNavigate();

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@700;800;900&family=DM+Sans:wght@400;500;600;700;800&display=swap');
        .alumni-dashboard { font-family: 'DM Sans', sans-serif; }
      `}</style>
      <div className="alumni-dashboard space-y-5">
        {/* ── HERO ── */}
        <HeroSection />

        {/* ── WELCOME STRIP ── */}
        <section
          style={{
            background: "#FFFFFF",
            borderRadius: 16,
            border: "1px solid #DDE0FF",
            padding: "22px 26px",
            position: "relative",
            overflow: "hidden",
            boxShadow: "0 1px 4px rgba(15,28,128,.05)",
          }}
        >
          <div className="card-side-gradient" />
          {/* decorative quote mark */}
          <div
            style={{
              position: "absolute",
              right: 20,
              top: -10,
              fontSize: 110,
              lineHeight: 1,
              color: "#EEF0FF",
              fontFamily: "'Sora', serif",
              userSelect: "none",
              pointerEvents: "none",
              fontWeight: 900,
            }}
          >
            "
          </div>
          {/* decorative ring */}
          <div
            style={{
              position: "absolute",
              right: -30,
              bottom: -30,
              width: 130,
              height: 130,
              borderRadius: "50%",
              border: "2px solid rgba(243,137,0,.08)",
              pointerEvents: "none",
            }}
          />
          <div style={{ position: "relative", zIndex: 1, maxWidth: 920 }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "#EEF0FF",
                border: "1px solid #DDE0FF",
                borderRadius: 20,
                padding: "3px 12px",
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: "50%",
                  background: "#0F1C80",
                }}
              />
              <span
                style={{
                  fontSize: 9.5,
                  fontWeight: 800,
                  color: "#0F1C80",
                  letterSpacing: "1.2px",
                  textTransform: "uppercase",
                }}
              >
                Your Lifelong Coaching Home
              </span>
            </div>
            <h3
              className="font-spartan"
              style={{
                fontSize: "clamp(17px, 2vw, 20px)",
                fontWeight: 700,
                color: "#0D1240",
                lineHeight: 1.35,
                margin: "0 0 8px",
              }}
            >
              Welcome to the Mashar Alumni Network.
            </h3>
            <p
              className="font-poppins"
              style={{
                fontSize: 14,
                fontWeight: 400,
                color: "#4B5563",
                lineHeight: 1.75,
                margin: "0 0 14px",
              }}
            >
              Whether you&rsquo;ve recently graduated or have been in practice for years, this is your space to keep learning, connect with fellow alumni, and explore resources for coaching, mentoring, and leadership. Bring a question, find someone to collaborate with, or share what you&rsquo;ve learned along the way.
            </p>
            <p
              className="font-poppins"
              style={{
                fontSize: 13.5,
                color: "#0F1C80",
                fontStyle: "italic",
                fontWeight: 600,
                lineHeight: 1.6,
                margin: 0,
                borderLeft: "3px solid #F39300",
                paddingLeft: 12,
              }}
            >
              &ldquo;The Mashar Alumni Community is shaped by how its members show up for others.&rdquo;
            </p>
          </div>
        </section>
        <RecentDiscussions />
        <EventsCalendar />

        {/* ── MAIN GRID ── */}
        <div className="grid lg:grid-cols-3 gap-5">
          {/* LEFT COLUMN (2/3 width) */}
          <div className="lg:col-span-2 space-y-5">

            <Spotlight />
            <LatestResources
              onNavigate={(tab) => navigate(`/alumni/resources?tab=${tab}`)}
            />
          </div>

          {/* RIGHT COLUMN (1/3 width) */}
          <div className="space-y-5">
            <Notifications />
          </div>
        </div>
      </div>
    </>
  );
}
