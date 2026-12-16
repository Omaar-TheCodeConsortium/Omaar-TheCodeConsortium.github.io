import LegalPage from '../components/LegalPage.jsx';

const SECTIONS = [
  {
    title: 'Acceptance of Terms',
    text: [
      'Welcome to The Code Consortium. By accessing or using our website located at thecodeconsortium.com (the "Site") or any software, products, or services provided by us (collectively, the "Services"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, please do not access or use our Services.',
    ],
  },
  {
    title: 'Provision of Services',
    text: [
      'The Code Consortium builds and runs its own software products, and designs and builds websites for businesses. Products and projects you pay for are covered by their own agreement with you, and if that agreement differs from these Terms, the agreement applies. We may change or withdraw parts of the Site at any time.',
    ],
  },
  {
    title: 'Demos',
    text: [
      'The Site includes demos that use sample companies, people, prices and reviews. Orders, bookings and payments made in a demo are not real. Please do not enter personal or payment details in one.',
    ],
  },
  {
    title: 'Intellectual Property Rights',
    text: [
      'All materials on the Site, including text, graphics, logos, images, design components, software tools, and their layout and assembly, are the exclusive property of The Code Consortium or its licensors. You are granted a limited, non-exclusive, non-transferable license to access the Site for personal, non-commercial informational purposes only. No content may be reproduced, distributed, or modified without our express prior written permission.',
    ],
  },
  {
    title: 'User Conduct & Security',
    text: [
      'You agree not to use the Site or Services in any manner that could disable, overburden, damage, or impair our infrastructure or interfere with any other party\'s use. You are prohibited from attempting to gain unauthorized access to any system accounts, servers, or database networks associated with The Code Consortium through hacking, password mining, or any other means.',
    ],
  },
  {
    title: 'Limitation of Liability',
    text: [
      'To the maximum extent permitted by applicable law, The Code Consortium, its officers, partners, and employees shall not be liable for any direct, indirect, incidental, special, exemplary, or consequential damages resulting from your access to or inability to access the Site or Services, even if we have been advised of the possibility of such damages.',
    ],
  },
  {
    title: 'Governing Law & Jurisdiction',
    text: [
      'These Terms and any agreements between you and The Code Consortium shall be governed by and construed in accordance with the laws of Sri Lanka, without giving effect to any principles of conflicts of law. Any legal suit, action, or proceeding arising out of or related to these Terms shall be instituted exclusively in the competent courts of Sri Lanka.',
    ],
  },
];

export default function TermsOfService() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="December 16, 2026"
      sections={SECTIONS}
      contactTitle="Contact information"
      contactText="If you have any inquiries regarding these Terms of Service, please contact us at:"
    />
  );
}
