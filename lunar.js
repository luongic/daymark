// Lunar dates, after Ho Ngoc Duc's algorithm. New moons and solar terms are taken in
// the country's own time zone: UTC+7 for Vietnam, UTC+9 for Korea. The difference moves
// some months, and even the lunar new year in some years, by a day or more.
window.DayMarkLunar = (() => {
  'use strict';
  // The formulas are only reliable for the centuries around the present.
  const firstYear = 1900, lastYear = 2199;
  const stems = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  const branches = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  const rad = Math.PI / 180;
  const sin = degrees => Math.sin(degrees * rad);
  const julianDay = (year, month, day) => Math.round(Date.UTC(year, month - 1, day) / 864e5) + 2440588;

  function calendar(timeZone) {
    const newMoons = new Map();
    // Local day number of the k-th new moon after 1900-01-01.
    function newMoon(k) {
      if (newMoons.has(k)) return newMoons.get(k);
      const T = k / 1236.85, T2 = T * T, T3 = T2 * T;
      const sun = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
      const moon = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
      const node = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
      const mean = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3
        + 0.00033 * sin(166.56 + 132.87 * T - 0.009173 * T2);
      const correction = (0.1734 - 0.000393 * T) * sin(sun) + 0.0021 * sin(2 * sun)
        - 0.4068 * sin(moon) + 0.0161 * sin(2 * moon) - 0.0004 * sin(3 * moon)
        + 0.0104 * sin(2 * node) - 0.0051 * sin(sun + moon) - 0.0074 * sin(sun - moon)
        + 0.0004 * sin(2 * node + sun) - 0.0004 * sin(2 * node - sun) - 0.0006 * sin(2 * node + moon)
        + 0.0010 * sin(2 * node - moon) + 0.0005 * sin(2 * moon + sun);
      const delta = T < -11
        ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
        : -0.000278 + 0.000265 * T + 0.000262 * T2;
      const day = Math.floor(mean + correction - delta + 0.5 + timeZone / 24);
      newMoons.set(k, day);
      return day;
    }

    // Which twelfth of the sun's yearly path the local day starts in (0-11).
    function sunSector(day) {
      const T = (day - 0.5 - timeZone / 24 - 2451545) / 36525, T2 = T * T;
      const anomaly = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
      const longitude = 280.46645 + 36000.76983 * T + 0.0003032 * T2
        + (1.914600 - 0.004817 * T - 0.000014 * T2) * sin(anomaly)
        + (0.019993 - 0.000101 * T) * sin(2 * anomaly) + 0.000290 * sin(3 * anomaly);
      return Math.floor((longitude % 360 + 360) % 360 / 30);
    }

    // Index of the new moon that starts month 11, the month of the winter solstice.
    function month11(year) {
      const k = Math.floor((julianDay(year, 12, 31) - 2415021) / 29.530588853);
      return sunSector(newMoon(k)) >= 9 ? k - 1 : k;
    }

    function convert(date) {
      const year = date.getFullYear();
      if (year < firstYear || year > lastYear) return null;
      const today = julianDay(year, date.getMonth() + 1, date.getDate());
      let k = Math.floor((today - 2415021.076998695) / 29.530588853) + 1;
      while (newMoon(k) > today) k--;
      let start = month11(year);
      let lunarYear = year + 1;
      if (start > k) {
        start = month11(year - 1);
        lunarYear = year;
      }
      let position = k - start;
      let leap = false;
      // Thirteen months between two solstices: the first one without a major term is the leap month.
      if (month11(lunarYear) - start === 13) {
        let extra = 1;
        while (sunSector(newMoon(start + extra)) !== sunSector(newMoon(start + extra + 1))) extra++;
        leap = position === extra;
        if (position >= extra) position--;
      }
      const month = (position + 10) % 12 + 1;
      if (month >= 11 && position < 2) lunarYear--;
      return {
        day:today - newMoon(k) + 1, month, leap, year:lunarYear,
        yearName:stems[(lunarYear + 6) % 10] + ' ' + branches[(lunarYear + 8) % 12]
      };
    }
    return convert;
  }
  const calendars = {7:calendar(7), 9:calendar(9)};
  return {convert:(date, timeZone = 7) => calendars[timeZone](date)};
})();
