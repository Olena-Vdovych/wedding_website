import React from "react";
import dayPhone from "./assets/sea/day-phone.webp";
import dayTablet from "./assets/sea/day-tablet.webp";
import dayWide from "./assets/sea/day-wide.webp";
import goldenPhone from "./assets/sea/golden-phone.webp";
import goldenTablet from "./assets/sea/golden-tablet.webp";
import goldenWide from "./assets/sea/golden-wide.webp";
import sunsetPhone from "./assets/sea/sunset-phone.webp";
import sunsetTablet from "./assets/sea/sunset-tablet.webp";
import sunsetWide from "./assets/sea/sunset-wide.webp";
import nightPhone from "./assets/sea/night-phone.webp";
import nightTablet from "./assets/sea/night-tablet.webp";
import nightWide from "./assets/sea/night-wide.webp";

// Нерухоме море за розкладом: для гостей, які вимкнули анімації, і для телефонів без WebGL.
// Картинки намальовані тим самим шейдером: node scripts/render-still-sea.mjs
const SEA = {
  day: { phone: dayPhone, tablet: dayTablet, wide: dayWide },
  golden: { phone: goldenPhone, tablet: goldenTablet, wide: goldenWide },
  sunset: { phone: sunsetPhone, tablet: sunsetTablet, wide: sunsetWide },
  night: { phone: nightPhone, tablet: nightTablet, wide: nightWide },
};

// Усі чотири години лежать одна на одній, тож після дотику небо міняється без очікування
export default function StillSea({ phase }) {
  return (
    <div aria-hidden="true">
      {Object.entries(SEA).map(([name, src]) => (
        <picture key={name}>
          <source media="(min-width: 1024px)" srcSet={src.wide} />
          <source media="(min-width: 600px)" srcSet={src.tablet} />
          <img src={src.phone} alt="" className={name === phase ? "film-still is-shown" : "film-still"} />
        </picture>
      ))}
    </div>
  );
}
