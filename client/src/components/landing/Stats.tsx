import React from "react";
import { useCountUp } from "../../hooks/useLandingMotion";

const Counter: React.FC<{ value: number; suffix?: string; label: string }> = ({
	value,
	suffix = "",
	label,
}) => {
	const { ref, display } = useCountUp(value);
	return (
		<div className="text-center">
			<p className="num text-[28px] font-bold leading-none text-foreground md:text-[34px]">
				<span ref={ref} className="inline-block min-w-[2ch]">{display}</span>
				{suffix}
			</p>
			<p className="mt-2 text-[13px] text-muted-foreground">{label}</p>
		</div>
	);
};

const Stats: React.FC = () => (
	<section id="about" className="border-y border-border bg-surface py-12">
		<div className="mx-auto w-full max-w-[1200px] px-6 lg:px-8">
			<div className="grid grid-cols-2 gap-8 md:grid-cols-4">
				<Counter value={24} label="مدينة مغطاة" />
				<Counter value={6} label="محافظات" />
				<Counter value={4} label="أنواع شحن" />
				<div className="text-center">
					<p className="num text-[28px] font-bold leading-none text-foreground md:text-[34px]" dir="ltr">
						24/7
					</p>
					<p className="mt-2 text-[13px] text-muted-foreground">متابعة للشحنات</p>
				</div>
			</div>
		</div>
	</section>
);

export default Stats;
