import type { FaqItem } from '../types';

export const faqs: FaqItem[] = [
  {
    id: 'how-it-works',
    question: 'How does Curbside Health work?',
    answer:
      'Choose a condition, answer a few health questions, and a licensed doctor reviews your case. For secure online visits you receive a care plan within hours; for video visits you meet live with a physician.',
  },
  {
    id: 'licensed-doctors',
    question: 'Are the doctors licensed?',
    answer:
      'Yes. Every physician on our platform is licensed in Texas and vetted before joining. We verify credentials and monitor quality of care continuously.',
  },
  {
    id: 'prescriptions',
    question: 'Can I get prescriptions through Curbside?',
    answer:
      'When clinically appropriate, your doctor may prescribe medication and send it to your preferred pharmacy. Controlled substances and certain medications may not be available via telehealth.',
  },
  {
    id: 'insurance',
    question: 'Do you accept insurance?',
    answer:
      'Curbside Health is self-pay. We don\'t bill insurance, so there is no claim to file and no surprise bill later. You see the flat fee for your visit before you start.',
  },
  {
    id: 'visit-fee',
    question: 'What does the visit fee cover?',
    answer:
      'The fee covers your visit with a Curbside physician only. If you are prescribed medication, you pay for it separately at your pharmacy, at the pharmacy\'s own price.',
  },
  {
    id: 'privacy',
    question: 'Is my health information private?',
    answer:
      'Absolutely. We follow HIPAA guidelines and use encrypted connections for all data. Your medical information is never sold to third parties.',
  },
  {
    id: 'emergencies',
    question: 'Can I use this for emergencies?',
    answer:
      'No. Curbside Health is not for medical emergencies. If you are experiencing a life-threatening situation, call 911 or go to your nearest emergency room immediately.',
  },
  {
    id: 'states',
    question: 'Which states do you serve?',
    answer:
      'We currently serve patients who are in Texas at the time of their visit. If you are outside Texas, please seek care from a clinician licensed in your state.',
  },
  {
    id: 'cancel-subscription',
    question: 'How do I cancel a subscription plan?',
    answer:
      'You can cancel any subscription from your account settings at any time. You will retain access through the end of your current billing period.',
  },
];

export const homeFaqTeaser = faqs.slice(0, 5);
