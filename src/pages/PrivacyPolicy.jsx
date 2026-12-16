import LegalPage from '../components/LegalPage.jsx';

// Keep this true to what the site does: name every service that handles visitors' data under
// "Services We Use", and ask visitors before any analytics sets a cookie.
const SECTIONS = [
  {
    title: 'Commitment to Privacy',
    text: [
      'The Code Consortium ("we", "our", or "us") is dedicated to protecting the privacy and security of your personal data. This Privacy Policy outlines how we collect, use, store, and disclose information when you visit our website (thecodeconsortium.com, the "Site") or contact us through it.',
    ],
  },
  {
    title: 'Information We Collect',
    text: [
      'We collect what you choose to send us through our forms or by email: your name, your email address, your message and, if you send us a project brief, your company and project details and any files you attach.',
      'We also collect information about visits to the Site, described under Cookies and Analytics below. The companies that host and protect the Site receive basic technical information, such as your IP address and browser type, when your browser loads a page or sends a form.',
    ],
  },
  {
    title: 'How We Use Your Information',
    text: [
      'We use what you send us to reply to you and to discuss the work or product you asked about. We use information about visits to see which pages are useful and to improve the Site. We do not sell, rent or trade your personal data.',
    ],
  },
  {
    title: 'Cookies and Analytics',
    text: [
      'We want to know which pages people find useful, so we count visits to the Site with Cloudflare Web Analytics, which does not use cookies. It shows us which pages are opened, which website or search led there, the country, and the type of device and browser. We look at these as totals, not to identify you. If we ever use analytics that needs cookies, we will ask you first, and you can say no and still use the whole Site.',
      'Some pages save information in your own browser, such as a half-finished project brief or the basket in a demo shop, so that it is still there when you come back. Cloudflare’s check on our forms may use cookies or similar technology to tell people from bots.',
    ],
  },
  {
    title: 'Services We Use',
    text: [
      'These companies handle data for us so that the Site works: GitHub hosts the Site; Cloudflare runs our domain’s DNS, receives our forms, checks that the sender is a person, emails the forms to us and counts visits; Zoho and Spacemail provide our mailboxes; and Google Fonts supplies the typefaces, which means your browser contacts Google when a page loads. They may process data outside Sri Lanka. If we start or stop using a service, we will update this list.',
    ],
  },
  {
    title: 'How Long We Keep It',
    text: [
      'Our forms service does not store your message; it passes it to us by email. We keep emails for as long as we need them to deal with your enquiry and any work that follows, and we delete them when you ask us to, unless the law requires us to keep them.',
    ],
  },
  {
    title: 'Data Security',
    text: [
      'We implement industry-standard administrative, physical, and technical security controls (including encryption and secure access layers) to prevent unauthorized access, destruction, disclosure, or modification of your personal data. However, please note that no method of transmission over the internet is completely secure.',
    ],
  },
  {
    title: 'Your Legal Rights',
    text: [
      'Depending on your geographical location, you may have specific rights regarding your personal information, including the right to request access to the data we hold, correct inaccuracies, or request the complete deletion of your records. To exercise any of these rights, please reach out to us using the contact details provided below.',
    ],
  },
];

export default function PrivacyPolicy() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="December 16, 2026"
      sections={SECTIONS}
      contactTitle="Inquiries and data requests"
      contactText="If you have any questions or data requests related to this Privacy Policy, please email us directly:"
    />
  );
}
