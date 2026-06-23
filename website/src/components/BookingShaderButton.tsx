import type { ReactNode } from "react";

type Props = {
	href: string;
	children: ReactNode;
	className?: string;
	target?: string;
	rel?: string;
};

export default function BookingShaderButton({
	href,
	children,
	className = "",
	target = "_blank",
	rel = "noopener noreferrer",
}: Props) {
	const classNames = ["shader-booking-button", "booking-shader-button", className]
		.filter(Boolean)
		.join(" ");

	return (
		<a className={classNames} href={href} target={target} rel={rel}>
			<span className="booking-shader-button__label">{children}</span>
		</a>
	);
}
