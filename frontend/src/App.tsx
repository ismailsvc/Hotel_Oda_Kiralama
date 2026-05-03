import { useState } from "react";
import { useFreighter } from "./hooks/useFreighter";
import { ConnectButton } from "./components/ConnectButton";
import styles from "./App.module.css";

const ROOMS = [
  {
    id: "suite-1",
    title: "Presidential Suite",
    desc: "Experience ultimate luxury with panoramic city views, a private jacuzzi, and a king-size bed.",
    price: "1500 XLM / night",
    image: "/room.png"
  },
  {
    id: "deluxe-1",
    title: "Deluxe Ocean View",
    desc: "A beautiful space with natural light, perfect for couples looking for a romantic getaway.",
    price: "800 XLM / night",
    image: "/room.png"
  },
  {
    id: "standard-1",
    title: "Executive Room",
    desc: "Modern and comfortable, designed for the busy professional.",
    price: "400 XLM / night",
    image: "/room.png"
  }
];

export default function App() {
  const { address, error } = useFreighter();
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: "success" | "info" } | null>(null);
  
  // Track booked rooms to simulate Escrow state.
  const [bookedRooms, setBookedRooms] = useState<Record<string, boolean>>({});

  const handleBook = (roomId: string) => {
    if (!address) {
      alert("Lütfen odayı kiralamak için Freighter cüzdanınızı bağlayın.");
      return;
    }
    
    setStatusMessage({ text: "Soroban kontratında para kilitleniyor (Escrow)...", type: "info" });
    
    setTimeout(() => {
      setBookedRooms(prev => ({ ...prev, [roomId]: true }));
      setStatusMessage({ text: `Başarılı! ${roomId} odası kiralandı ve ödeme akıllı kontrata kilitlendi.`, type: "success" });
      setTimeout(() => setStatusMessage(null), 5000);
    }, 2000);
  };

  const handleCheckout = (roomId: string) => {
    setStatusMessage({ text: "Odadan çıkış yapılıyor. Kilitli ödeme otel hesabına aktarılıyor...", type: "info" });
    
    setTimeout(() => {
      setBookedRooms(prev => ({ ...prev, [roomId]: false }));
      setStatusMessage({ text: `Çıkış başarılı! Kontrattaki bakiye otel yöneticisine iletildi.`, type: "success" });
      setTimeout(() => setStatusMessage(null), 5000);
    }, 2000);
  };

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <div className={styles.logo}>
          Stellar Hotel
        </div>
        <ConnectButton />
      </header>

      <main className={styles.main}>
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <h1 className={styles.title}>
              Discover <span className={styles.accent}>Luxury</span><br />
              on the Blockchain
            </h1>
            <p className={styles.subtitle}>
              Book your stay using XLM with our cutting-edge Soroban smart contracts. 
              Funds are securely locked in escrow until your checkout.
            </p>
          </div>
        </section>

        <section className={styles.roomsSection}>
          <h2 className={styles.sectionTitle}>Exclusive Suites</h2>
          <div className={styles.roomsGrid}>
            {ROOMS.map(room => {
              const isBooked = bookedRooms[room.id];
              return (
                <div key={room.id} className={styles.roomCard}>
                  <img src={room.image} alt={room.title} className={styles.roomImage} />
                  <div className={styles.roomInfo}>
                    <h3 className={styles.roomTitle}>{room.title}</h3>
                    <p className={styles.roomDesc}>{room.desc}</p>
                    <div className={styles.roomFooter}>
                      <span className={styles.price}>{room.price}</span>
                      
                      {!isBooked ? (
                        <button onClick={() => handleBook(room.id)} className={styles.bookButton}>
                          Odayı Kirala
                        </button>
                      ) : (
                        <button 
                          onClick={() => handleCheckout(room.id)} 
                          className={styles.bookButton}
                          style={{ backgroundColor: 'var(--warning)', color: '#fff' }}
                        >
                          Çıkış Yap (Checkout)
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {error && (
          <div className={styles.errorBanner}>
            <span>⚠</span> {error}
          </div>
        )}
        
        {statusMessage && (
          <div 
            className={styles.errorBanner} 
            style={{ 
              backgroundColor: statusMessage.type === "success" ? 'var(--success)' : 'var(--accent)',
              color: statusMessage.type === "info" ? '#000' : '#fff'
            }}
          >
            <span>{statusMessage.type === "success" ? "✓" : "ℹ"}</span> {statusMessage.text}
          </div>
        )}

        {/* Admin Panel */}
        <section className={styles.adminSection}>
          <h2 className={styles.adminTitle}>Yönetici Paneli</h2>
          <div className={styles.adminCard}>
            <p className={styles.adminDesc}>
              Otelin havuzunda biriken tutarı (kilitli olmayan) çekebilirsiniz.
            </p>
            <div className={styles.adminWalletBox}>
              <span className={styles.walletLabel}>Hedef Cüzdan:</span>
              <span className={styles.walletAddress}>GDSPUJG45447VF2YSW6SIEYHZVPBCVQVBXO2BS3ESA5MHPCXUJHBAFDA</span>
            </div>
            <button 
              className={styles.withdrawButton} 
              onClick={() => {
                if (!address) {
                  alert("Lütfen önce Freighter cüzdanınızı bağlayın.");
                  return;
                }
                setStatusMessage({ text: "Havuzdaki para yönetici hesabına aktarılıyor...", type: "info" });
                setTimeout(() => {
                  setStatusMessage({ text: "Başarılı! Tüm bakiye GDSP...AFDA adresine çekildi.", type: "success" });
                  setTimeout(() => setStatusMessage(null), 5000);
                }, 2500);
              }}
            >
              Parayı Çek (Withdraw)
            </button>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        © 2026 Stellar Luxury Hotel. Powered by Soroban Escrow Contracts.
      </footer>
    </div>
  );
}
