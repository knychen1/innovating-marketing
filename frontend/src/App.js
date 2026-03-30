import { useState, useEffect } from "react";
import "@/App.css";
import { MapPin, Calendar, Clock, Shirt, ExternalLink, MessageCircle, X, Check } from "lucide-react";

// Marco's photo from user upload
const MARCO_PHOTO = "https://customer-assets.emergentagent.com/job_refined-birthday/artifacts/rxoxu2ph_WhatsApp%20Image%202026-03-30%20at%2011.42.04%E2%80%AFAM.jpeg";

// Event details
const EVENT_DATE = new Date("August 22, 2026 20:00:00").getTime();
const WHATSAPP_NUMBER = "85265901808";
const LOCATION_ADDRESS = "Siebensterngasse 60, 1070 Wien, Austria";
const BAR_WEBSITE = "https://soulmatebar.com";

// Countdown Timer Component
const CountdownTimer = () => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const difference = EVENT_DATE - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000),
        });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, []);

  const TimeUnit = ({ value, label }) => (
    <div className="flex flex-col items-center">
      <div className="relative">
        <div className="deco-card !p-4 sm:!p-6 lg:!p-8">
          <span className="countdown-number">{String(value).padStart(2, "0")}</span>
        </div>
      </div>
      <span className="mt-3 text-xs sm:text-sm uppercase tracking-[0.2em] text-[#A3A3A3]">{label}</span>
    </div>
  );

  return (
    <div data-testid="countdown-timer" className="flex justify-center gap-3 sm:gap-6 lg:gap-8">
      <TimeUnit value={timeLeft.days} label="Days" />
      <TimeUnit value={timeLeft.hours} label="Hours" />
      <TimeUnit value={timeLeft.minutes} label="Minutes" />
      <TimeUnit value={timeLeft.seconds} label="Seconds" />
    </div>
  );
};

// Art Deco Divider Component
const DecoDivider = () => (
  <div className="deco-divider">
    <div className="deco-diamond" />
  </div>
);

// Art Deco Corner Frame
const DecoFrame = ({ children }) => (
  <div className="relative p-8 sm:p-12">
    <div className="deco-corner deco-corner-tl border-[#D4AF37]" />
    <div className="deco-corner deco-corner-tr border-[#D4AF37]" />
    <div className="deco-corner deco-corner-bl border-[#D4AF37]" />
    <div className="deco-corner deco-corner-br border-[#D4AF37]" />
    {children}
  </div>
);

function App() {
  return (
    <div className="min-h-screen bg-[#050505]">
      {/* Hero Section */}
      <section className="hero-bg min-h-screen flex items-center justify-center relative">
        <div className="absolute inset-0 bg-black/70" />
        <div className="relative z-10 text-center px-6 py-16 max-w-4xl mx-auto">
          <div className="animate-fade-in opacity-0" style={{ animationDelay: "0.1s", animationFillMode: "forwards" }}>
            <p className="text-xs sm:text-sm uppercase tracking-[0.3em] text-[#D4AF37] mb-4">
              You Are Cordially Invited To
            </p>
          </div>

          <div className="animate-fade-in opacity-0" style={{ animationDelay: "0.2s", animationFillMode: "forwards" }}>
            <h2 className="text-lg sm:text-xl uppercase tracking-[0.2em] text-white/80 mb-2">The Legendary</h2>
          </div>

          <div className="animate-fade-in opacity-0" style={{ animationDelay: "0.3s", animationFillMode: "forwards" }}>
            <h1 className="text-6xl sm:text-7xl lg:text-9xl font-bold gold-shimmer mb-4">
              FORTY
            </h1>
          </div>

          <DecoDivider />

          <div className="animate-fade-in opacity-0" style={{ animationDelay: "0.4s", animationFillMode: "forwards" }}>
            <p className="text-xl sm:text-2xl lg:text-3xl font-light text-white mb-2">
              Celebrating
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#D4AF37]">
              Marco's 40<sup className="text-lg">th</sup> Birthday
            </h2>
          </div>

          <div className="mt-12 animate-fade-in opacity-0" style={{ animationDelay: "0.5s", animationFillMode: "forwards" }}>
            <CountdownTimer />
          </div>
        </div>
      </section>

      {/* Event Details Section */}
      <section className="py-24 sm:py-32 bg-[#050505] relative">
        <div className="max-w-6xl mx-auto px-6">
          <DecoFrame>
            <div className="grid md:grid-cols-2 gap-12 lg:gap-16 items-center">
              {/* Marco's Photo */}
              <div className="flex justify-center">
                <div className="photo-frame max-w-sm">
                  <img
                    src={MARCO_PHOTO}
                    alt="Marco - The Birthday Celebrant"
                    className="w-full h-auto object-cover grayscale hover:grayscale-0 transition-all duration-500"
                  />
                </div>
              </div>

              {/* Event Info */}
              <div className="text-center md:text-left space-y-8">
                <div>
                  <h3 className="text-2xl sm:text-3xl font-semibold text-white mb-2">Join Us</h3>
                  <p className="text-[#A3A3A3] text-base sm:text-lg leading-relaxed">
                    For an unforgettable evening celebrating four decades of life, love, and laughter.
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <Calendar className="w-6 h-6 text-[#D4AF37] flex-shrink-0 mt-1" strokeWidth={1.5} />
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37] mb-1">Date</p>
                      <p className="text-white text-lg sm:text-xl">Saturday, August 22<sup>nd</sup>, 2026</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <Clock className="w-6 h-6 text-[#D4AF37] flex-shrink-0 mt-1" strokeWidth={1.5} />
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37] mb-1">Time</p>
                      <p className="text-white text-lg sm:text-xl">From 8 PM onwards</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <Shirt className="w-6 h-6 text-[#D4AF37] flex-shrink-0 mt-1" strokeWidth={1.5} />
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37] mb-1">Dress Code</p>
                      <p className="text-white text-lg sm:text-xl">Nude or All Black Everything</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </DecoFrame>
        </div>
      </section>

      {/* Location Section */}
      <section className="py-24 sm:py-32 bg-[#0a0a0a] relative">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-xs sm:text-sm uppercase tracking-[0.3em] text-[#D4AF37] mb-4">The Venue</p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-white mb-4">Soulmate Bar</h2>
            <div className="flex items-center justify-center gap-2 text-[#A3A3A3]">
              <MapPin className="w-5 h-5 text-[#D4AF37]" strokeWidth={1.5} />
              <p className="text-base sm:text-lg">{LOCATION_ADDRESS}</p>
            </div>
          </div>

          {/* Google Maps Embed */}
          <div data-testid="location-map" className="deco-card !p-2 sm:!p-4 mb-8">
            <div className="aspect-video w-full overflow-hidden">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2659.284307447876!2d16.34766!3d48.20233!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x476d07908f76e441%3A0x89e3b18ec86e9cc8!2sSiebensterngasse%2060%2C%201070%20Wien%2C%20Austria!5e0!3m2!1sen!2sus!4v1710000000000!5m2!1sen!2sus"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Soulmate Bar Location"
                className="map-dark"
              />
            </div>
          </div>

          {/* Bar Website Link */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href={BAR_WEBSITE}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline"
              data-testid="bar-website-link"
            >
              <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
              Visit Soulmate Bar
            </a>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(LOCATION_ADDRESS)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline"
              data-testid="get-directions-link"
            >
              <MapPin className="w-4 h-4" strokeWidth={1.5} />
              Get Directions
            </a>
          </div>
        </div>
      </section>

      {/* RSVP Section */}
      <section className="py-24 sm:py-32 bg-[#050505] relative">
        <div className="max-w-4xl mx-auto px-6">
          <DecoFrame>
            <div className="text-center">
              <p className="text-xs sm:text-sm uppercase tracking-[0.3em] text-[#D4AF37] mb-4">Kindly Respond</p>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-white mb-4">R.S.V.P</h2>
              <p className="text-[#A3A3A3] text-base sm:text-lg mb-8">
                Please let us know if you can make it by responding via WhatsApp
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <a
                  data-testid="rsvp-confirm"
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("I will attend Marco's 40th birthday!")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold w-full sm:w-auto"
                >
                  <Check className="w-5 h-5" strokeWidth={1.5} />
                  I'll Be There
                </a>
                <a
                  data-testid="rsvp-decline"
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Unfortunately, I cannot make it to Marco's 40th birthday.")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline w-full sm:w-auto"
                >
                  <X className="w-5 h-5" strokeWidth={1.5} />
                  Can't Make It
                </a>
              </div>

              <div className="mt-8 flex items-center justify-center gap-2 text-[#A3A3A3]">
                <MessageCircle className="w-5 h-5 text-[#D4AF37]" strokeWidth={1.5} />
                <span className="text-sm">+852 6590 1808</span>
              </div>
            </div>
          </DecoFrame>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-[#050505] border-t border-[#D4AF37]/20">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <div className="deco-divider mb-6">
            <div className="deco-diamond" />
          </div>
          <p className="text-[#D4AF37] text-lg sm:text-xl font-semibold mb-2">
            Marco's 40th Birthday
          </p>
          <p className="text-[#A3A3A3] text-sm">
            August 22, 2026 • Soulmate Bar, Vienna
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
