import type { Navigate } from "@/shared/navigation";
import { getKnownAccounts, getLastAccount } from "@/shared/account";

const SUBLINES = [
  "Shipped hot, tested never.",
  "It compiled. That's the warranty.",
  "Built from spare parts and spare tokens.",
  "Half-baked, fully deployed.",
  "Containment not guaranteed.",
  "Probably stable. Don't quote us.",
  "Side projects undergoing uncontrolled fission.",
  "Handle with gloves, back up your data.",
  "0 days since last meltdown.",
  "Production is a strong word.",
];

export default function HomePage(props: { onNavigate: Navigate }) {
  const subline = SUBLINES[Math.floor(Math.random() * SUBLINES.length)];

  const handleEnter = (event: MouseEvent) => {
    const known = getKnownAccounts();
    const last = getLastAccount();

    if (known.length === 0) {
      props.onNavigate(event, "/account/create");
    } else if (!last || !known.includes(last)) {
      props.onNavigate(event, "/account/switch");
    } else {
      props.onNavigate(event, "/apps");
    }
  };

  return (
    <section class="home-hero" aria-labelledby="home-heading">
      <h1 id="home-heading">
        <span style={{ color: "var(--accent)" }}>scrapreactor</span>.dev
      </h1>
      <p class="hero-tagline">Instruments of dubious stability.</p>
      <small class="hero-subline">"{subline}"</small>
      <a class="primary-link" href="/apps" onClick={handleEnter}>
        [enter]
      </a>
    </section>
  );
}
