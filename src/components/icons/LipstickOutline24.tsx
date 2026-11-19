import type { SVGProps } from "react";

export type LipstickOutline24Props = SVGProps<SVGSVGElement> & {
  strokeWidth?: number | string;
  corners?: "round" | "square";
};

export function LipstickOutline24({
  strokeWidth = 2,
  corners = "square",
  ...props
}: LipstickOutline24Props) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24" {...props}><path d="M15 11V3.99778L15 4.23838" stroke="currentColor" strokeWidth={strokeWidth} strokeMiterlimit="10" data-color="color-2" fill="none" strokeLinejoin={corners === "round" ? "round" : "miter"} strokeLinecap={corners === "round" ? "round" : "square"}></path> <path d="M9 11V5.97699V6.16948" stroke="currentColor" strokeWidth={strokeWidth} strokeMiterlimit="10" data-color="color-2" fill="none" strokeLinejoin={corners === "round" ? "round" : "miter"} strokeLinecap={corners === "round" ? "round" : "square"}></path> <path d="M7.00001 20C7.00001 21.1046 7.89544 22 9.00001 22H15C16.1046 22 17 21.1046 17 20L17 15H7L7.00001 20Z" stroke="currentColor" strokeWidth={strokeWidth} strokeMiterlimit="10" fill="none" strokeLinejoin={corners === "round" ? "round" : "miter"} strokeLinecap={corners === "round" ? "round" : "square"}></path> <path d="M14.5927 2.75442C15.4217 3.7299 14.9327 5.50737 13.5005 6.72451C12.0682 7.94165 10.2352 8.13756 9.40617 7.16208C8.57718 6.1866 9.06203 4.4854 10.4943 3.26826C11.9265 2.05112 13.7637 1.77894 14.5927 2.75442Z" stroke="currentColor" strokeWidth={strokeWidth} data-color="color-2" data-cap="butt" fill="none" strokeLinejoin={corners === "round" ? "round" : "miter"} strokeLinecap={corners === "round" ? "round" : "butt"}></path></svg>
  );
}
