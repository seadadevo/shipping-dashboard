import React from "react";
import LandingHeader from "./LandingHeader";
import LandingFooter from "./LandingFooter";
import Hero from "./Hero";
import Features from "./Features";
import HowItWorks from "./HowItWorks";
import Stats from "./Stats";
import Pricing from "./Pricing";
import ContactCta from "./ContactCta";
import { useScrollReveal } from "../../hooks/useLandingMotion";

const Landing: React.FC = () => {
	useScrollReveal();

	return (
		<div id="top" dir="rtl" className="min-h-screen bg-page">
			<LandingHeader />
			<main>
				<Hero />
				<Features />
				<HowItWorks />
				<Stats />
				<Pricing />
				<ContactCta />
			</main>
			<LandingFooter />
		</div>
	);
};

export default Landing;
