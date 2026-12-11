export const SIGNS = [
  ['aries', 'الحمل'], ['taurus', 'الثور'], ['gemini', 'الجوزاء'], ['cancer', 'السرطان'],
  ['leo', 'الأسد'], ['virgo', 'العذراء'], ['libra', 'الميزان'], ['scorpio', 'العقرب'],
  ['sagittarius', 'القوس'], ['capricorn', 'الجدي'], ['aquarius', 'الدلو'], ['pisces', 'الحوت']
];
export const PERIODS = [['today', 'اليوم'], ['week', 'الأسبوع'], ['month', 'الشهر'], ['year', 'السنة']];
export const STYLE_TAG = '<link rel="stylesheet" href="/assets/css/forecast-period-nav.css?v=1">';
export function forecastNav(slug, current) {
  const links = PERIODS.map(([key, label]) => {
    const href = slug ? '/signs/' + slug + '/' + key + '/' : '/signs/?period=' + key + '#free-forecasts';
    const active = slug && key === current ? ' aria-current="page"' : '';
    return '<a href="' + href + '" data-af-period-link="' + key + '"' + active + '>' + label + '</a>';
  }).join('');
  return '<nav class="af-period-nav" aria-label="فترات توقعات الأبراج">' + links + '</nav>';
}
export function signCalendarLink(slug) {
  return '<a class="af-calendar-link" href="/today/?sign=' + slug + '">التقويم اليومي العام</a>';
}
