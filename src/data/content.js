// Every number, name, price and date here is placeholder copy. Swap it in this one file.
export const PRICE = 420
export const inr = n => '₹' + n.toLocaleString('en-IN')
export const num = n => n.toLocaleString('en-IN')

export const MILESTONES = [
  { at: 100, reward: 'Stickers for all' },
  { at: 250, reward: 'Crew gets tattoos' },
  { at: 500, reward: 'Goa beach party' },
  { at: 1000, reward: 'Free jelly drop' },
  { at: 2500, reward: 'Mystery flavour' },
  { at: 5000, reward: 'Second auto' },
]

// side: which side of the dot the label sits. state: painted pink once Gulaabo gets there.
export const CITIES = [
  { id: 'jammu', name: 'Jammu', local: 'जम्मू', date: '2 Jan', side: 'l', states: ['Jammu & Kashmir'], line: 'Flag-off, first pouch, loudest horn.' },
  { id: 'dharamshala', name: 'Dharamshala', local: 'धर्मशाला', date: '4 Jan', side: 'r', states: ['Himachal Pradesh'], line: 'Jelly at the highest cricket ground we can sneak into.' },
  { id: 'amritsar', name: 'Amritsar', local: 'ਅੰਮ੍ਰਿਤਸਰ', date: '5 Jan', side: 'l', states: ['Punjab', 'Chandigarh'], line: 'Kulcha first, jelly for dessert.' },
  { id: 'delhi', name: 'Delhi', local: 'दिल्ली', date: '7 Jan', side: 'r', states: ['Haryana', 'NCT of Delhi'], line: 'Racing the metro. Losing with style.' },
  { id: 'jaipur', name: 'Jaipur', local: 'जयपुर', date: '9 Jan', side: 'r', states: ['Rajasthan'], line: 'Pink auto meets pink city.' },
  { id: 'kota', name: 'Kota', local: 'कोटा', date: '11 Jan', side: 'r', states: [], line: 'Free pouches outside the coaching classes.' },
  { id: 'ahmedabad', name: 'Ahmedabad', local: 'અમદાવાદ', date: '13 Jan', side: 'l', states: ['Gujarat'], line: 'Kites up, spouts open.' },
  { id: 'vadodara', name: 'Vadodara', local: 'વડોદરા', date: '14 Jan', side: 'r', states: [], line: 'Garba in the parking lot. Yes, in January.' },
  { id: 'mumbai', name: 'Mumbai', local: 'मुंबई', date: '16 Jan', side: 'l', states: ['Maharashtra', 'Daman & Diu', 'Dadara & Nagar Havelli'], line: 'Pouches at Marine Drive, sunrise sharp.' },
  { id: 'pune', name: 'Pune', local: 'पुणे', date: '18 Jan', side: 'r', states: [], line: 'Misal, then jelly to put the fire out.' },
  { id: 'goa', name: 'Goa', local: 'गोंय', date: '20 Jan', side: 'l', states: ['Goa'], line: 'The beach party you all unlocked.' },
  { id: 'bangalore', name: 'Bangalore', local: 'ಬೆಂಗಳೂರು', date: '22 Jan', side: 'r', states: ['Karnataka'], line: 'Handing out jelly at Silk Board. We have time.' },
  { id: 'pondicherry', name: 'Pondicherry', local: 'புதுச்சேரி', date: '24 Jan', side: 'r', states: ['Tamil Nadu', 'Puducherry'], line: 'Jelly et croissants on the promenade.' },
  { id: 'kochi', name: 'Kochi', local: 'കൊച്ചി', date: '26 Jan', side: 'l', states: ['Kerala'], line: 'Gulaabo gets on a boat.' },
  { id: 'trivandrum', name: 'Thiruvananthapuram', local: 'തിരുവനന്തപുരം', date: '27 Jan', side: 'l', states: [], line: 'Spelling contest. Winner gets a box.' },
  { id: 'kanyakumari', name: 'Kanyakumari', local: 'கன்னியாகுமரி', date: '28 Jan', side: 'r', states: [], line: 'End of the road. Last pouch, big cry.' },
]

export const PRODUCTS = [
  { id: 'orange', name: ['Pulp', 'Fiction'], flavour: 'Orange', hindi: 'संतरा', kind: 'Hydration jelly', img: '/img/orange.webp',
    pitch: 'Tastes like stealing the last orange from the fridge.',
    taste: [['Tangy', 5], ['Sweet', 3], ['Wobbly', 4]], ingredients: 'Water, orange pulp, plant-based jelly, electrolytes, natural flavour. Placeholder list.' },
  { id: 'blue', name: ['Electric', 'Currant'], flavour: 'Black currant', hindi: 'काला करंट', kind: 'Energy jelly', img: '/img/blue.webp',
    pitch: 'Bijli in a pouch. Turns your tongue a little blue.',
    taste: [['Tangy', 4], ['Sweet', 4], ['Wobbly', 5]], ingredients: 'Water, black currant juice, plant-based jelly, caffeine, natural flavour. Placeholder list.' },
  { id: 'pink', name: ['Cheeky', 'Lychee'], flavour: 'Lychee', hindi: 'लीची', kind: 'Vitamin jelly', img: '/img/pink.webp',
    pitch: 'Summer holidays at Nani’s, with a spout.',
    taste: [['Tangy', 2], ['Sweet', 5], ['Wobbly', 4]], ingredients: 'Water, lychee juice, plant-based jelly, vitamins B and C, natural flavour. Placeholder list.' },
]

export const DARES = [
  { t: 'Hand out pouches at Marine Drive at sunrise', by: 'Rhea', tag: 'event', where: 'Mumbai, 16 Jan', c: 'mari' },
  { t: 'Name the auto after the 1,000th buyer', by: 'Kabir', tag: 'milestone', where: 'At 1,000 orders', c: 'pink' },
  { t: 'Play antakshari with a toll booth', by: 'Sana', c: 'cream' },
  { t: 'Get a truck artist to paint the back of the auto', by: 'Dev', tag: 'event', where: 'Jaipur, 9 Jan', c: 'turq' },
  { t: 'Eat jelly with chopsticks in Pondicherry', by: 'Meenu', c: 'lime' },
  { t: 'Trade one pouch up until you own a coconut tree', by: 'Joel', c: 'cream' },
]
export const DARE_MAX = 80
