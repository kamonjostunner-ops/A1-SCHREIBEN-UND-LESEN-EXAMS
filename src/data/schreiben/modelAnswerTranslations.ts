export interface TranslatedModelAnswer {
  subject?: string;
  text: string;
}

export interface TranslatedExamModelAnswers {
  teil1FormValues: Record<number, string>;
  teil2: TranslatedModelAnswer;
}

export const modelAnswerTranslations: Record<number, TranslatedExamModelAnswers> = {
  1: {
    teil1FormValues: {
      1: 'Berlin',
      2: 'August 12',
      3: '2 persons',
      4: 'Yes (with breakfast)',
      5: 'Cash (at hotel)',
    },
    teil2: {
      subject: 'Subject: Invitation to my birthday',
      text: `Hello Jan,

On Saturday is my birthday. I am having a party at 6:00 PM at my home on Bergstraße 4. Can you please bring a bottle of cola?

Best regards,
Lukas`,
    },
  },
  2: {
    teil1FormValues: {
      1: 'Brazil',
      2: 'Goethestraße 14, Munich',
      3: '0176-884422',
      4: 'German A1, Monday evening (6:00 PM)',
      5: 'Playing soccer',
    },
    teil2: {
      subject: 'Subject: German course in July',
      text: `Dear Sir or Madam,

I would like to take a German course in Hamburg in July. How much does a four-week course cost? Do you also have a room for me?

Yours sincerely,
Anna Novak`,
    },
  },
  3: {
    teil1FormValues: {
      1: '04.05.2001',
      2: 'Domstraße 7, Cologne',
      3: 'Cologne – Bonn',
      4: '2nd Class',
      5: 'October 1',
    },
    teil2: {
      subject: 'Subject: Visit to Cologne on Sunday',
      text: `Hello Paul,

On Sunday I arrive in Cologne by train at 11:30 AM. Shall we meet in front of the main station? Afterwards we can drink coffee together.

Best regards,
Tim`,
    },
  },
  4: {
    teil1FormValues: {
      1: '28 years',
      2: 'Mainweg 9, Frankfurt',
      3: 'tariq@mail.de',
      4: 'Swimming, Tuesday evening',
      5: 'Student',
    },
    teil2: {
      subject: 'Subject: Appointment on Thursday',
      text: `Dear Sir or Madam,

I have an appointment on Thursday at 10:00 AM. I am sorry, but I have to work. Can I please come on Friday instead?

Yours sincerely,
Sara Demir`,
    },
  },
  5: {
    teil1FormValues: {
      1: '19.11.1996',
      2: 'Poststraße 22',
      3: '20354 Hamburg',
      4: 'Chinese',
      5: 'Movies (DVD) and audiobooks',
    },
    teil2: {
      subject: 'Subject: Help on Sunday!',
      text: `Dear Lisa,

I am moving on Sunday. Can you help me at 10:00 AM? My new apartment is at Parkstraße 5. Afterwards we will eat pizza together!

Best regards,
Nina`,
    },
  },
  6: {
    teil1FormValues: {
      1: 'Dictionary',
      2: '18 Euros',
      3: 'Ringstraße 3, Dresden',
      4: 'May 20',
      5: 'By invoice',
    },
    teil2: {
      subject: 'Subject: Room reservation in August',
      text: `Dear Sir or Madam,

I am coming to Vienna from August 5 to 9. I would like to book a single room for four nights please. How much does the room cost per night?

Yours sincerely,
Mark Weber`,
    },
  },
  7: {
    teil1FormValues: {
      1: 'Rosenweg 11, Stuttgart',
      2: '3 persons',
      3: 'Main train station',
      4: 'Vegetarian (no meat)',
      5: 'Saturday',
    },
    teil2: {
      subject: 'Subject: Cinema tonight',
      text: `Dear Sandra,

I am very sorry, but I cannot go to the cinema today. I am sick and have a fever. Can we go together on Tuesday?

Warm regards,
Eva`,
    },
  },
  8: {
    teil1FormValues: {
      1: 'Friday, May 10',
      2: '7:30 PM',
      3: '5 persons',
      4: 'On the terrace',
      5: '0152-991122',
    },
    teil2: {
      subject: 'Subject: Thank you very much!',
      text: `Hello Thomas,

Thank you very much for your help on the computer yesterday! I would like to invite you for coffee. Shall we meet today at 4:00 PM in the canteen?

Best regards,
David`,
    },
  },
  9: {
    teil1FormValues: {
      1: 'Schillerstraße 10, 04109 Leipzig',
      2: 'DE-44551',
      3: 'Austria',
      4: 'Winter shoes (90 Euros)',
      5: 'November 2',
    },
    teil2: {
      subject: 'Subject: 2-room apartment',
      text: `Dear Mr. Schmidt,

I am interested in your 2-room apartment. How much is the rent including utilities? When can I view the apartment this week?

Yours sincerely,
Elena Klein`,
    },
  },
  10: {
    teil1FormValues: {
      1: '9 years',
      2: 'Katrin Meyer',
      3: '0170-654321',
      4: 'July 1 to 5',
      5: 'Can swim / no nuts',
    },
    teil2: {
      subject: 'Subject: Trip to the lake on Sunday',
      text: `Dear Maria,

On Sunday I am going to the lake at 9:00 AM. Do you have time and would you like to come along? Please bring your swimwear and some fruit!

Best regards,
Paula`,
    },
  },
};
