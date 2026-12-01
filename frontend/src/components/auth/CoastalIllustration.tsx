import coast from "../../assets/auth/coast.webp";
import crystalShore from "../../assets/auth/crystal-shore.webp";

interface CoastalIllustrationProps {
  variant: "coast" | "crystal";
}

/** Decorative coastal artwork shared by the authentication panels. */
const CoastalIllustration = ({ variant }: CoastalIllustrationProps) => (
  <img
    src={variant === "crystal" ? crystalShore : coast}
    width="1440"
    height="480"
    alt=""
    aria-hidden="true"
    decoding="async"
  />
);

export default CoastalIllustration;
