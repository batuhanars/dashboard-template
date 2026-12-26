import type { Locale } from '@/stores/ui'

interface SampleArticle {
  title: string
  summary: string
  tags: string[]
  html: string
}

/** Editörün dolu açılması için örnek yazı. */
export const sampleArticles: Record<Locale, SampleArticle> = {
  tr: {
    title: 'Küçük salonlar için mobilya seçme rehberi',
    summary: 'Dar bir salonu ferah gösteren ölçüler, renkler ve yerleşim önerileri.',
    tags: ['salon', 'rehber'],
    html: `<p>Küçük bir salonu <strong>ferah</strong> göstermek için az eşya almak yetmez; <em>doğru ölçüde</em> eşya seçmek gerekir. Bu rehberde ölçü almaktan renge kadar bütün adımları topladık.</p>
<h2>Önce ölçü alın</h2>
<p>Alışverişe çıkmadan şu üç ölçüyü yazın:</p>
<ol><li><p>Duvarların uzunluğu ve kapının açıldığı yön</p></li><li><p>Pencerenin yerden yüksekliği</p></li><li><p>Yürüme yolu için kalan boşluk, <u>en az 70 cm</u></p></li></ol>
<blockquote><p>Koltuğun yerini kâğıt bantla zemine çizin. Etrafında rahat dolaşabiliyorsanız ölçü doğrudur.</p></blockquote>
<h2>Hangi koltuk nereye?</h2>
<table><tbody><tr><th><p>Salon</p></th><th><p>Koltuk</p></th><th><p>Genişlik</p></th></tr><tr><td><p>10–14 m²</p></td><td><p>İkili koltuk ve berjer</p></td><td><p>150–170 cm</p></td></tr><tr><td><p>15–20 m²</p></td><td><p>Üçlü koltuk</p></td><td><p>200–220 cm</p></td></tr></tbody></table>
<h3>Renk ve ışık</h3>
<ul><li><p>Duvarla yakın tonda koltuk yer kaplamıyormuş gibi durur.</p></li><li><p>Ayaklı mobilya zemini gösterir, oda geniş görünür.</p></li></ul>
<p>Kararsız kaldıysanız <a href="https://example.com/iletisim">bize yazın</a>, ölçülerinize göre öneri hazırlayalım.</p>`,
  },
  en: {
    title: 'How to choose furniture for a small living room',
    summary: 'Sizes, colours and layouts that make a narrow living room feel open.',
    tags: ['living room', 'guide'],
    html: `<p>Making a small living room feel <strong>open</strong> takes more than buying less; you need furniture of the <em>right size</em>. This guide covers every step from measuring to colour.</p>
<h2>Measure first</h2>
<p>Write down these three before you shop:</p>
<ol><li><p>Wall lengths and which way the door opens</p></li><li><p>Window height from the floor</p></li><li><p>Space left for walking, <u>at least 70 cm</u></p></li></ol>
<blockquote><p>Mark the sofa on the floor with paper tape. If you can walk around it easily, the size is right.</p></blockquote>
<h2>Which sofa goes where?</h2>
<table><tbody><tr><th><p>Room</p></th><th><p>Sofa</p></th><th><p>Width</p></th></tr><tr><td><p>10–14 m²</p></td><td><p>Loveseat and armchair</p></td><td><p>150–170 cm</p></td></tr><tr><td><p>15–20 m²</p></td><td><p>Three-seater</p></td><td><p>200–220 cm</p></td></tr></tbody></table>
<h3>Colour and light</h3>
<ul><li><p>A sofa close to the wall colour seems to take less space.</p></li><li><p>Furniture on legs shows the floor, so the room looks wider.</p></li></ul>
<p>Not sure yet? <a href="https://example.com/contact">Write to us</a> and we will suggest something for your measurements.</p>`,
  },
}
