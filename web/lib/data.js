/* Static shop data (images, colours, sizes, cities). */
export const IMAGES = {
  hero:    'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=80',
  about:   'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=900&q=80',
  products: {
    mkhzania:    'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
    modern:      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=80',
    velvetGirls: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=800&q=80',
    velvetWomen: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=800&q=80',
    aaqad:       'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80',
    kaftan:      'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=800&q=80',
    khimar:      'https://images.unsplash.com/photo-1485462537746-965f33f7f6a7?auto=format&fit=crop&w=800&q=80',
    girlsDress:  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80'
  },
  gallery: [
    'https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1479064555552-3ef4979f8908?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1551232864-3f0890e580d9?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=700&q=80'
  ],
  // Customers wearing our jellabas. Add real photos here: 'images/customer-1.jpg', …
  // Square photos look best. An empty list hides the section.
  customers: [],
  // Paste real customer message screenshots here (WhatsApp / Instagram DMs).
  reviewScreenshots: [
    'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?auto=format&fit=crop&w=700&q=80'
  ]
};

export const COLORS = {
  emerald:  { hex: '#0F3D2E', ar: 'أخضر زمردي', fr: 'Vert émeraude', en: 'Emerald green' },
  gold:     { hex: '#C9A24D', ar: 'ذهبي',        fr: 'Or',            en: 'Gold' },
  black:    { hex: '#1A1A1A', ar: 'أسود',        fr: 'Noir',          en: 'Black' },
  ivory:    { hex: '#FBF7EE', ar: 'عاجي',        fr: 'Ivoire',        en: 'Ivory' },
  burgundy: { hex: '#6E1F2E', ar: 'نبيتي',       fr: 'Bordeaux',      en: 'Burgundy' },
  navy:     { hex: '#1E2A44', ar: 'كحلي',        fr: 'Bleu marine',   en: 'Navy blue' },
  rose:     { hex: '#C98B8B', ar: 'وردي',        fr: 'Rose poudré',   en: 'Dusty rose' },
  olive:    { hex: '#5C6B3C', ar: 'زيتوني',      fr: 'Olive',         en: 'Olive' }
};

export const SIZE_SETS = {
  adult: ['S', 'M', 'L', 'XL', 'XXL'],
  numeric: ['38', '40', '42', '44', '46', '48'],
  kids: [
    { v: '2-3',   ar: '2-3 سنوات', fr: '2-3 ans',   en: '2-3 yrs' },
    { v: '4-5',   ar: '4-5 سنوات', fr: '4-5 ans',   en: '4-5 yrs' },
    { v: '6-7',   ar: '6-7 سنوات', fr: '6-7 ans',   en: '6-7 yrs' },
    { v: '8-9',   ar: '8-9 سنوات', fr: '8-9 ans',   en: '8-9 yrs' },
    { v: '10-11', ar: '10-11 سنة', fr: '10-11 ans', en: '10-11 yrs' }
  ]
};

export const CITIES = ['الدار البيضاء|Casablanca|Casablanca', 'الرباط|Rabat|Rabat', 'سلا|Salé|Salé', 'تمارة|Témara|Témara',
  'مراكش|Marrakech|Marrakech', 'فاس|Fès|Fès', 'مكناس|Meknès|Meknès', 'طنجة|Tanger|Tangier',
  'تطوان|Tétouan|Tétouan', 'أكادير|Agadir|Agadir', 'وجدة|Oujda|Oujda', 'القنيطرة|Kénitra|Kénitra',
  'آسفي|Safi|Safi', 'الجديدة|El Jadida|El Jadida', 'الناظور|Nador|Nador', 'بني ملال|Béni Mellal|Béni Mellal',
  'المحمدية|Mohammedia|Mohammedia', 'خريبكة|Khouribga|Khouribga', 'سطات|Settat|Settat', 'العيون|Laâyoune|Laâyoune',
  'الداخلة|Dakhla|Dakhla', 'الرشيدية|Errachidia|Errachidia', 'ورزازات|Ouarzazate|Ouarzazate',
  'العرائش|Larache|Larache', 'الحسيمة|Al Hoceima|Al Hoceima'];
