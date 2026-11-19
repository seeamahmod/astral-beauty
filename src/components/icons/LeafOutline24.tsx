import type { SVGProps } from "react";

export type LeafOutline24Props = SVGProps<SVGSVGElement> & {
  strokeWidth?: number | string;
  corners?: "round" | "square";
};

export function LeafOutline24({
  strokeWidth = 2,
  corners = "square",
  ...props
}: LeafOutline24Props) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24" {...props}><path d="M12.964 11.5663V11.5663C10.0771 14.8656 6.48655 17.4749 2.45702 19.2018L2.00005 19.3977" stroke="currentColor" strokeWidth={strokeWidth} data-color="color-2" fill="none" strokeLinejoin={corners === "round" ? "round" : "miter"} strokeLinecap={corners === "round" ? "round" : "square"}></path> <path d="M5.57136 18.4746C8.83933 21.6842 13.9611 21.8576 17.0112 18.8621C23.3229 12.6633 20.2541 2 20.2541 2C20.2541 2 18.2873 4.02279 15.0389 4.52748C11.2936 5.10937 7.92314 4.5423 5.17688 7.23943C2.12677 10.235 2.30339 15.2651 5.57136 18.4746Z" stroke="currentColor" strokeWidth={strokeWidth} strokeMiterlimit="10" fill="none" strokeLinejoin={corners === "round" ? "round" : "miter"} strokeLinecap={corners === "round" ? "round" : "square"}></path></svg>
  );
}
