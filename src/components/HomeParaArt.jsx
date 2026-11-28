import ParallaxLayer from "./ParallaxLayer";
import CroppedImage from "./CroppedImage";
import crops from "../assets/homeCrops.json";

import z1 from "../assets/art/home-illustration-z101.webp";

import z3 from "../assets/art/home-illustration-z103.crop.webp";

import z5 from "../assets/art/home-illustration-z105.crop.webp";
import z6 from "../assets/art/home-illustration-z106.crop.webp";
import z7 from "../assets/art/home-illustration-z107.webp";
import z8 from "../assets/art/home-illustration-z108.webp";
import z9 from "../assets/art/home-illustration-z109.crop.webp";

// import pixiv from "../assets/logo/pixiv.svg";

export default function HomeParaArt() {
  return (
    <>
      <div className="relative h-full overflow-hidden [contain:layout_paint]">
        {/* p網按鈕
        <div
          className="absolute bottom-10 right-10 z-10 cursor-pointer"
          style={{ filter: "brightness(0) invert(1)" }}
          onClick={() =>
            window
              .open("https://www.pixiv.net/artworks/137194516", "_blank")
              .focus()
          }
        >
          <img src={pixiv} className="mask h-6 w-6" />
        </div>
          */}

        <img
          className="absolute h-full w-full object-cover object-center"
          src={z1}
        />

        <ParallaxLayer strength={0.03} zIndex={3}>
          <CroppedImage
            className="absolute h-full w-full scale-[103%]"
            src={z3}
            meta={crops["home-illustration-z103"]}
          />
        </ParallaxLayer>

        <ParallaxLayer strength={0.05} zIndex={5}>
          <CroppedImage
            className="absolute h-full w-full scale-[105%]"
            src={z5}
            meta={crops["home-illustration-z105"]}
          />
        </ParallaxLayer>

        <ParallaxLayer strength={0.1} zIndex={6}>
          <CroppedImage
            className="absolute h-full w-full scale-[110%]"
            src={z6}
            meta={crops["home-illustration-z106"]}
          />
        </ParallaxLayer>

        <ParallaxLayer strength={0.1} zIndex={7}>
          <img
            className="absolute h-full w-full scale-[110%] object-cover object-center"
            src={z7}
          />
        </ParallaxLayer>

        <ParallaxLayer strength={0.15} zIndex={8}>
          <img
            className="absolute h-full w-full scale-[115%] object-cover object-center"
            src={z8}
          />
        </ParallaxLayer>

        <ParallaxLayer strength={0.25} zIndex={9}>
          <CroppedImage
            className="pointer-events-none absolute h-full w-full"
            src={z9}
            meta={crops["home-illustration-z109"]}
          />
        </ParallaxLayer>
      </div>
    </>
  );
}
