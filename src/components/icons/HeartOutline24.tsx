import type { SVGProps } from "react";

export type HeartOutline24Props = SVGProps<SVGSVGElement> & {
  strokeWidth?: number | string;
  corners?: "round" | "square";
};

export function HeartOutline24({
  strokeWidth = 2,
  corners = "square",
  ...props
}: HeartOutline24Props) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24" {...props}><path d="M11.992 21L15.189 18.621C16.318 17.781 20.115 14.74 21.598 10.876C22.726 7.93696 21.354 4.60196 18.535 3.42596C16.125 2.41996 13.43 3.32096 11.997 5.44496C10.564 3.32196 7.86904 2.41996 5.45904 3.42596C2.63904 4.60196 1.26704 7.93696 2.39604 10.876C3.87904 14.74 7.67604 17.781 8.80504 18.621L11.992 21Z" stroke="currentColor" strokeWidth={strokeWidth} strokeMiterlimit="10" fill="none" strokeLinejoin={corners === "round" ? "round" : "miter"} strokeLinecap={corners === "round" ? "round" : "square"}></path></svg>
  );
}
