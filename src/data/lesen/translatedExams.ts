import { ExamModel } from '../../types/lesenExam';
import { LanguageMode } from '../../utils/lesen/i18n';

export const ENGLISH_INSTRUCTIONS = {
  teil1: 'Read the two texts and tasks 1 through 5. Decide: Are the statements True (Richtig) or False (Falsch)?',
  teil2: 'Read tasks 6 through 10 and the ads/websites. Which option fits best? Choose a or b.',
  teil3: 'Read texts 11 through 15 (public signs and notices). Decide: Is each statement True (Richtig) or False (Falsch)?',
};

type TranslatedLesenPatch = {
  title: string;
  theme: string;
  teil1: Partial<ExamModel['teil1']>;
  teil2: Partial<ExamModel['teil2']>;
  teil3: Partial<ExamModel['teil3']>;
};

export const translatedLesenExams: Record<number, TranslatedLesenPatch> = {
  1: {
    title: 'A1 Practice Set 01: Housing, Flat Hunting & House Rules',
    theme: 'Housing & Neighborhood',
    teil1: {
      instruction: ENGLISH_INSTRUCTIONS.teil1,
      contextDescription: 'Two short messages about a new apartment and a weekend gathering.',
      message1: {
        label: 'Email 1 (Items 1–3)',
        sender: 'Lukas',
        recipient: 'Julia',
        subject: 'My new apartment',
        greeting: 'Hello Julia,',
        body: 'I finally found an apartment in Berlin! It has two rooms, a small kitchen, and a balcony. The rent is 550 euros. On Saturday at 4:00 PM I am throwing a small party. Are you coming too? You do not need to buy anything; I already have pizza and cola.',
        signoff: 'Best regards,\nLukas',
      },
      message2: {
        label: 'Message 2 (Items 4–5)',
        sender: 'Sabine',
        recipient: 'Mr. Becker',
        subject: 'Key for Room 4',
        greeting: 'Dear Mr. Becker,',
        body: 'Unfortunately, I am not in the office today. I am at the doctor in the city. My colleague Paul will give you the key for your new apartment this afternoon at 2:00 PM. Please call Paul at 0171-223344.',
        signoff: 'Kind regards,\nSabine Klein',
      },
      beispiel: { statement: 'Lukas now lives in Berlin.', answer: 'Richtig' },
      items: [
        { id: 'a1-e1-1', number: 1, statement: "Lukas's apartment has three rooms.", correctAnswer: 'Falsch', textReference: 'Email 1', justification: 'It says: "It has two rooms".' },
        { id: 'a1-e1-2', number: 2, statement: "Lukas's party starts on Saturday afternoon.", correctAnswer: 'Richtig', textReference: 'Email 1', justification: '"On Saturday at 4:00 PM I am throwing a small party."' },
        { id: 'a1-e1-3', number: 3, statement: 'Julia should bring drinks to the party.', correctAnswer: 'Falsch', textReference: 'Email 1', justification: '"You do not need to buy anything; I already have pizza and cola."' },
        { id: 'a1-e1-4', number: 4, statement: 'Sabine is working in the office all day today.', correctAnswer: 'Falsch', textReference: 'Message 2', justification: 'She is not in the office; she is at the doctor.' },
        { id: 'a1-e1-5', number: 5, statement: 'Mr. Becker will get the key from Paul.', correctAnswer: 'Richtig', textReference: 'Message 2', justification: '"My colleague Paul will give you the key".' },
      ],
    },
    teil2: {
      instruction: ENGLISH_INSTRUCTIONS.teil2,
      contextDescription: 'You are looking for housing, furniture, and local services.',
      beispiel: {
        situation: 'You want to buy an inexpensive chair on the weekend.',
        optionA: { title: 'Flea Market at the Park', headerOrUrl: 'www.flohmarkt-berlin.de', body: 'Every Saturday and Sunday 9 AM – 4 PM. Old and new chairs starting at 5 euros!' },
        optionB: { title: 'Design Furniture Store', headerOrUrl: 'www.luxus-moebel.de', body: 'Modern sofas and designer chairs from Italy. Prices from 450 euros.' },
        answer: 'a',
      },
      situations: [
        {
          id: 'a1-e1-6', number: 6, situation: 'You are looking for a room in a shared apartment (WG) in the city center.',
          optionA: { title: 'Shared Flat Room City Center', headerOrUrl: 'www.wg-gesucht-stadt.de', body: 'Nice room (16 sqm) right at Alexanderplatz. 380 euros utilities included. Available immediately!' },
          optionB: { title: 'Holiday House by the Lake', headerOrUrl: 'www.urlaub-brandenburg.de', body: 'Large house in the forest, 40 km outside the city. Only for summer holidays (1 week).' },
          correctAnswer: 'a',
        },
        {
          id: 'a1-e1-7', number: 7, situation: 'You need a handyman because your lamp is broken.',
          optionA: { title: 'Flower World', headerOrUrl: 'www.blumen-welt.de', body: 'Fresh flowers and trees for your balcony. Same-day delivery.' },
          optionB: { title: 'Electro-Help Fast', headerOrUrl: 'www.elektro-schnell.de', body: 'We repair lamps, cables, and outlets at your home. Tel. 030-998877.' },
          correctAnswer: 'b',
        },
        {
          id: 'a1-e1-8', number: 8, situation: 'You have many boxes and want to rent a small van for moving.',
          optionA: { title: 'Auto Rental City', headerOrUrl: 'www.automiete-umzug.de', body: 'Small buses and vans for your move. Only 39 euros per day.' },
          optionB: { title: 'Driving School Green', headerOrUrl: 'www.fahrschule-gruen.de', body: 'Driving license classes in the evening. Starts every Monday at 6:00 PM.' },
          correctAnswer: 'a',
        },
        {
          id: 'a1-e1-9', number: 9, situation: 'You want to buy fresh bread on Sunday morning.',
          optionA: { title: 'Bakery Sunshine', headerOrUrl: 'www.baeckerei-sonne.de', body: 'Monday to Saturday: 6:30 AM – 6:00 PM. Closed on Sundays.' },
          optionB: { title: 'Bakery Müller on the Corner', headerOrUrl: 'www.baecker-mueller.de', body: 'Open every day! Fresh rolls and bread on Sundays from 7:30 AM to 12:00 PM as well.' },
          correctAnswer: 'b',
        },
        {
          id: 'a1-e1-10', number: 10, situation: 'You are searching online for beginner German classes in the evening.',
          optionA: { title: 'Evening Language School', headerOrUrl: 'www.deutsch-abend.de', body: 'A1.1 course every Tuesday and Thursday from 6:30 PM to 8:30 PM.' },
          optionB: { title: 'German for Kids', headerOrUrl: 'www.kinder-lernen.de', body: 'Morning playgroup (9–11 AM) for children aged 4 to 6.' },
          correctAnswer: 'a',
        },
      ],
    },
    teil3: {
      instruction: ENGLISH_INSTRUCTIONS.teil3,
      contextDescription: 'Public signs and notices in an apartment building and city.',
      beispiel: { locationLabel: 'Front Door', signTitle: 'PLEASE CLOSE', signBody: 'Please close the front door after 9:00 PM.', statement: 'In the evening you should close the front door.', answer: 'Richtig' },
      items: [
        { id: 'a1-e1-11', number: 11, locationLabel: 'Hallway', signTitle: 'BICYCLES', signBody: 'Please do not leave bicycles in the hallway!\nUse the courtyard behind the house.', statement: 'You are allowed to leave your bicycle in the hallway.', correctAnswer: 'Falsch' },
        { id: 'a1-e1-12', number: 12, locationLabel: 'Elevator', signTitle: 'ELEVATOR OUT OF ORDER', signBody: 'The elevator is not running today.\nPlease use the stairs.', statement: 'You cannot use the elevator today.', correctAnswer: 'Richtig' },
        { id: 'a1-e1-13', number: 13, locationLabel: 'Parcel Shop', signTitle: 'PARCEL SHOP', signBody: 'Opening hours: Mon–Fri 10:00 AM – 6:00 PM\nLunch break: 1:00 PM – 2:00 PM', statement: 'At 1:30 PM you can pick up parcels here.', correctAnswer: 'Falsch' },
        { id: 'a1-e1-14', number: 14, locationLabel: 'Garden / Courtyard', signTitle: 'DOGS', signBody: 'Dogs are allowed in the garden,\nbut please always keep them on a leash.', statement: 'You are allowed to walk your dog in the garden.', correctAnswer: 'Richtig' },
        { id: 'a1-e1-15', number: 15, locationLabel: 'Laundry Room', signTitle: 'WASHING MACHINE', signBody: 'Please do not wash laundry after 10:00 PM.\nThank you for your understanding!', statement: 'You are allowed to do laundry at 11:00 PM.', correctAnswer: 'Falsch' },
      ],
    },
  },
};

// Concise authentic English Option B patches for sets 2-10
const genericSetPatches: Record<number, { title: string; theme: string; t1Desc: string; t2Desc: string; t3Desc: string }> = {
  2: { title: 'A1 Practice Set 02: Travel, Trains & Excursions', theme: 'Travel & Transport', t1Desc: 'Two short messages about a train trip and a weekend in Munich.', t2Desc: 'Planning a trip and checking travel offers online.', t3Desc: 'Signs at the train station, on the train, and at the hotel.' },
  3: { title: 'A1 Practice Set 03: Shopping, Supermarket & Prices', theme: 'Shopping & Prices', t1Desc: 'Two short messages about grocery shopping and a store sale.', t2Desc: 'Finding shops and products in Hamburg.', t3Desc: 'Signs at the supermarket, department store, and bakery.' },
  4: { title: 'A1 Practice Set 04: Doctor Visit, Health & Sports', theme: 'Health & Doctor Visits', t1Desc: 'Two messages about a doctor appointment and a sports class.', t2Desc: 'Searching for doctors, clinics, and sports clubs.', t3Desc: 'Signs at the doctor office, swimming pool, and pharmacy.' },
  5: { title: 'A1 Practice Set 05: German Course, School & Library', theme: 'Learning & School', t1Desc: 'Two messages about a German class and a study group.', t2Desc: 'Looking for language courses, books, and learning websites.', t3Desc: 'Signs in the language school and public library.' },
  6: { title: 'A1 Practice Set 06: Work, Office & Schedules', theme: 'Work & Career', t1Desc: 'Two messages about office work and a team meeting.', t2Desc: 'Job listings, coworking spaces, and lunch services.', t3Desc: 'Signs in an office building and company canteen.' },
  7: { title: 'A1 Practice Set 07: Leisure, Cinema & Weekend', theme: 'Leisure & Hobbies', t1Desc: 'Two messages about weekend plans at the cinema and zoo.', t2Desc: 'Looking for weekend hobbies and cultural events in Vienna.', t3Desc: 'Signs at the cinema, zoo, and city park.' },
  8: { title: 'A1 Practice Set 08: Restaurant, Café & Dining', theme: 'Food & Drink', t1Desc: 'Two messages about meeting at a café and booking a dinner table.', t2Desc: 'Searching for restaurants, delivery services, and bakeries.', t3Desc: 'Signs in restaurants, cafés, and bistros.' },
  9: { title: 'A1 Practice Set 09: Bank, Post Office & City Hall', theme: 'Bank, Post & Services', t1Desc: 'Two messages about picking up a bank card and a parcel.', t2Desc: 'City registration, postal shipping, locksmith, and photo studio.', t3Desc: 'Signs at the post office, bank, and city hall.' },
  10: { title: 'A1 Practice Set 10: Invitations, Parties & Family', theme: 'Invitations & Family', t1Desc: 'Two messages about a birthday party and a family visit.', t2Desc: 'Party supplies, babysitters, children books, and boat trips.', t3Desc: 'Signs at a playground, community hall, and street festival.' },
};

export function getResolvedLesenExam(exam: ExamModel, langMode: LanguageMode): ExamModel {
  if (langMode !== 'en_full') {
    return exam;
  }

  const patch = translatedLesenExams[exam.examNumber];
  if (patch) {
    return {
      ...exam,
      title: patch.title,
      theme: patch.theme,
      teil1: { ...exam.teil1, ...patch.teil1 },
      teil2: { ...exam.teil2, ...patch.teil2 },
      teil3: { ...exam.teil3, ...patch.teil3 },
    };
  }

  const meta = genericSetPatches[exam.examNumber];
  return {
    ...exam,
    title: meta ? meta.title : `${exam.title} (English Edition)`,
    theme: meta ? meta.theme : exam.theme,
    teil1: {
      ...exam.teil1,
      instruction: ENGLISH_INSTRUCTIONS.teil1,
      contextDescription: meta?.t1Desc || exam.teil1.contextDescription,
    },
    teil2: {
      ...exam.teil2,
      instruction: ENGLISH_INSTRUCTIONS.teil2,
      contextDescription: meta?.t2Desc || exam.teil2.contextDescription,
    },
    teil3: {
      ...exam.teil3,
      instruction: ENGLISH_INSTRUCTIONS.teil3,
      contextDescription: meta?.t3Desc || exam.teil3.contextDescription,
    },
  };
}
