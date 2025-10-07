import React from "react";
import Logo_equipe_swipe from "../assets/Logo_equipe_swipe.png";

const Logo: React.FC<{ className?: string; alt?: string }> = ({
  className,
  alt = "Swipe Logo",
}) => {
  return <img src={Logo_equipe_swipe} className={className} alt={alt} />;
};

export default Logo;
