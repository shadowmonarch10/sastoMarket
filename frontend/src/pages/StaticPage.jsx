import React from 'react';

const CONTENT = {
  about: {
    title: 'About SastoMarket',
    body: 'We started SastoMarket with a familiar Kathmandu problem: the thing you need is available somewhere, but finding that somewhere after work is a whole second errand. So this small CSC370 course project brings useful electronics, everyday wear, kitchen essentials and self-care into one modest catalogue. We picture the first parcels leaving a desk in Kathmandu for a student in Pokhara, a family in Biratnagar, or a home preparing for Dashain. The products are fictional, the demo accounts are real enough to test, and the spirit is deliberately local.',
  },
  contact: {
    title: 'Contact Us',
    body: 'Have a question about an order or a product? Reach the SastoMarket team at support@sastomarket.com or call our demo support line at 01-4000000 (Kathmandu). This is a coursework demonstration; no real support line is monitored.',
  },
  privacy: {
    title: 'Privacy Policy',
    body: 'SastoMarket only collects the information needed to process orders: your name, contact details and delivery address. Passwords are hashed and never stored in plain text. We do not sell customer data. This policy is provided for demonstration purposes as part of a CSC370 coursework project.',
  },
  terms: {
    title: 'Terms & Conditions',
    body: 'By using SastoMarket you agree to provide accurate order and shipping information and to use the demo payment flows (eSewa sandbox or simulation) for testing only. This is an academic project and is not a real commercial marketplace.',
  },
  returns: {
    title: 'Returns Policy',
    body: 'Eligible items can be returned within 7 days of delivery in their original condition. Contact customer service with your order number to start a return. (Demonstration policy for coursework purposes.)',
  },
};

export default function StaticPage({ page }) {
  const content = CONTENT[page] || CONTENT.about;
  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <h1 className="text-2xl font-semibold mb-4">{content.title}</h1>
      <p className="text-charcoal/70 leading-relaxed">{content.body}</p>
    </div>
  );
}
