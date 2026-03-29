"use client";

import PassportBook from "./PassportBook";

export default function HeroPassportDemo() {
  return (
    <PassportBook
      pages={[
        "/assets/templates/ant/cover.png",
        "/assets/templates/ant/data-page.png",
        "/assets/templates/ant/back-cover.png",
      ]}
      fallbackColor="#D97706"
      fallbackAccent="#CA8A04"
      fallbackText="#FFF7ED"
      originCode="ANT"
      originName="Anthropic"
      passportNumber="BP-A7K3M9X2"
      agentName="Atlas-7 Research"
      status="ACTIVE"
      tier="PREMIUM"
      modelBase="Claude 3.5 Sonnet"
      deployerName="Acme Corp"
      expiryDate="Mar 28, 2027"
    />
  );
}
