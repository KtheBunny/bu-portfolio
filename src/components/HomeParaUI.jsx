import ParallaxLayer from "./ParallaxLayer";
import CroppedImage from "./CroppedImage";
import crops from "../assets/homeCrops.json";

import z1 from "../assets/UIUX/home-UI-z1.crop.webp";
import z2 from "../assets/UIUX/home-UI-z2.crop.webp";
import z3 from "../assets/UIUX/home-UI-z3.crop.webp";
import z4 from "../assets/UIUX/home-UI-z4.crop.webp";
import z5 from "../assets/UIUX/home-UI-z5.crop.webp";
import z6 from "../assets/UIUX/home-UI-z6.crop.webp";

export default function HomeParaUI() {
  return (
    <>
      <div className="relative h-full overflow-hidden [contain:layout_paint]">
        <ParallaxLayer strength={0.2} zIndex={7}>
          <CroppedImage
            className="pointer-events-none absolute h-[115%] w-[115%]"
            src={z3}
            meta={crops["home-UI-z3"]}
          />
        </ParallaxLayer>

        <ParallaxLayer strength={0.15} zIndex={6}>
          <CroppedImage
            className="absolute h-[115%] w-[115%]"
            src={z5}
            meta={crops["home-UI-z5"]}
          />
        </ParallaxLayer>

        <ParallaxLayer strength={0.1} zIndex={1}>
          <CroppedImage
            className="absolute h-[115%] w-[115%]"
            src={z6}
            meta={crops["home-UI-z6"]}
          />
        </ParallaxLayer>

        <ParallaxLayer strength={0.125} zIndex={4}>
          <CroppedImage
            className="absolute h-[115%] w-[115%]"
            src={z4}
            meta={crops["home-UI-z4"]}
          />
        </ParallaxLayer>

        <ParallaxLayer strength={0.125} zIndex={2}>
          <CroppedImage
            className="absolute h-[115%] w-[115%]"
            src={z2}
            meta={crops["home-UI-z2"]}
          />
        </ParallaxLayer>

        <ParallaxLayer strength={0.05} zIndex={1}>
          <CroppedImage
            className="absolute h-[115%] w-[115%]"
            src={z1}
            meta={crops["home-UI-z1"]}
          />
        </ParallaxLayer>
      </div>
    </>
  );
}
