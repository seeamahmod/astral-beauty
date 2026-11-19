import type { SVGProps } from "react";

export type CartOutline24Props = SVGProps<SVGSVGElement> & {
  strokeWidth?: number | string;
  corners?: "round" | "square";
};

export function CartOutline24({
  strokeWidth = 2,
  corners = "square",
  ...props
}: CartOutline24Props) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24" {...props}><circle cx="6" cy="21" r="1" fill="currentColor" stroke="currentColor" strokeMiterlimit="10" data-color="color-2" data-stroke="none" data-cap="butt"></circle><circle cx="20" cy="21" r="1" fill="currentColor" stroke="currentColor" strokeMiterlimit="10" data-color="color-2" data-stroke="none" data-cap="butt"></circle><circle cx="6" cy="21" r="1" fill="currentColor" stroke="currentColor" strokeMiterlimit="10" strokeWidth={strokeWidth} data-color="color-2" strokeLinejoin={corners === "round" ? "round" : "miter"} strokeLinecap={corners === "round" ? "round" : "square"}></circle><circle cx="20" cy="21" r="1" fill="currentColor" stroke="currentColor" strokeMiterlimit="10" strokeWidth={strokeWidth} data-color="color-2" strokeLinejoin={corners === "round" ? "round" : "miter"} strokeLinecap={corners === "round" ? "round" : "square"}></circle><path d="m4.821,6h17.179l-1.678,8.392c-.187.935-1.008,1.608-1.961,1.608H7.735c-.995,0-1.839-.732-1.98-1.717l-1.755-12.283H1" fill="none" stroke="currentColor" strokeMiterlimit="10" strokeWidth={strokeWidth} strokeLinejoin={corners === "round" ? "round" : "miter"} strokeLinecap={corners === "round" ? "round" : "square"}></path></svg>
  );
}
