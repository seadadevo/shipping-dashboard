import React from "react";
import { ArrowLeft, Mail, Phone } from "lucide-react";
import { CONTACT } from "./LandingFooter";

const ContactCta: React.FC = () => (
	<section id="contact" className="bg-page pb-16 lg:pb-20">
		<div className="mx-auto w-full max-w-[1200px] px-6 lg:px-8">
			<div
				data-reveal
				className="overflow-hidden rounded-[12px] bg-navy px-6 py-12 text-center md:px-12"
			>
				<h2 className="text-[20px] font-semibold text-white md:text-[26px]">
					جاهز تشوف النظام على شحناتك؟
				</h2>
				<p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/70">
					سجّل الدخول بالحساب التجريبي أو كلّمنا ونظبط لك عرضًا يناسب حجم شغلك.
				</p>

				<div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
					<a
						href="/login"
						className="flex h-11 w-full items-center justify-center gap-2 rounded-[12px] bg-white px-6 text-sm font-semibold text-navy transition-colors hover:bg-white/90 sm:w-auto"
					>
						تسجيل الدخول
						<ArrowLeft className="h-4 w-4" />
					</a>
					<a
						href={CONTACT.phoneHref}
						className="flex h-11 w-full items-center justify-center gap-2 rounded-[12px] border border-white/20 px-6 text-sm font-medium text-white transition-colors hover:bg-white/10 sm:w-auto"
					>
						<Phone className="h-4 w-4" />
						<span className="num" dir="ltr">{CONTACT.phone}</span>
					</a>
				</div>

				<a
					href={`mailto:${CONTACT.email}`}
					className="mt-5 inline-flex items-center gap-2 text-sm text-white/60 transition-colors hover:text-white"
				>
					<Mail className="h-4 w-4" />
					<span dir="ltr">{CONTACT.email}</span>
				</a>
			</div>
		</div>
	</section>
);

export default ContactCta;
