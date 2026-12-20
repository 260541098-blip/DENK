export function calcFotosentez({ light, dist, temp, co2 }) {
  const effLight = Math.min(100, Math.round(light * (30 / Math.max(10, dist))));
  const tempFactor = Math.max(0.05, 1 - Math.abs(temp - 28) / 28);
  const co2Factor = co2 === 1 ? 0.65 : co2 === 2 ? 1.0 : 1.2;
  const rate = effLight <= 2 ? 0 : Math.min(52, Math.round((effLight * 0.48) * tempFactor * co2Factor));
  let note = 'Işık, uygun sıcaklık (25–30 °C) ve CO₂ fotosentez hızını dengeli biçimde artırır.';
  if (light === 0) note = 'Işık yokken fotosentez durur; oksijen kabarcığı oluşmaz.';
  else if (temp > 40) note = 'Sıcaklık 40 °C üzerine çıktığında enzim yapısı bozulmaya başlar ve hız düşer.';
  else if (temp < 10) note = 'Çok düşük sıcaklıkta fotosentez oldukça yavaşlar.';
  else if (dist <= 15 && light >= 70) note = 'Lamba yaklaştıkça ve ışık arttıkça kabarcık hızı belirgin biçimde yükselir.';
  return { effLight, rate, note };
}
