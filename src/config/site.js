export const SITE = {
  name: 'Tachyon Intelligence Private Limited',
  legalName: 'TACHYON INTELLIGENCE PRIVATE LIMITED',
  cin: 'U62099KA2026PTC233281',
  address: 'No 4253 2nd A Main Road, Girinagar 4th Phase BDA, Banashankari III Stage, Bangalore South, Bangalore - 560085, Karnataka',
  tagline: 'Intelligence at the Speed of Thought.',

  email: 'connect@tachyonintelligence.si',

  // Optional: a POST endpoint for the contact form. While empty, the form hands the
  // composed enquiry to WhatsApp so nothing is silently dropped.
  contactEndpoint: import.meta.env.VITE_CONTACT_ENDPOINT || '',

  phones: [
    { display: '+91 99010 56155', tel: '+919901056155', wa: '919901056155' },
  ],

  footerPhones: ['9901056155', '8123519020'],

  socials: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/company/tachyon-intelligence/home/' },
    { label: 'Instagram', url: 'https://www.instagram.com/tachyonintelligence.si/' },
  ],
}

export const NAV = [
  { id: 'home', label: 'Home' },
  { id: 'technology', label: 'Technology' },
  { id: 'solutions', label: 'Solutions' },
  { id: 'products', label: 'Products' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
]

export const asset = (path) => `${import.meta.env.BASE_URL}${path}`
